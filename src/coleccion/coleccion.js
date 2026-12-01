import { buscarCarta, cartas } from './catalogo.js'

export const CLAVE_COLECCION = 'legado:coleccion:v1'

// El almacenamiento solo contiene identificadores; las imágenes y textos
// siempre se obtienen del catálogo, no de datos escritos por el visitante.
export function obtenerDesbloqueadas(almacen = window.localStorage) {
  const dato = almacen.getItem(CLAVE_COLECCION)
  if (dato === null) return []
  const ids = JSON.parse(dato)
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
    throw new Error('Formato de colección no reconocido')
  }
  return [...new Set(ids)]
}

// No escribe nada: una carta inicial se ofrece aunque el visitante no haya
// terminado ninguna sala. El progreso obtenido sigue en la clave original.
export function obtenerDisponibles(almacen = window.localStorage) {
  const obtenidas = obtenerDesbloqueadas(almacen)
  return [...new Set([
    ...cartas.filter((carta) => carta.inicial).map((carta) => carta.id),
    ...obtenidas,
  ])]
}

export function guardarCarta(id, almacen = window.localStorage) {
  if (!buscarCarta(id)) throw new Error('Carta desconocida')
  const ids = obtenerDesbloqueadas(almacen)
  if (ids.includes(id)) return false
  almacen.setItem(CLAVE_COLECCION, JSON.stringify([...ids, id]))
  return true
}
