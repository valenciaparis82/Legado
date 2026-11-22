import { momentoEn, subtituloEn } from './sincronizacion.js'
import { crearSeguimientoNarracion } from './seguimiento.js'

function formatoTiempo(segundos) {
  if (!Number.isFinite(segundos)) return '--:--'
  const total = Math.floor(segundos)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function iniciarReproductor(contenedor, pistas, alCompletar = () => {}) {
  const audio = contenedor.querySelector('.sala-medio')
  const principal = contenedor.querySelector('.sala-reproducir')
  const repetir = contenedor.querySelector('.sala-repetir')
  const silencio = contenedor.querySelector('.sala-silencio')
  const progreso = contenedor.querySelector('.sala-progreso')
  const actual = contenedor.querySelector('.sala-tiempo-actual')
  const total = contenedor.querySelector('.sala-tiempo-total')
  const estado = contenedor.querySelector('.sala-estado')
  const subtitulos = contenedor.querySelector('#subtitulos-sala')
  const subtitulo = contenedor.querySelector('.sala-subtitulo-actual')
  const control = contenedor.querySelector('.sala-control-subtitulos')
  const galeria = contenedor.querySelector('.sala-galeria')
  const escenario = contenedor.querySelector('.sala-escenario')
  let iniciado = false
  let fallo = false
  let posicionElegida = false
  const seguimiento = crearSeguimientoNarracion()

  // La misma posición del medio alimenta barra, subtítulos y momento visual.
  // Así, seek, pausa y reanudación nunca crean relojes que puedan desfasarse.
  function actualizarPosicion() {
    const posicion = audio.currentTime || 0
    const duracion = audio.duration
    seguimiento.muestra(posicion, duracion, iniciado && !audio.paused && !audio.ended)
    actual.textContent = formatoTiempo(posicion)
    if (Number.isFinite(duracion) && duracion > 0) {
      total.textContent = formatoTiempo(duracion)
      progreso.max = String(duracion)
      progreso.disabled = false
      progreso.value = String(Math.min(posicion, duracion))
      progreso.setAttribute('aria-valuetext', `${formatoTiempo(posicion)} de ${formatoTiempo(duracion)}`)
    }
    const linea = subtituloEn(pistas, posicion)
    subtitulo.textContent = linea || (iniciado ? 'Sin texto en este tramo.' : 'Los subtítulos aparecerán al comenzar la visita.')
    const finalizado = audio.ended || (iniciado && Number.isFinite(duracion)
      && duracion > 0 && posicion >= duracion)
    const activa = !fallo && !finalizado && (iniciado || posicionElegida)
    escenario.dataset.visita = activa ? 'activa' : 'inactiva'
    galeria.dataset.momento = activa ? momentoEn(pistas, posicion).id : 'equilibrio'
  }

  function actualizarEstado() {
    const finalizado = audio.ended || (iniciado && Number.isFinite(audio.duration)
      && audio.duration > 0 && audio.currentTime >= audio.duration)
    const reproduciendo = iniciado && !audio.paused && !finalizado
    estado.textContent = fallo ? 'Audio no disponible' : finalizado ? 'Visita finalizada'
      : reproduciendo ? 'Reproduciendo' : iniciado ? 'Pausado' : 'Sin iniciar'
    principal.textContent = finalizado ? 'Repetir visita' : reproduciendo ? 'Pausar visita'
      : iniciado ? 'Continuar visita' : 'Iniciar visita guiada'
    principal.disabled = fallo
    repetir.disabled = fallo || !iniciado
  }

  async function reproducir(desdeInicio = false) {
    if (desdeInicio || audio.ended) audio.currentTime = 0
    try {
      // play() devuelve una promesa: puede rechazarse por política del navegador
      // o por fallo del recurso; nunca se muestra "Reproduciendo" antes de tiempo.
      await audio.play()
      iniciado = true
      actualizarPosicion()
      actualizarEstado()
    } catch {
      actualizarEstado()
      estado.textContent = 'No se pudo iniciar el audio. Consulta la transcripción.'
    }
  }

  principal.addEventListener('click', () => {
    if (iniciado && !audio.paused && !audio.ended) audio.pause()
    else void reproducir(audio.ended)
  })
  repetir.addEventListener('click', () => { void reproducir(true) })
  silencio.addEventListener('click', () => {
    audio.muted = !audio.muted
    silencio.setAttribute('aria-pressed', String(audio.muted))
    silencio.textContent = audio.muted ? 'Activar sonido' : 'Silenciar'
  })
  progreso.addEventListener('input', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return
    // Al buscar, no retrasamos el foco 850 ms: se aplica en el punto elegido.
    escenario.classList.add('sin-transicion')
    posicionElegida = true
    seguimiento.salto()
    audio.currentTime = Number(progreso.value)
    actualizarPosicion()
    actualizarEstado()
    // Leer el diseño obliga al navegador a pintar el nuevo estado sin transición.
    // Después se recuperan las transiciones para la narración continua.
    void escenario.offsetWidth
    escenario.classList.remove('sin-transicion')
  })
  control.addEventListener('click', () => {
    subtitulos.hidden = !subtitulos.hidden
    control.setAttribute('aria-expanded', String(!subtitulos.hidden))
    control.textContent = subtitulos.hidden ? 'Mostrar subtítulos' : 'Ocultar subtítulos'
  })
  audio.addEventListener('loadedmetadata', actualizarPosicion)
  audio.addEventListener('durationchange', actualizarPosicion)
  audio.addEventListener('timeupdate', actualizarPosicion)
  audio.addEventListener('seeked', () => { seguimiento.salto(); actualizarPosicion() })
  audio.addEventListener('play', () => { iniciado = true; actualizarPosicion(); actualizarEstado() })
  audio.addEventListener('pause', actualizarEstado)
  audio.addEventListener('ended', () => {
    actualizarPosicion()
    actualizarEstado()
    if (seguimiento.finalizar(audio.duration)) alCompletar()
  })
  audio.addEventListener('error', () => {
    fallo = true
    actualizarPosicion()
    actualizarEstado()
  })
  actualizarPosicion()
  actualizarEstado()

  return {
    // Al consultar la leyenda no se modifica currentTime: se reanuda en el mismo punto.
    pausarParaExplorar() {
      if (!audio.paused) audio.pause()
    },
  }
}
