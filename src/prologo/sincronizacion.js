// Los intervalos de escenas derivan del orden de las frases en el VTT.
// No existen relojes independientes: todo se consulta con audio.currentTime.
export const momentos = [
  { pista: 0, id: 'mapa', etiqueta: 'Introducción: la península' },
  { pista: 1, id: 'retrato', etiqueta: 'Isabel y Fernando' },
  { pista: 4, id: 'union', etiqueta: 'La unión dinástica' },
  { pista: 9, id: 'expectacion', etiqueta: 'Algo estaba cambiando' },
  { pista: 10, id: 'cierre', etiqueta: 'Una nueva etapa' },
]

export function momentoEn(pistas, segundos, momentosVisuales = momentos) {
  return [...momentosVisuales].reverse().find((momento) => {
    const inicio = Number.isFinite(momento.inicio) ? momento.inicio : pistas[momento.pista]?.inicio
    return segundos >= inicio
  }) ?? momentosVisuales[0]
}

// Formato limitado al VTT de este proyecto; conserva el texto literal del guion.
export function leerVtt(texto) {
  return texto.replace(/^\uFEFF/, '').split(/\r?\n\r?\n/).flatMap((bloque) => {
    const lineas = bloque.trim().split(/\r?\n/)
    const indice = lineas.findIndex((linea) => linea.includes(' --> '))
    if (indice < 0) return []
    const [inicio, fin] = lineas[indice].split(' --> ').map((tiempo) => {
      const [h, m, s] = tiempo.split(':').map(Number)
      return h * 3600 + m * 60 + s
    })
    return Number.isFinite(inicio) && Number.isFinite(fin) && fin > inicio
      ? [{ inicio, fin, texto: lineas.slice(indice + 1).join(' ') }]
      : []
  })
}

export function subtituloEn(pistas, segundos) {
  return pistas.find((pista) => pista.inicio <= segundos && segundos < pista.fin)?.texto ?? ''
}
