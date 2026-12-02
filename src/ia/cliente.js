// Vite sustituye PROD durante el build: la URL de desarrollo no debe
// incorporarse como destino posible al JavaScript que recibe el visitante.
const URL_LOCAL = import.meta.env?.PROD ? '' : 'http://127.0.0.1:8000'

export function obtenerUrlApi({
  produccion = import.meta.env?.PROD === true,
  baseUrl = import.meta.env?.VITE_LEGADO_API_URL,
} = {}) {
  if (!produccion) return (baseUrl || URL_LOCAL).replace(/\/+$/, '')
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) return null

  try {
    const url = new URL(baseUrl)
    const nombre = url.hostname.toLowerCase()
    // En producción solo admitimos dominios HTTPS: se rechazan IP literales,
    // nombres locales y URLs con credenciales, consultas o fragmentos.
    if (url.protocol !== 'https:' || !nombre.includes('.') ||
      nombre === 'localhost' || nombre.endsWith('.localhost') || nombre.endsWith('.local') ||
      /^[\d.]+$/.test(nombre) || nombre.includes(':') ||
      url.username || url.password || url.search || url.hash) return null
    return url.href.replace(/\/+$/, '')
  } catch {
    return null
  }
}

// El acceso público se abre primero solo para Isabel; en desarrollo se
// conservan las audiencias locales ya existentes para los demás personajes.
export const audienciaDisponible = (id = 'isabel-i', opciones = {}) =>
  obtenerUrlApi(opciones) !== null &&
  (!(opciones.produccion ?? import.meta.env?.PROD) || id === 'isabel-i')

export class ErrorAudiencia extends Error {
  constructor(tipo, estado = null) {
    super(tipo)
    this.name = 'ErrorAudiencia'
    this.tipo = tipo
    this.estado = estado
  }
}

// El cliente conoce HTTP, pero no conoce cartas, DOM ni mensajes de interfaz.
export function crearCliente({
  baseUrl = import.meta.env?.VITE_LEGADO_API_URL,
  produccion = import.meta.env?.PROD === true,
  fetchImpl = globalThis.fetch,
  // El plan gratuito de Render puede necesitar tiempo para despertar.
  esperaMs = 90000,
} = {}) {
  const base = obtenerUrlApi({ produccion, baseUrl })

  async function solicitar(ruta, opciones = {}) {
    // Segunda barrera: tampoco se efectúa fetch si alguien intenta invocar
    // directamente el cliente con la audiencia deshabilitada.
    if (base === null) throw new ErrorAudiencia('no-disponible')
    const controlador = new AbortController()
    const reloj = setTimeout(() => controlador.abort(), esperaMs)
    try {
      const respuesta = await fetchImpl(`${base}${ruta}`, {
        ...opciones,
        signal: controlador.signal,
      })
      if (!respuesta.ok) throw new ErrorAudiencia('http', respuesta.status)
      if (respuesta.status === 204) return null
      try {
        return await respuesta.json()
      } catch {
        throw new ErrorAudiencia('formato')
      }
    } catch (error) {
      if (error instanceof ErrorAudiencia) throw error
      if (controlador.signal.aborted) throw new ErrorAudiencia('tiempo')
      throw new ErrorAudiencia('red')
    } finally {
      clearTimeout(reloj)
    }
  }

  const json = (datos) => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

  return {
    async buscarIsabel() {
      const respuesta = await solicitar('/api/v1/characters')
      if (!Array.isArray(respuesta?.characters)) throw new ErrorAudiencia('formato')
      // El contrato no ofrece slug estable: exigir el nombre exacto y único
      // evita enviar preguntas a otra persona si el catálogo cambia.
      const coincidencias = respuesta.characters.filter((personaje) =>
        personaje?.name === 'Isabel I de Castilla' &&
        Number.isSafeInteger(personaje.id) && personaje.id > 0)
      if (coincidencias.length !== 1 ||
        respuesta.characters.filter((personaje) => personaje?.name === 'Isabel I de Castilla').length !== 1) {
        throw new ErrorAudiencia('personaje')
      }
      return coincidencias[0].id
    },
    async estado() {
      const respuesta = await solicitar('/health')
      if (respuesta?.status !== 'ok') throw new ErrorAudiencia('formato')
      return respuesta
    },
    async crear(characterId) {
      const respuesta = await solicitar('/api/v1/conversations', json({ character_id: characterId }))
      if (typeof respuesta?.id !== 'string' || respuesta.character_id !== characterId) {
        throw new ErrorAudiencia('formato')
      }
      return respuesta.id
    },
    async enviar(uuid, contenido) {
      const respuesta = await solicitar(
        `/api/v1/conversations/${encodeURIComponent(uuid)}/messages`,
        json({ content: contenido }),
      )
      if (respuesta?.conversation_id !== uuid || typeof respuesta.reply !== 'string' || !respuesta.reply.trim()) {
        throw new ErrorAudiencia('formato')
      }
      return respuesta.reply
    },
    finalizar: (uuid) => solicitar(
      `/api/v1/conversations/${encodeURIComponent(uuid)}`,
      { method: 'DELETE' },
    ),
  }
}
