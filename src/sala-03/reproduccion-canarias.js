// El MP4 ya contiene imagen y locución sincronizadas: aquí no hay audio
// externo ni cambios de playbackRate, a diferencia de la escena de Palos.
export function crearReproduccionCanarias({ video, videoUrl, capa, reproducir, saltar, aviso, alCompletar }) {
  let activa = false
  let generacion = 0

  function cerrar() {
    if (!activa) return
    activa = false
    generacion++
    video.pause()
    video.removeAttribute('src')
    video.load()
    capa.classList.remove('sala-03-cine--visible')
    capa.hidden = true
    capa.inert = true
    alCompletar()
  }

  function fallo() {
    if (!activa) return
    video.pause()
    aviso.hidden = false
    reproducir.hidden = false
    reproducir.focus()
  }

  function intentar() {
    if (!activa) return
    const intento = ++generacion
    aviso.hidden = true
    reproducir.hidden = true
    video.muted = false
    video.playbackRate = 1
    let resultado
    try { resultado = video.play() } catch { fallo(); return }
    Promise.resolve(resultado).catch(() => {
      if (activa && generacion === intento) fallo()
    })
  }

  function iniciar() {
    if (activa) return
    activa = true
    video.currentTime = 0
    video.muted = false
    video.playbackRate = 1
    video.src = videoUrl
    capa.hidden = false
    capa.inert = false
    // El diálogo reutiliza el CSS de Palos, que parte de opacity: 0.
    // Sin la clase visible se oye el MP4, pero ni vídeo ni controles aparecen.
    capa.classList.add('sala-03-cine--visible')
    saltar.focus()
    intentar()
  }

  function alTeclado(evento) {
    if (!activa) return
    if (evento.key === 'Escape') {
      evento.preventDefault()
      cerrar()
    } else if (evento.key === 'Tab') {
      const botones = reproducir.hidden ? [saltar] : [reproducir, saltar]
      const indice = botones.indexOf(globalThis.document?.activeElement)
      evento.preventDefault()
      botones[(indice + (evento.shiftKey ? botones.length - 1 : 1)) % botones.length].focus()
    }
  }

  video.addEventListener('ended', cerrar)
  video.addEventListener('error', fallo)
  reproducir.addEventListener('click', intentar)
  saltar.addEventListener('click', cerrar)
  capa.addEventListener('keydown', alTeclado)

  return {
    iniciar,
    limpiar() {
      activa = false
      generacion++
      video.pause()
      video.removeAttribute('src')
      video.load()
      capa.classList.remove('sala-03-cine--visible')
      capa.hidden = true
      capa.inert = true
      video.removeEventListener('ended', cerrar)
      video.removeEventListener('error', fallo)
      reproducir.removeEventListener('click', intentar)
      saltar.removeEventListener('click', cerrar)
      capa.removeEventListener('keydown', alTeclado)
    },
  }
}
