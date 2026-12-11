import { ANCHO_MAPA, ALTO_MAPA } from './navegacion-mapa.js'

export const DURACION_NAVEGACION = 7_000
// Puntos ilustrativos sobre esta carta, no coordenadas geográficas. El extremo
// se deja al oeste de las islas para que los barcos no tapen el marcador.
const CONTROL = { x: 0.77, y: 0.345 }
const LLEGADA = { x: 0.72, y: 0.465 }
const MUESTRAS = 160

export function crearRutaCanarias(inicioNormalizado) {
  const inicio = { x: inicioNormalizado.x * ANCHO_MAPA, y: inicioNormalizado.y * ALTO_MAPA }
  const control = { x: CONTROL.x * ANCHO_MAPA, y: CONTROL.y * ALTO_MAPA }
  const fin = { x: LLEGADA.x * ANCHO_MAPA, y: LLEGADA.y * ALTO_MAPA }
  const d = `M ${inicio.x} ${inicio.y} Q ${control.x} ${control.y} ${fin.x} ${fin.y}`

  function punto(t) {
    const resto = 1 - t
    return {
      x: resto * resto * inicio.x + 2 * resto * t * control.x + t * t * fin.x,
      y: resto * resto * inicio.y + 2 * resto * t * control.y + t * t * fin.y,
    }
  }

  function tangente(t) {
    return {
      x: 2 * (1 - t) * (control.x - inicio.x) + 2 * t * (fin.x - control.x),
      y: 2 * (1 - t) * (control.y - inicio.y) + 2 * t * (fin.y - control.y),
    }
  }

  // La t de una Bézier no recorre distancias iguales. Una tabla corta de
  // longitudes acumuladas convierte el tiempo lineal en distancia casi lineal.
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
      // La ilustración ya mira al oeste: solo se insinúa el giro hacia el sur.
      giro: -Math.min(12, Math.max(0, (angulo - anguloInicial) * 180 / Math.PI * 0.25)),
      distancia,
    }
  }

  return { d, inicio, control, fin, total, enProgreso }
}

export function crearAnimacionCanarias({
  ruta, alDibujar, alLlegar, reducirMovimiento, duracion = DURACION_NAVEGACION,
  suavizarLlegada = false,
  solicitar = (callback) => requestAnimationFrame(callback),
  cancelar = (id) => cancelAnimationFrame(id),
}) {
  let estado = 'pendiente'
  let fotograma = null
  let inicioTiempo = null
  let progresoActual = 0

  function dibujar(progreso) {
    // Solo el segundo tramo solicita un frenado corto. Guardamos el tiempo
    // lineal para poder reanudar sin saltos; la posición y el rastro comparten
    // el avance visual suavizado durante el último 10 % del recorrido.
    progresoActual = progreso
    const tramoFinal = Math.max(0, (progreso - 0.9) / 0.1)
    const visual = suavizarLlegada && progreso > 0.9
      ? 0.9 + 0.1 * (tramoFinal + tramoFinal ** 2 - tramoFinal ** 3) : progreso
    alDibujar(ruta.enProgreso(visual), visual)
  }

  function llegar() {
    fotograma = null
    estado = 'llegada'
    dibujar(1)
    alLlegar()
  }

  function avanzar(tiempo) {
    if (estado !== 'navegando') return
    if (inicioTiempo === null) inicioTiempo = tiempo - progresoActual * duracion
    const progreso = Math.min(1, Math.max(0, (tiempo - inicioTiempo) / duracion))
    if (progreso === 1) return llegar()
    dibujar(progreso)
    fotograma = solicitar(avanzar)
  }

  function iniciarDesde(progreso) {
    if (estado !== 'pendiente') return false
    estado = 'navegando'
    if (reducirMovimiento() || progreso >= 1) llegar()
    else {
      dibujar(Math.min(1, Math.max(0, progreso)))
      fotograma = solicitar(avanzar)
    }
    return true
  }

  return {
    iniciar: () => iniciarDesde(0),
    reanudar: iniciarDesde,
    limpiar() {
      if (fotograma !== null) cancelar(fotograma)
      fotograma = null
      estado = 'cerrada'
    },
    get estado() { return estado },
    get progreso() { return progresoActual },
  }
}
