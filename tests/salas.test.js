import test from 'node:test'
import assert from 'node:assert/strict'
import { salas } from '../src/salas/catalogo.js'
import {
  CLAVE_PROGRESO_SALAS,
  estadoDeSala,
  guardarEstadoSala,
  obtenerProgresoSalas,
} from '../src/salas/progreso.js'

function almacenamiento() {
  const datos = new Map()
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => { datos.set(clave, valor) },
  }
}

test('las dos salas iniciales están descubiertas, son visitables y tienen recompensas distintas', () => {
  assert.deepEqual(salas.slice(0, 2).map(({ id, estadoInicial }) => [id, estadoInicial]), [
    ['sala-01', 'descubierta'],
    ['sala-02', 'descubierta'],
  ])
  assert.equal(salas[0].recompensaAlCompletar, 'isabel-i')
  assert.equal(salas[1].recompensaAlCompletar, 'boabdil')
  assert.equal(salas[1].ruta, '#/prologo/sala-02')
  assert.deepEqual(salas.map(({ numero, titulo, subtitulo, anio, imagen }) =>
    [numero, titulo, subtitulo, anio, imagen]), [
    ['SALA 01', 'Dos coronas, un destino', 'Una unión dinástica que transformó la historia.', '1479', 'sala-01'],
    ['SALA 02', 'Granada, el fin de una era', 'El último capítulo del reino nazarí.', '1492', 'sala-02'],
    ['SALA 03', 'Rumbo a lo desconocido', 'El viaje de Colón que conectó dos mundos.', '1492', 'sala-03'],
    ['SALA 04', 'La primera vuelta al mundo', 'La expedición que completó la circunnavegación del planeta.', '1522', 'sala-04'],
    ['SALA 05', 'El ingenio de Cervantes', 'La obra que cambió la literatura para siempre.', '1605', 'sala-05'],
    ['SALA 06', 'Cartagena, la ciudad inexpugnable', 'Blas de Lezo frente al asedio británico.', '1741', 'sala-06'],
  ])
  assert.equal(salas[2].ruta, '#/prologo/sala-03')
  assert.equal(salas[2].estadoInicial, 'descubierta')
  assert.equal(salas[2].recompensaAlCompletar, 'colon')
  assert.ok(salas.slice(3).every(({ disponible, ruta, recompensaAlCompletar }) =>
    disponible === false && ruta === undefined && recompensaAlCompletar === undefined))
})

test('Sala 03 solo figura completada cuando se guarda Colón', () => {
  const almacen = almacenamiento()
  assert.equal(estadoDeSala(salas[2], almacen), 'descubierta')
  guardarEstadoSala('sala-03', 'completada', almacen)
  assert.equal(estadoDeSala(salas[2], almacen), 'descubierta')
  almacen.setItem('legado:coleccion:v1', '["colon"]')
  assert.equal(estadoDeSala(salas[2], almacen), 'completada')
})

test('Sala 02 se completa solo por Boabdil sin escritura de progreso paralelo', () => {
  const almacen = almacenamiento()
  guardarEstadoSala('sala-02', 'completada', almacen)
  assert.equal(estadoDeSala(salas[1], almacen), 'descubierta')
  almacen.setItem('legado:coleccion:v1', '["isabel-i"]')
  assert.equal(estadoDeSala(salas[0], almacen), 'completada')
  assert.equal(estadoDeSala(salas[1], almacen), 'descubierta')
  almacen.setItem('legado:coleccion:v1', '["isabel-i","boabdil"]')
  assert.equal(estadoDeSala(salas[1], almacen), 'completada')
})

test('el progreso de salas usa una clave propia y conserva estados futuros', () => {
  const almacen = almacenamiento()
  assert.deepEqual(obtenerProgresoSalas(almacen), {})
  guardarEstadoSala('sala-02', 'descubierta', almacen)
  assert.equal(almacen.getItem(CLAVE_PROGRESO_SALAS), '{"sala-02":"descubierta"}')
  assert.equal(estadoDeSala(salas[1], almacen), 'descubierta')
  assert.throws(() => guardarEstadoSala('sala-02', 'otro', almacen), /Estado/)
})

test('Sala 01 solo se completa cuando Isabel está en la colección existente', () => {
  const almacen = almacenamiento()
  assert.equal(estadoDeSala(salas[0], almacen), 'descubierta')
  almacen.setItem('legado:coleccion:v1', '["isabel-i"]')
  assert.equal(estadoDeSala(salas[0], almacen), 'completada')
})
