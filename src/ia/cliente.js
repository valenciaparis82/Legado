const URL_LOCAL = 'http://127.0.0.1:8000'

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
  baseUrl = import.meta.env?.VITE_LEGADO_API_URL || URL_LOCAL,
  fetchImpl = globalThis.fetch,
  esperaMs = 12000,
} = {}) {
  const base = baseUrl.replace(/\/+$/, '')

  async function solicitar(ruta, opciones = {}) {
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
