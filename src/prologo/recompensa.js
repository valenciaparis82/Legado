import { guardarCarta, obtenerDesbloqueadas } from '../coleccion/coleccion.js'

// Se invoca únicamente después de «Concluir prólogo». El valor booleano
// distingue primera ceremonia de futuras visitas; la colección es la fuente
// de verdad incluso si se cerró la pestaña antes de abrir el estuche.
export function concluirYGuardar(id, almacen = window.localStorage) {
  if (obtenerDesbloqueadas(almacen).includes(id)) return false
  return guardarCarta(id, almacen)
}
