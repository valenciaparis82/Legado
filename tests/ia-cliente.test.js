import test from 'node:test'
import assert from 'node:assert/strict'
import { crearCliente, ErrorAudiencia } from '../src/ia/cliente.js'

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
