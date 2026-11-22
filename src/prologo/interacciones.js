import { territorios } from './territorios.js'
import { iniciarReproductor } from './reproductor.js'

export function iniciarSala01(contenedor, pistas, alCompletar = () => {}) {
  const concluir = contenedor.querySelector('.sala-concluir')
  const aviso = contenedor.querySelector('.sala-aviso-cierre')
  const sala = contenedor.querySelector('.sala-01')
  let habilitado = false
  let concluido = false
  let observador = null
  let fotograma = null
  const reproductor = iniciarReproductor(contenedor, pistas, () => {
    if (habilitado) return
    habilitado = true
    concluir.disabled = false
    aviso.hidden = false
    sala.classList.add('aviso-activo')
    // Reservamos el alto real del aviso incluso cuando el texto crece en móvil.
    if (typeof ResizeObserver !== 'undefined') {
      observador = new ResizeObserver(() => {
        sala.style.setProperty('--alto-aviso', `${aviso.getBoundingClientRect().height}px`)
      })
      observador.observe(aviso)
    }
    if (typeof requestAnimationFrame === 'function') {
      fotograma = requestAnimationFrame(() => aviso.classList.add('visible'))
    } else {
      aviso.classList.add('visible')
    }
  })
  concluir.addEventListener('click', () => {
    if (!habilitado || concluido) return
    // Si el guardado falla, la vista comunica el error y permite reintentar.
    if (alCompletar() !== false) {
      concluido = true
      concluir.disabled = true
      concluir.hidden = true
    }
  })
  const nombre = contenedor.querySelector('#ficha-nombre')
  const situacion = contenedor.querySelector('.sala-ficha-situacion')
  const explicacion = contenedor.querySelector('.sala-ficha-explicacion')
  const relacion = contenedor.querySelector('.sala-ficha-relacion')
  const fuente = contenedor.querySelector('.sala-ficha-fuente')
  const botones = [...contenedor.querySelectorAll('[data-territorio]')]

  function seleccionarTerritorio(territorio) {
    // textContent impide que los datos históricos se interpreten como HTML.
    nombre.textContent = territorio.nombre
    situacion.textContent = territorio.situacion
    explicacion.textContent = territorio.explicacion
    relacion.textContent = territorio.relacion
    fuente.href = territorio.fuente
    botones.forEach((boton) => {
      boton.setAttribute('aria-pressed', String(boton.dataset.territorio === territorio.id))
    })
  }

  botones.forEach((boton) => {
    boton.addEventListener('click', () => {
      reproductor.pausarParaExplorar()
      const territorio = territorios.find((item) => item.id === boton.dataset.territorio)
      if (territorio) seleccionarTerritorio(territorio)
    })
  })
  seleccionarTerritorio(territorios[0])
  return () => {
    observador?.disconnect()
    if (fotograma !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(fotograma)
  }
}
