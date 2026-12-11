// La locución es el reloj de la escena: el vídeo se ajusta a ella, nunca al
// revés. El vídeo se ralentiza y su pista de audio permanece silenciada.
// Duraciones comprobadas de los archivos originales: 8 s y 366 fotogramas
// MPEG de 1152 muestras a 44100 Hz, respectivamente.
const DURACION_VIDEO = 8
const DURACION_LOCUCION = 366 * 1152 / 44100
export const VELOCIDAD_VIDEO = DURACION_VIDEO / DURACION_LOCUCION

export function crearReproduccionPartida({
  video, audio, capa, saltar, reintentar, aviso, videoUrl, audioUrl, alCompletar,
}) {
  let activa = false
  let iniciando = false
  let generacion = 0
  let cierrePendiente
  const reducirMovimiento = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  function detener() {
    generacion++
    activa = false
    iniciando = false
    video.pause()
    audio.pause()
    video.removeAttribute('src')
    audio.removeAttribute('src')
    video.load()
    audio.load()
  }

  function ocultar() {
    capa.classList.remove('sala-03-cine--visible')
    capa.inert = true
    if (reducirMovimiento()) {
      capa.hidden = true
    } else {
      cierrePendiente = setTimeout(() => { capa.hidden = true }, 180)
    }
  }

  function terminar() {
    if (!activa) return
    detener()
    ocultar()
    alCompletar()
  }

  function error() {
    if (!activa) return
    video.pause()
    audio.pause()
    aviso.hidden = false
    reintentar.hidden = false
  }

  function iniciar() {
    if (activa && reintentar.hidden) return
    clearTimeout(cierrePendiente)
    activa = true
    iniciando = true
    const intento = ++generacion
    video.muted = true
    video.controls = false
    // Se aplica antes de play() tanto en el primer visionado como al repetir.
    video.playbackRate = VELOCIDAD_VIDEO
    video.src = videoUrl
    audio.src = audioUrl
    video.currentTime = 0
    audio.currentTime = 0
    aviso.hidden = true
    reintentar.hidden = true
    capa.hidden = false
    capa.inert = false
    // Mostrar el oscurecimiento aunque el navegador tarde en resolver play()
    // o rechace el archivo: el aviso de error nunca queda invisible.
    if (globalThis.requestAnimationFrame) {
      globalThis.requestAnimationFrame(() => {
        if (intento === generacion && activa) capa.classList.add('sala-03-cine--visible')
      })
    } else {
      capa.classList.add('sala-03-cine--visible')
    }
    // Ambos play() ocurren en el mismo gesto del usuario; esperar a uno antes
    // de iniciar el otro puede hacer que el navegador bloquee el sonido.
    let reproducciones
    try {
      reproducciones = [video.play(), audio.play()]
    } catch {
      iniciando = false
      error()
      return
    }
    Promise.all(reproducciones.map((resultado) => Promise.resolve(resultado))).then(() => {
      if (intento !== generacion) return
      iniciando = false
    }).catch(() => {
      if (intento !== generacion) return
      iniciando = false
      error()
    })
  }

  function alPausar() {
    // Algunos motores emiten pause justo antes de ended; no detener el MP3
    // durante los últimos instantes por una diferencia de temporización.
    if (activa && !video.ended && (!Number.isFinite(video.duration) ||
        video.currentTime < video.duration - 0.05)) audio.pause()
  }

  function alReanudar() {
    if (!activa || iniciando || video.ended || !audio.paused || !reintentar.hidden) return
    // Solo tras una pausa se realinea una vez. Buscar fotogramas continuamente
    // durante la reproducción normal provoca tirones visibles.
    video.currentTime = Math.min(DURACION_VIDEO, audio.currentTime * VELOCIDAD_VIDEO)
    try { Promise.resolve(audio.play()).catch(error) } catch { error() }
  }

  function alFinVideo() {
    if (!activa) return
    if (audio.ended) terminar()
    else if (audio.paused && reintentar.hidden) {
      try { Promise.resolve(audio.play()).catch(error) } catch { error() }
    }
    // Si el vídeo termina antes, se espera a la voz sin adelantarla.
  }

  function alFinAudio() {
    // Es la voz la que decide el final de la secuencia, incluso si un
    // navegador ha dejado el vídeo ligeramente atrasado.
    if (activa) terminar()
  }

  function alEscape(evento) {
    if (evento.key === 'Escape' && activa) {
      evento.preventDefault()
      terminar()
    } else if (evento.key === 'Tab' && activa) {
      // Solo los controles del diálogo reciben el foco mientras está abierto.
      const botones = reintentar.hidden ? [saltar] : [reintentar, saltar]
      const actual = botones.indexOf(globalThis.document?.activeElement)
      evento.preventDefault()
      botones[(actual + (evento.shiftKey ? botones.length - 1 : 1)) % botones.length].focus()
    }
  }

  video.addEventListener('pause', alPausar)
  video.addEventListener('play', alReanudar)
  video.addEventListener('ended', alFinVideo)
  video.addEventListener('error', error)
  audio.addEventListener('ended', alFinAudio)
  audio.addEventListener('error', error)
  saltar.addEventListener('click', terminar)
  function alReintentar() {
    if (activa && !reintentar.hidden) {
      detener()
      iniciar()
    }
  }
  reintentar.addEventListener('click', alReintentar)
  capa.addEventListener('keydown', alEscape)

  return {
    iniciar,
    limpiar() {
      clearTimeout(cierrePendiente)
      detener()
      capa.hidden = true
      capa.inert = true
      video.removeEventListener('pause', alPausar)
      video.removeEventListener('play', alReanudar)
      video.removeEventListener('ended', alFinVideo)
      video.removeEventListener('error', error)
      audio.removeEventListener('ended', alFinAudio)
      audio.removeEventListener('error', error)
      saltar.removeEventListener('click', terminar)
      reintentar.removeEventListener('click', alReintentar)
      capa.removeEventListener('keydown', alEscape)
    },
  }
}
