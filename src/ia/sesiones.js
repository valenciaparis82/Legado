import { crearCliente, ErrorAudiencia } from './cliente.js'

// El catálogo público no ofrece slug: estos nombres exactos son la
// correspondencia editorial entre una carta y su personaje en LEGADO-IA.
export const PERSONAJES_IA = Object.freeze({
  'isabel-i': 'Isabel I de Castilla',
  boabdil: 'Boabdil',
  'gran-capitan': 'Gonzalo Fernández de Córdoba (el Gran Capitán)',
  quevedo: 'Francisco de Quevedo',
})

export const SALUDOS = Object.freeze({
  'isabel-i': 'Os concedo audiencia. Decidme, ¿qué deseáis conocer de mi reinado?',
  boabdil: 'Hablad, viajero. Os escucharé. ¿Qué deseáis saber de mi historia?',
  // Saludo ficticio de la interfaz, no cita histórica ni respuesta del backend.
  'gran-capitan': 'Adelante, tomad asiento. Aquí hemos venido a hablar con franqueza, no a escuchar adulaciones. ¿Qué asunto os trae ante mí?',
  quevedo: 'Vaya, un visitante. Decidme, ¿venís en busca de sabiduría, de entretenimiento o de alguien que os diga lo que nadie se atreve? Os advierto que puedo ofrecer las tres cosas, aunque no siempre en ese orden',
})

export function crearSesiones(cliente = crearCliente()) {
  // Un módulo ES permanece vivo mientras se navega por hash; recargar lo reinicia.
  const sesiones = new Map()

  function obtener(id) {
    if (!Object.hasOwn(PERSONAJES_IA, id)) throw new Error('Personaje no disponible')
    if (!sesiones.has(id)) sesiones.set(id, {
      uuid: null, mensajes: [], borrador: '', ocupado: false, error: null, finalizada: false,
      caducada: false, incierta: false,
    })
    return sesiones.get(id)
  }

  async function iniciar(id) {
    const sesion = obtener(id)
    if (sesion.ocupado) {
      await sesion.pendiente
      return sesion
    }
    if (sesion.uuid || sesion.caducada || sesion.incierta) return sesion
    sesion.ocupado = true
    sesion.error = null
    sesion.finalizada = false
    sesion.pendiente = (async () => {
      try {
        const characterId = await cliente.buscarPersonaje(PERSONAJES_IA[id])
        sesion.uuid = await cliente.crear(characterId)
        sesion.mensajes = [{ autor: 'personaje', texto: SALUDOS[id] }]
      } catch (error) {
        sesion.error = error
      } finally {
        sesion.ocupado = false
      }
    })()
    await sesion.pendiente
    sesion.pendiente = null
    return sesion
  }

  async function enviar(id, texto) {
    const sesion = obtener(id)
    if (!sesion.uuid || sesion.ocupado || sesion.caducada || sesion.incierta) return sesion
    const pregunta = texto.trim()
    if (!pregunta) return sesion
    sesion.ocupado = true
    sesion.error = null
    sesion.borrador = texto
    sesion.pendiente = (async () => {
      try {
        const respuesta = await cliente.enviar(sesion.uuid, pregunta)
        sesion.mensajes.push(
          { autor: 'visitante', texto: pregunta },
          { autor: 'personaje', texto: respuesta },
        )
        sesion.borrador = ''
      } catch (error) {
        sesion.error = error
        if (error instanceof ErrorAudiencia && error.estado === 404) {
          sesion.caducada = true
          sesion.uuid = null
        }
        // Un timeout (o pérdida de red tras enviar) no demuestra que el servidor
        // haya descartado la pregunta: no arriesgamos duplicar un turno.
        if (error instanceof ErrorAudiencia && ['tiempo', 'red', 'formato'].includes(error.tipo)) {
          sesion.incierta = true
        }
      } finally {
        sesion.ocupado = false
      }
    })()
    await sesion.pendiente
    sesion.pendiente = null
    return sesion
  }

  async function finalizar(id) {
    const sesion = obtener(id)
    if (sesion.ocupado) return sesion
    if (sesion.uuid && !sesion.caducada) {
      sesion.ocupado = true
      sesion.error = null
      try {
        await cliente.finalizar(sesion.uuid)
      } catch (error) {
        if (!(error instanceof ErrorAudiencia && error.estado === 404)) {
          sesion.error = error
          sesion.ocupado = false
          return sesion
        }
      }
    }
    sesiones.delete(id)
    const nueva = obtener(id)
    nueva.finalizada = true
    return nueva
  }

  return { obtener, iniciar, enviar, finalizar }
}

export const sesionesAudiencia = crearSesiones()
