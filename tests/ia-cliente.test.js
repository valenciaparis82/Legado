import test from 'node:test'
import assert from 'node:assert/strict'
import { crearCliente, obtenerUrlApi, audienciaDisponible, ErrorAudiencia } from '../src/ia/cliente.js'

const respuesta = (datos, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => datos,
})

test('contrato HTTP local: salud, creación, mensaje y DELETE sin cuerpo', async () => {
  const llamadas = []
  const datos = [
    respuesta({ status: 'ok' }),
    respuesta({ id: 'uuid-1', character_id: 1 }, 201),
    respuesta({ conversation_id: 'uuid-1', reply: 'Respuesta' }),
    { ok: true, status: 204 },
  ]
  const cliente = crearCliente({
    fetchImpl: async (url, opciones) => {
      llamadas.push({ url, opciones })
      return datos.shift()
    },
  })
  assert.equal((await cliente.estado()).status, 'ok')
  assert.equal(await cliente.crear(1), 'uuid-1')
  assert.equal(await cliente.enviar('uuid-1', 'Hola'), 'Respuesta')
  assert.equal(await cliente.finalizar('uuid-1'), null)
  assert.deepEqual(llamadas.map(({ url }) => new URL(url).pathname), [
    '/health', '/api/v1/conversations',
    '/api/v1/conversations/uuid-1/messages', '/api/v1/conversations/uuid-1',
  ])
  assert.deepEqual(JSON.parse(llamadas[1].opciones.body), { character_id: 1 })
  assert.deepEqual(JSON.parse(llamadas[2].opciones.body), { content: 'Hola' })
  assert.equal(llamadas[3].opciones.method, 'DELETE')
})

test('distingue errores HTTP, fallo de red, timeout y respuesta inválida', async () => {
  const fallido = crearCliente({ fetchImpl: async () => respuesta({}, 429) })
  await assert.rejects(fallido.crear(1), (error) => error instanceof ErrorAudiencia && error.estado === 429)
  const sinRed = crearCliente({ fetchImpl: async () => { throw Error('secreto') } })
  await assert.rejects(sinRed.estado(), (error) => error.tipo === 'red' && !error.message.includes('secreto'))
  const vencido = crearCliente({
    esperaMs: 1,
    fetchImpl: (_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(Error('cancelado')))
    }),
  })
  await assert.rejects(vencido.estado(), (error) => error.tipo === 'tiempo')
  const invalido = crearCliente({
    fetchImpl: async () => respuesta({ conversation_id: 'otro', reply: '<b>No es HTML</b>' }),
  })
  await assert.rejects(invalido.enviar('uuid-1', 'Hola'), (error) => error.tipo === 'formato')
})

test('ID 6 utiliza el mismo contrato HTTP sin modificar la API', async () => {
  const llamadas = []
  const datos = [
    respuesta({ id: 'uuid-6', character_id: 6 }, 201),
    respuesta({ conversation_id: 'uuid-6', reply: '<b>Texto, no HTML</b>' }),
    { ok: true, status: 204 },
  ]
  const cliente = crearCliente({
    fetchImpl: async (url, opciones) => {
      llamadas.push({ url, opciones })
      return datos.shift()
    },
  })
  assert.equal(await cliente.crear(6), 'uuid-6')
  assert.equal(await cliente.enviar('uuid-6', 'Hola'), '<b>Texto, no HTML</b>')
  assert.equal(await cliente.finalizar('uuid-6'), null)
  assert.deepEqual(llamadas.map(({ url }) => new URL(url).pathname), [
    '/api/v1/conversations',
    '/api/v1/conversations/uuid-6/messages',
    '/api/v1/conversations/uuid-6',
  ])
  assert.deepEqual(JSON.parse(llamadas[0].opciones.body), { character_id: 6 })
  assert.deepEqual(JSON.parse(llamadas[1].opciones.body), { content: 'Hola' })
  assert.equal(llamadas[2].opciones.method, 'DELETE')
})

test('ID 7 se envía en el POST de creación sin contrato nuevo', async () => {
  const llamadas = []
  const cliente = crearCliente({
    fetchImpl: async (url, opciones) => {
      llamadas.push({ url, opciones })
      return respuesta({ id: 'uuid-7', character_id: 7 }, 201)
    },
  })
  assert.equal(await cliente.crear(7), 'uuid-7')
  assert.equal(new URL(llamadas[0].url).pathname, '/api/v1/conversations')
  assert.deepEqual(JSON.parse(llamadas[0].opciones.body), { character_id: 7 })
})

test('desarrollo conserva la API local cuando no se configura otra URL', async () => {
  const destinos = []
  const cliente = crearCliente({
    produccion: false,
    fetchImpl: async (url) => {
      destinos.push(url)
      return respuesta({ status: 'ok' })
    },
  })
  await cliente.estado()
  assert.deepEqual(destinos, ['http://127.0.0.1:8000/health'])
})

test('producción sin URL pública válida no inicia ninguna petición', async () => {
  for (const baseUrl of [undefined, '', 'http://127.0.0.1:8000',
    'https://localhost:8000', 'https://127.0.0.1:8000', 'https://[::1]:8000',
    'http://api.example.com', 'https://usuario:clave@api.example.com',
    'https://api.example.com?key=valor', 'valor-inválido']) {
    let llamadas = 0
    assert.equal(obtenerUrlApi({ produccion: true, baseUrl }), null)
    const cliente = crearCliente({
      produccion: true, baseUrl,
      fetchImpl: async () => { llamadas++ },
    })
    await assert.rejects(cliente.estado(), (error) =>
      error instanceof ErrorAudiencia && error.tipo === 'no-disponible')
    await assert.rejects(cliente.crear(6), (error) => error.tipo === 'no-disponible')
    assert.equal(llamadas, 0)
  }
})

test('una URL pública HTTPS activa automáticamente el mismo contrato HTTP', async () => {
  const destinos = []
  const baseUrl = 'https://api.legado.example/'
  assert.equal(obtenerUrlApi({ produccion: true, baseUrl }), 'https://api.legado.example')
  const cliente = crearCliente({
    produccion: true, baseUrl,
    fetchImpl: async (url) => {
      destinos.push(url)
      return respuesta({ id: 'uuid-7', character_id: 7 }, 201)
    },
  })
  assert.equal(await cliente.crear(7), 'uuid-7')
  assert.deepEqual(destinos, ['https://api.legado.example/api/v1/conversations'])
})

test('el catálogo resuelve los cuatro nombres exactos sin fijar IDs', async () => {
  const llamadas = []
  const nombres = ['Isabel I de Castilla', 'Boabdil',
    'Gonzalo Fernández de Córdoba (el Gran Capitán)', 'Francisco de Quevedo']
  const cliente = crearCliente({
    fetchImpl: async (url) => {
      llamadas.push(new URL(url).pathname)
      return respuesta({ characters: nombres.map((name, indice) => ({ id: indice + 17, name })) })
    },
  })
  for (const [indice, nombre] of nombres.entries()) {
    assert.equal(await cliente.buscarPersonaje(nombre), indice + 17)
  }
  assert.deepEqual(llamadas, nombres.map(() => '/api/v1/characters'))
  for (const characters of [
    [], [{ id: 1, name: 'Isabel de Castilla' }],
    [{ id: 1, name: 'Isabel I de Castilla' }, { id: 2, name: 'Isabel I de Castilla' }],
    [{ id: 0, name: 'Isabel I de Castilla' }],
    [{ id: 1, name: 'Isabel I de Castilla' }, { id: 1, name: 'Otro personaje' }],
  ]) {
    const ambiguo = crearCliente({ fetchImpl: async () => respuesta({ characters }) })
    await assert.rejects(ambiguo.buscarPersonaje('Isabel I de Castilla'), (error) => error.tipo === 'personaje')
  }
  const malformado = crearCliente({ fetchImpl: async () => respuesta({ characters: null }) })
  await assert.rejects(malformado.buscarPersonaje('Boabdil'), (error) => error.tipo === 'formato')
})

test('los cuatro tienen acceso público solo con URL válida', () => {
  for (const id of ['isabel-i', 'boabdil', 'gran-capitan', 'quevedo']) {
    assert.equal(audienciaDisponible(id, { produccion: false }), true)
    assert.equal(audienciaDisponible(id, {
      produccion: true, baseUrl: 'https://legado-ia.onrender.com',
    }), true)
    assert.equal(audienciaDisponible(id, { produccion: true }), false)
  }
  assert.equal(audienciaDisponible('fernando-ii', {
    produccion: true, baseUrl: 'https://legado-ia.onrender.com',
  }), false)
})
