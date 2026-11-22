import test from 'node:test'
import assert from 'node:assert/strict'
import { concluirYGuardar } from '../src/prologo/recompensa.js'
import { obtenerDesbloqueadas, CLAVE_COLECCION } from '../src/coleccion/coleccion.js'

function almacen() {
  const datos = new Map()
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => { datos.set(clave, valor) },
  }
}

test('primera conclusión guarda antes de ceremonia y sobrevive a la interrupción', () => {
  const local = almacen()
  assert.equal(concluirYGuardar('isabel-i', local), true)
  // Una recarga crea un nuevo controlador, pero lee el mismo almacenamiento.
  assert.deepEqual(obtenerDesbloqueadas(local), ['isabel-i'])
  assert.equal(concluirYGuardar('isabel-i', local), false)
  assert.equal(local.getItem(CLAVE_COLECCION), '["isabel-i"]')
})

test('un fallo de almacenamiento no confirma el desbloqueo ni inicia ceremonia', () => {
  const local = { getItem: () => null, setItem: () => { throw Error('denegado') } }
  assert.throws(() => concluirYGuardar('isabel-i', local), /denegado/)
})
