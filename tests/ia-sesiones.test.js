import test from 'node:test'
import assert from 'node:assert/strict'
import { crearSesiones, PERSONAJES_IA, SALUDOS } from '../src/ia/sesiones.js'
import { ErrorAudiencia } from '../src/ia/cliente.js'

test('IDs reales y conversaciones aisladas; ocultar y volver no las modifica', async () => {
  const ids = []
  const eliminados = []
  const sesiones = crearSesiones({
    buscarPersonaje: async (nombre) => ({
      'Isabel I de Castilla': 1, Boabdil: 2,
      'Gonzalo Fernández de Córdoba (el Gran Capitán)': 6,
      'Francisco de Quevedo': 7,
    })[nombre],
    crear: async (id) => { ids.push(id); return `uuid-${id}` },
    enviar: async (uuid) => `Respuesta ${uuid}`,
    finalizar: async (uuid) => { eliminados.push(uuid) },
  })
  await sesiones.iniciar('isabel-i')
  await sesiones.enviar('isabel-i', 'Pregunta')
  await sesiones.iniciar('boabdil')
  await sesiones.enviar('boabdil', 'Otra pregunta')
  await sesiones.iniciar('gran-capitan')
  await sesiones.enviar('gran-capitan', 'Una pregunta')
  await sesiones.iniciar('quevedo')
  await sesiones.enviar('quevedo', 'Otra pregunta')
  // Volver a abrir equivale a ocultar y regresar: no se crea otro UUID.
  await sesiones.iniciar('isabel-i')
  await sesiones.iniciar('gran-capitan')
  await sesiones.iniciar('quevedo')
  assert.deepEqual(PERSONAJES_IA, {
    'isabel-i': 'Isabel I de Castilla', boabdil: 'Boabdil',
    'gran-capitan': 'Gonzalo Fernández de Córdoba (el Gran Capitán)',
    quevedo: 'Francisco de Quevedo',
  })
  assert.deepEqual(ids, [1, 2, 6, 7])
  assert.equal(sesiones.obtener('isabel-i').mensajes.length, 3)
  assert.equal(sesiones.obtener('boabdil').mensajes.length, 3)
  assert.equal(sesiones.obtener('boabdil').mensajes[0].texto, SALUDOS.boabdil)
  assert.equal(sesiones.obtener('gran-capitan').uuid, 'uuid-6')
  assert.deepEqual(sesiones.obtener('gran-capitan').mensajes.map(({ texto }) => texto), [
    SALUDOS['gran-capitan'], 'Una pregunta', 'Respuesta uuid-6',
  ])
  assert.equal(SALUDOS['gran-capitan'], 'Adelante, tomad asiento. Aquí hemos venido a hablar con franqueza, no a escuchar adulaciones. ¿Qué asunto os trae ante mí?')
  assert.equal(SALUDOS.quevedo, 'Vaya, un visitante. Decidme, ¿venís en busca de sabiduría, de entretenimiento o de alguien que os diga lo que nadie se atreve? Os advierto que puedo ofrecer las tres cosas, aunque no siempre en ese orden')
  assert.equal(sesiones.obtener('quevedo').uuid, 'uuid-7')
  assert.deepEqual(sesiones.obtener('quevedo').mensajes.map(({ texto }) => texto), [
    SALUDOS.quevedo, 'Otra pregunta', 'Respuesta uuid-7',
  ])
  await sesiones.finalizar('quevedo')
  assert.deepEqual(eliminados, ['uuid-7'])
  assert.equal(sesiones.obtener('quevedo').uuid, null)
  assert.equal(sesiones.obtener('quevedo').mensajes.length, 0)
  assert.equal(sesiones.obtener('gran-capitan').uuid, 'uuid-6')
  await sesiones.iniciar('quevedo')
  assert.deepEqual(ids, [1, 2, 6, 7, 7])
  await sesiones.finalizar('gran-capitan')
  assert.deepEqual(eliminados, ['uuid-7', 'uuid-6'])
  assert.equal(sesiones.obtener('gran-capitan').uuid, null)
  assert.equal(sesiones.obtener('gran-capitan').mensajes.length, 0)
  assert.equal(sesiones.obtener('isabel-i').uuid, 'uuid-1')
  assert.equal(sesiones.obtener('boabdil').uuid, 'uuid-2')
  await sesiones.iniciar('gran-capitan')
  assert.deepEqual(ids, [1, 2, 6, 7, 7, 6])
  assert.equal(sesiones.obtener('gran-capitan').mensajes[0].texto, SALUDOS['gran-capitan'])
  assert.throws(() => sesiones.obtener('otra'))
})

test('finalizar borra el UUID; una instancia nueva representa una recarga', async () => {
  const eliminados = []
  const cliente = {
    buscarPersonaje: async () => 1,
    crear: async () => 'uuid',
    enviar: async () => 'Bien',
    finalizar: async (uuid) => { eliminados.push(uuid) },
  }
  const sesiones = crearSesiones(cliente)
  await sesiones.iniciar('isabel-i')
  await sesiones.finalizar('isabel-i')
  assert.deepEqual(eliminados, ['uuid'])
  assert.equal(sesiones.obtener('isabel-i').uuid, null)
  assert.equal(sesiones.obtener('isabel-i').finalizada, true)
  assert.equal(crearSesiones(cliente).obtener('isabel-i').mensajes.length, 0)
})

test('404 exige nueva audiencia y timeout conserva borrador sin reenvío', async () => {
  let llamadas = 0
  const sesiones = crearSesiones({
    buscarPersonaje: async () => 2,
    crear: async () => 'uuid',
    enviar: async () => { llamadas++; throw new ErrorAudiencia('http', 404) },
    finalizar: async () => null,
  })
  await sesiones.iniciar('boabdil')
  await sesiones.enviar('boabdil', 'Texto')
  assert.equal(sesiones.obtener('boabdil').caducada, true)
  assert.equal(sesiones.obtener('boabdil').uuid, null)
  await sesiones.iniciar('boabdil')
  assert.equal(llamadas, 1)
  await sesiones.finalizar('boabdil')
  assert.equal(sesiones.obtener('boabdil').caducada, false)

  const ambiguas = crearSesiones({
    buscarPersonaje: async () => 1, crear: async () => 'uuid',
    enviar: async () => { llamadas++; throw new ErrorAudiencia('tiempo') },
    finalizar: async () => null,
  })
  await ambiguas.iniciar('isabel-i')
  await ambiguas.enviar('isabel-i', '¿Qué ocurrió?')
  await ambiguas.enviar('isabel-i', '¿Qué ocurrió?')
  assert.equal(llamadas, 2)
  assert.equal(ambiguas.obtener('isabel-i').borrador, '¿Qué ocurrió?')
  assert.equal(ambiguas.obtener('isabel-i').incierta, true)
})

test('rechaza dos envíos concurrentes sin duplicar turnos', async () => {
  let resolver
  let llamadas = 0
  const sesiones = crearSesiones({
    buscarPersonaje: async () => 1, crear: async () => 'uuid',
    enviar: async () => { llamadas++; return new Promise((resolve) => { resolver = resolve }) },
    finalizar: async () => null,
  })
  await sesiones.iniciar('isabel-i')
  const pendiente = sesiones.enviar('isabel-i', 'Primera')
  await sesiones.enviar('isabel-i', 'Segunda')
  assert.equal(llamadas, 1)
  const reabierta = sesiones.iniciar('isabel-i')
  resolver('Contestación')
  await pendiente
  await reabierta
  assert.equal(sesiones.obtener('isabel-i').mensajes.length, 3)
})

test('Gran Capitán conserva errores de HTTP y evita repetir envíos de resultado incierto', async () => {
  for (const error of [new ErrorAudiencia('http', 429), new ErrorAudiencia('red'), new ErrorAudiencia('tiempo')]) {
    let llamadas = 0
    const eliminados = []
    const sesiones = crearSesiones({
      buscarPersonaje: async () => 6,
      crear: async () => 'uuid-6',
      enviar: async () => { llamadas++; throw error },
      finalizar: async (uuid) => { eliminados.push(uuid) },
    })
    await sesiones.iniciar('gran-capitan')
    await sesiones.enviar('gran-capitan', '¿Qué ocurrió?')
    assert.equal(sesiones.obtener('gran-capitan').error, error)
    assert.equal(sesiones.obtener('gran-capitan').borrador, '¿Qué ocurrió?')
    assert.equal(sesiones.obtener('gran-capitan').incierta, error.tipo !== 'http')
    await sesiones.iniciar('gran-capitan')
    if (error.tipo !== 'http') {
      await sesiones.enviar('gran-capitan', '¿Qué ocurrió?')
      assert.equal(llamadas, 1)
    }
    await sesiones.finalizar('gran-capitan')
    assert.deepEqual(eliminados, ['uuid-6'])
    assert.equal(sesiones.obtener('gran-capitan').finalizada, true)
  }
})

test('Isabel toma el ID del catálogo en cada sesión y nunca crea con un catálogo ambiguo', async () => {
  let idActual = 17
  const creados = []
  const eliminados = []
  const sesiones = crearSesiones({
    buscarPersonaje: async () => idActual,
    crear: async (id) => { creados.push(id); return `uuid-${id}` },
    enviar: async () => 'Respuesta',
    finalizar: async (uuid) => { eliminados.push(uuid) },
  })
  await sesiones.iniciar('isabel-i')
  await sesiones.enviar('isabel-i', 'Pregunta')
  await sesiones.finalizar('isabel-i')
  idActual = 23
  await sesiones.iniciar('isabel-i')
  assert.deepEqual(creados, [17, 23])
  assert.deepEqual(eliminados, ['uuid-17'])
  assert.deepEqual(sesiones.obtener('isabel-i').mensajes.map((m) => m.texto), [SALUDOS['isabel-i']])

  const fallida = crearSesiones({
    buscarPersonaje: async () => { throw new ErrorAudiencia('personaje') },
    crear: async () => { throw new Error('No debe crear') },
  })
  await fallida.iniciar('isabel-i')
  assert.equal(fallida.obtener('isabel-i').uuid, null)
  assert.equal(fallida.obtener('isabel-i').error.tipo, 'personaje')
})

test('un envío pendiente bloquea el cierre y el reinicio hasta resolver el turno', async () => {
  let resolver
  let envios = 0
  const sesiones = crearSesiones({
    buscarPersonaje: async () => 1,
    crear: async () => 'uuid',
    enviar: async () => { envios++; return new Promise((resolve) => { resolver = resolve }) },
    finalizar: async () => null,
  })
  await sesiones.iniciar('isabel-i')
  const primero = sesiones.enviar('isabel-i', 'Primera')
  await sesiones.finalizar('isabel-i')
  await sesiones.enviar('isabel-i', 'Duplicado')
  assert.equal(envios, 1)
  assert.equal(sesiones.obtener('isabel-i').uuid, 'uuid')
  resolver('Respuesta real')
  await primero
  await sesiones.finalizar('isabel-i')
  assert.equal(sesiones.obtener('isabel-i').mensajes.length, 0)
  await sesiones.iniciar('isabel-i')
  assert.deepEqual(sesiones.obtener('isabel-i').mensajes.map((m) => m.texto), [SALUDOS['isabel-i']])
})

test('IDs cambiantes, respuestas tardías y borradores no se cruzan entre personajes', async () => {
  const nombres = []
  const idPorNombre = {
    'Isabel I de Castilla': 31, Boabdil: 32,
    'Gonzalo Fernández de Córdoba (el Gran Capitán)': 36,
    'Francisco de Quevedo': 37,
  }
  const pendientes = new Map()
  const creados = []
  const sesiones = crearSesiones({
    buscarPersonaje: async (nombre) => { nombres.push(nombre); return idPorNombre[nombre] },
    crear: async (id) => { creados.push(id); return `uuid-${id}` },
    enviar: (uuid) => new Promise((resolve) => { pendientes.set(uuid, resolve) }),
    finalizar: async () => null,
  })
  for (const id of Object.keys(PERSONAJES_IA)) await sesiones.iniciar(id)
  assert.deepEqual(nombres, Object.values(PERSONAJES_IA))
  assert.deepEqual(creados, [31, 32, 36, 37])
  const primero = sesiones.enviar('boabdil', 'Pregunta nazarí')
  const segundo = sesiones.enviar('quevedo', 'Pregunta literaria')
  assert.equal(sesiones.obtener('boabdil').borrador, 'Pregunta nazarí')
  assert.equal(sesiones.obtener('quevedo').borrador, 'Pregunta literaria')
  assert.equal(sesiones.obtener('isabel-i').borrador, '')
  pendientes.get('uuid-37')('Respuesta literaria')
  await segundo
  assert.equal(sesiones.obtener('boabdil').mensajes.length, 1)
  pendientes.get('uuid-32')('Respuesta nazarí')
  await primero
  assert.deepEqual(sesiones.obtener('boabdil').mensajes.map((m) => m.texto),
    [SALUDOS.boabdil, 'Pregunta nazarí', 'Respuesta nazarí'])
  assert.deepEqual(sesiones.obtener('quevedo').mensajes.map((m) => m.texto),
    [SALUDOS.quevedo, 'Pregunta literaria', 'Respuesta literaria'])
  await sesiones.finalizar('boabdil')
  assert.equal(sesiones.obtener('boabdil').mensajes.length, 0)
  assert.equal(sesiones.obtener('quevedo').mensajes.length, 3)
})

test('un catálogo no disponible permite reintentar sin crear una conversación errónea', async () => {
  let consultas = 0
  let creaciones = 0
  const sesiones = crearSesiones({
    buscarPersonaje: async () => {
      consultas++
      if (consultas === 1) throw new ErrorAudiencia('http', 503)
      return 42
    },
    crear: async () => { creaciones++; return 'uuid-42' },
  })
  await sesiones.iniciar('gran-capitan')
  assert.equal(sesiones.obtener('gran-capitan').error.estado, 503)
  assert.equal(creaciones, 0)
  await sesiones.iniciar('gran-capitan')
  assert.equal(creaciones, 1)
  assert.equal(sesiones.obtener('gran-capitan').uuid, 'uuid-42')
})
