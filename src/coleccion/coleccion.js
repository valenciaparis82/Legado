import { buscarCarta } from './catalogo.js'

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

export function guardarCarta(id, almacen = window.localStorage) {
  if (!buscarCarta(id)) throw new Error('Carta desconocida')
  const ids = obtenerDesbloqueadas(almacen)
  if (ids.includes(id)) return false
  almacen.setItem(CLAVE_COLECCION, JSON.stringify([...ids, id]))
  return true
}
