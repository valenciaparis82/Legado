import { ANCHO_MAPA, ALTO_MAPA } from './navegacion-mapa.js'

// Puntos sobre la carta ilustrada, NO latitud/longitud de una ruta histórica.
// Recibimos el extremo del tramo previo para compartir exactamente el ancla.
export const DURACION_GUANAHANI = 20_000
const CONTROL_1 = { x: 0.530, y: 0.450 }
const CONTROL_2 = { x: 0.360, y: 0.400 }
const LLEGADA = { x: 0.255, y: 0.405 }
const MUESTRAS = 160

export function crearRutaGuanahani(inicio) {
  const c1 = { x: CONTROL_1.x * ANCHO_MAPA, y: CONTROL_1.y * ALTO_MAPA }
  const c2 = { x: CONTROL_2.x * ANCHO_MAPA, y: CONTROL_2.y * ALTO_MAPA }
  const fin = { x: LLEGADA.x * ANCHO_MAPA, y: LLEGADA.y * ALTO_MAPA }
  const d = `M ${inicio.x} ${inicio.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${fin.x} ${fin.y}`

  function punto(t) {
    const u = 1 - t
    return {
      x: u ** 3 * inicio.x + 3 * u ** 2 * t * c1.x + 3 * u * t ** 2 * c2.x + t ** 3 * fin.x,
      y: u ** 3 * inicio.y + 3 * u ** 2 * t * c1.y + 3 * u * t ** 2 * c2.y + t ** 3 * fin.y,
    }
  }

  function tangente(t) {
    const u = 1 - t
    return {
      x: 3 * u ** 2 * (c1.x - inicio.x) + 6 * u * t * (c2.x - c1.x) + 3 * t ** 2 * (fin.x - c2.x),
      y: 3 * u ** 2 * (c1.y - inicio.y) + 6 * u * t * (c2.y - c1.y) + 3 * t ** 2 * (fin.y - c2.y),
    }
  }

  // El reloj recibe progreso temporal; esta tabla lo convierte en distancia
  // recorrida para conservar una velocidad visual comparable a las anteriores.
  const longitudes = [0]
  let anterior = inicio
  for (let i = 1; i <= MUESTRAS; i++) {
    const siguiente = punto(i / MUESTRAS)
    longitudes.push(longitudes[i - 1] + Math.hypot(siguiente.x - anterior.x, siguiente.y - anterior.y))
    anterior = siguiente
  }
  const total = longitudes[MUESTRAS]
  const anguloInicial = Math.atan2(tangente(0).y, -tangente(0).x)

  function enProgreso(progreso) {
    const distancia = Math.min(1, Math.max(0, progreso)) * total
    let bajo = 0
    let alto = MUESTRAS
    while (bajo + 1 < alto) {
      const medio = Math.floor((bajo + alto) / 2)
      if (longitudes[medio] < distancia) bajo = medio
      else alto = medio
    }
    const tramo = longitudes[alto] - longitudes[bajo]
    const t = (bajo + (tramo ? (distancia - longitudes[bajo]) / tramo : 0)) / MUESTRAS
    const actual = punto(t)
    const angulo = Math.atan2(tangente(t).y, -tangente(t).x)
    return {
      x: actual.x - inicio.x,
      y: actual.y - inicio.y,
      // Ajuste relativo al giro FINAL del Atlántico, sin reiniciar la orientación.
      giro: Math.max(-12, Math.min(12, (anguloInicial - angulo) * 180 / Math.PI * 0.25)),
      distancia,
    }
  }

  return { d, inicio, control1: c1, control2: c2, fin, total, enProgreso }
}
