import test from 'node:test'
import assert from 'node:assert/strict'
import { crearSeguimientoNarracion } from '../src/prologo/seguimiento.js'

function escuchar(seguimiento, inicio, fin, duracion = 62) {
  seguimiento.muestra(inicio, duracion, true)
  for (let tiempo = inicio + 0.5; tiempo <= fin; tiempo += 0.5) {
    seguimiento.muestra(tiempo, duracion, true)
  }
}

test('la reproducción efectiva permite concluir, aun con pausas y exploración', () => {
  const seguimiento = crearSeguimientoNarracion()
  escuchar(seguimiento, 0, 32)
  seguimiento.muestra(32, 62, false)
  escuchar(seguimiento, 32, 62)
  assert.equal(seguimiento.finalizar(62), true)
  assert.equal(seguimiento.completada(), true)
})

test('buscar al final y emitir ended no acredita haber escuchado la narración', () => {
  const seguimiento = crearSeguimientoNarracion()
  escuchar(seguimiento, 0, 8)
  seguimiento.salto()
  escuchar(seguimiento, 58, 62)
  assert.equal(seguimiento.finalizar(62), false)
  assert.equal(seguimiento.completada(), false)
})

test('se pueden recuperar tramos saltados al escucharlos después', () => {
  const seguimiento = crearSeguimientoNarracion()
  escuchar(seguimiento, 0, 38)
  seguimiento.salto()
  escuchar(seguimiento, 50, 62)
  assert.equal(seguimiento.finalizar(62), false)
  seguimiento.salto()
  escuchar(seguimiento, 38, 50)
  assert.equal(seguimiento.finalizar(62), true)
})
