import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CLAVE_COLECCION, guardarCarta, obtenerDesbloqueadas, obtenerDisponibles } from '../src/coleccion/coleccion.js'
import { cartas } from '../src/coleccion/catalogo.js'
import { recompensaPendiente } from '../src/coleccion/recompensa.js'

function almacenamiento() {
  const datos = new Map()
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => { datos.set(clave, valor) },
  }
}

test('cinco cartas reales con recursos independientes sin sustituir a Isabel', () => {
  assert.equal(cartas.length, 5)
  assert.equal(cartas[0].id, 'isabel-i')
  assert.equal(cartas[0].categoria, 'Monarquía Hispánica')
  assert.equal(cartas[1].id, 'boabdil')
  assert.equal(cartas[1].nombreHistorico, 'Muhammad XII')
  assert.equal(cartas[1].rareza.toUpperCase(), 'ÉPICA')
  assert.equal(cartas[1].categoria, 'Reino nazarí de Granada')
  assert.equal(cartas[2].id, 'colon')
  assert.equal(cartas[2].rareza, 'Épica')
  assert.equal(cartas[2].categoria, 'Monarquía Hispánica')
  assert.equal(cartas[2].inicial, undefined)
  assert.equal(cartas[3].id, 'gran-capitan')
  assert.equal(cartas[3].inicial, true)
  assert.equal(cartas[3].rareza, 'Mítica')
  assert.equal(cartas.filter(({ id }) => id === 'quevedo').length, 1)
  assert.equal(cartas[4].nombre, 'Francisco de Quevedo')
  assert.equal(cartas[4].subtitulo, 'El ingenio del Siglo de Oro')
  assert.equal(cartas[4].rareza.toUpperCase(), 'ÉPICA')
  assert.equal(cartas[4].inicial, true)
  const recursos = readFileSync(new URL('../src/coleccion/recursos.js', import.meta.url), 'utf8')
  assert.match(recursos, /isabelCatolica\/anverso.png/)
  assert.match(recursos, /isabelCatolica\/reverso.png/)
  assert.match(recursos, /boabdil\/anverso.png/)
  assert.match(recursos, /boabdil\/reverso.png/)
  assert.match(recursos, /gran-capitan\/anverso.png/)
  assert.match(recursos, /gran-capitan\/reverso.png/)
  assert.match(recursos, /quevedo\/anverso.png/)
  assert.match(recursos, /quevedo\/reverso.png/)
  assert.match(recursos, /colon\/anverso.png/)
  assert.match(recursos, /colon\/reverso.png/)
})

test('Colón se guarda solo una vez, sin conceder otras cartas', () => {
  const almacen = almacenamiento()
  assert.equal(guardarCarta('colon', almacen), true)
  assert.equal(guardarCarta('colon', almacen), false)
  assert.deepEqual(obtenerDesbloqueadas(almacen), ['colon'])
})

test('la carta inicial se deriva sin escribir ni cambiar recompensas de las salas', () => {
  const almacen = almacenamiento()
  assert.deepEqual(obtenerDisponibles(almacen), ['gran-capitan', 'quevedo'])
  assert.equal(almacen.getItem(CLAVE_COLECCION), null)
  guardarCarta('isabel-i', almacen)
  guardarCarta('boabdil', almacen)
  assert.deepEqual(obtenerDisponibles(almacen), ['gran-capitan', 'quevedo', 'isabel-i', 'boabdil'])
  assert.equal(almacen.getItem(CLAVE_COLECCION), '["isabel-i","boabdil"]')
  almacen.setItem(CLAVE_COLECCION, '["gran-capitan","isabel-i","isabel-i"]')
  assert.deepEqual(obtenerDisponibles(almacen), ['gran-capitan', 'quevedo', 'isabel-i'])
  assert.throws(() => obtenerDisponibles({ getItem: () => '{roto' }))
})

test('Boabdil se suma permanentemente sin duplicar ni borrar a Isabel', () => {
  const almacen = almacenamiento()
  guardarCarta('isabel-i', almacen)
  assert.equal(guardarCarta('boabdil', almacen), true)
  assert.equal(guardarCarta('boabdil', almacen), false)
  assert.equal(almacen.getItem(CLAVE_COLECCION), '["isabel-i","boabdil"]')
  assert.deepEqual(obtenerDesbloqueadas(almacen), ['isabel-i', 'boabdil'])
})

test('guardar es idempotente y persiste después de releer el almacenamiento', () => {
  const almacen = almacenamiento()
  assert.deepEqual(obtenerDesbloqueadas(almacen), [])
  assert.equal(guardarCarta('isabel-i', almacen), true)
  assert.equal(guardarCarta('isabel-i', almacen), false)
  assert.equal(almacen.getItem(CLAVE_COLECCION), '["isabel-i"]')
  assert.deepEqual(obtenerDesbloqueadas(almacen), ['isabel-i'])
  assert.throws(() => guardarCarta('otra-carta', almacen), /desconocida/)
  assert.deepEqual(obtenerDesbloqueadas(almacen), ['isabel-i'])
})

test('colección dañada o sin permisos no se sobrescribe silenciosamente', () => {
  const almacen = almacenamiento()
  almacen.setItem(CLAVE_COLECCION, '{"otro":"formato"}')
  assert.throws(() => guardarCarta('isabel-i', almacen), /Formato/)
  assert.equal(almacen.getItem(CLAVE_COLECCION), '{"otro":"formato"}')
  assert.throws(() => guardarCarta('isabel-i', { getItem: () => null, setItem: () => { throw Error('sin espacio') } }), /sin espacio/)
})

test('una recompensa descubierta no se puede abandonar por los controles técnicos sin guardar', () => {
  for (const fase of ['ampliando', 'ampliada', 'girando']) {
    assert.equal(recompensaPendiente(false, fase), true)
    assert.equal(recompensaPendiente(true, fase), false)
  }
  assert.equal(recompensaPendiente(false, 'guardada'), false)
})

test('la portada no enlaza al estuche; el álbum se reconoce por hash y el cierre no regresa', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  const prueba = readFileSync(new URL('../pruebas/estuche.html', import.meta.url), 'utf8')
  const recompensa = readFileSync(new URL('../src/pruebas/estuche/main.js', import.meta.url), 'utf8')
  assert.match(main, /#\\\/album/)
  assert.doesNotMatch(main, /pruebas\/estuche/)
  assert.match(prueba, /estuche-montaje/)
  assert.doesNotMatch(prueba, /Volver al estuche|Devolver la carta/)
  assert.match(recompensa, /crearEstuche\('isabel-i', true\)/)
  const compartido = readFileSync(new URL('../src/estuche/estuche.js', import.meta.url), 'utf8')
  assert.match(compartido, /beforeunload/)
  assert.match(main, /#\/album\?carta=/)
})
