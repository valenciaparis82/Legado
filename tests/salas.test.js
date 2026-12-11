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
  assert.deepEqual(salas.slice(2).map(({ numero, titulo, subtitulo, disponible, ruta, recompensaAlCompletar }) =>
    [numero, titulo, subtitulo, disponible, ruta, recompensaAlCompletar]), [
    ['SALA 03', 'Colón', '1492', false, undefined, undefined],
    ['SALA 04', 'Cervantes', '1605', false, undefined, undefined],
    ['SALA 05', 'Cartagena de Indias', '1741', false, undefined, undefined],
  ])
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
