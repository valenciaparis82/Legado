import { obtenerDesbloqueadas } from '../coleccion/coleccion.js'
import { buscarSala } from './catalogo.js'

// Esta clave es independiente de las cartas: así nunca se modifica ni se
// sustituye la colección existente al registrar avances de las salas.
export const CLAVE_PROGRESO_SALAS = 'legado:salas:v1'

const ESTADOS_VALIDOS = new Set(['bloqueada', 'descubierta', 'completada'])

export function obtenerProgresoSalas(almacen = window.localStorage) {
  const dato = almacen.getItem(CLAVE_PROGRESO_SALAS)
  if (dato === null) return {}
  const progreso = JSON.parse(dato)
  if (!progreso || Array.isArray(progreso) || typeof progreso !== 'object'
    || !Object.values(progreso).every((estado) => ESTADOS_VALIDOS.has(estado))) {
    throw new Error('Formato de progreso de salas no reconocido')
  }
  return progreso
}

export function guardarEstadoSala(id, estado, almacen = window.localStorage) {
  if (!buscarSala(id)) throw new Error('Sala desconocida')
  if (!ESTADOS_VALIDOS.has(estado)) throw new Error('Estado de sala no reconocido')
  const progreso = obtenerProgresoSalas(almacen)
  almacen.setItem(CLAVE_PROGRESO_SALAS, JSON.stringify({ ...progreso, [id]: estado }))
}

export function estadoDeSala(sala, almacen = window.localStorage) {
  // La recompensa ya persistida es la fuente de verdad para Sala 01. Una
  // entrada antigua o manual de progreso nunca puede declararla completada
  // si Isabel no está en la colección.
  if (sala.recompensaAlCompletar) {
    return obtenerDesbloqueadas(almacen).includes(sala.recompensaAlCompletar)
      ? 'completada'
      : 'descubierta'
  }
  return obtenerProgresoSalas(almacen)[sala.id] ?? sala.estadoInicial
}
