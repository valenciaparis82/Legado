import './estuche.css'
import tapaExterior from '../../images/estuche/tapa-exterior.webp'
import tapaInterior from '../../images/estuche/tapa-interior.webp'
import baseInterior from '../../images/estuche/base-interior.webp'
import { buscarCarta } from '../coleccion/catalogo.js'
import { imagenesCartas } from '../coleccion/recursos.js'
import { guardarCarta, obtenerDesbloqueadas } from '../coleccion/coleccion.js'
import { recompensaPendiente } from '../coleccion/recompensa.js'
import { crearSecuencia } from '../pruebas/estuche/secuencia.js'

export function crearEstuche(id, modoPrueba = false) {
  const carta = buscarCarta(id)
  if (!carta || !imagenesCartas[id]) throw new Error('Carta sin recursos de estuche')
  const imagenes = imagenesCartas[id]
  return `
    <section class="prueba-escenario" aria-label="Estuche de cartas coleccionables">
      <div class="estuche-escena" data-estado="cerrado">
        <div class="estuche-base">
          <img class="estuche-imagen" src="${baseInterior}" alt="Base borgoña ornamentada del estuche" />
          <button class="estuche-carta" type="button" aria-label="Presentar la carta de ${carta.nombre}" aria-describedby="estuche-reverso-descripcion" aria-pressed="false" disabled>
            <span class="estuche-carta-giro">
              <span class="estuche-cara estuche-cara-frontal"><img src="${imagenes.anverso}" alt="" /></span>
              <span class="estuche-cara estuche-cara-trasera">
                <img src="${imagenes.reverso}" alt="" />
                <span class="carta-reverso-contenido">
                   <span class="carta-reverso-identidad"><span>${carta.cargo}</span>${carta.reinado ? `<span>Reinado: ${carta.reinado}</span>` : ''}</span>
                  <span class="carta-reverso-descripcion">${carta.descripcion}</span>
                  <span class="carta-reverso-hitos">${carta.hitos.map((hito) => `<span>${hito}</span>`).join('')}</span>
                   ${id === 'isabel-i' ? `<span class="carta-reverso-pie">LEGADO · ${carta.rareza.toLocaleUpperCase('es')}</span>` : ''}
                </span>
              </span>
            </span>
          </button>
        </div>
         <span id="estuche-reverso-descripcion" class="solo-lectores">${carta.nombre}. ${carta.fechas}. ${carta.cargo}. ${carta.reinado ? `Reinado: ${carta.reinado}. ` : ''}${carta.descripcion} ${carta.hitos.join('. ')}. LEGADO · ${carta.rareza}. Recreación artística generada mediante IA.</span>
        <div class="estuche-tapa" aria-hidden="true">
          <div class="estuche-tapa-cara estuche-tapa-exterior"><img src="${tapaExterior}" alt="" /></div>
          <div class="estuche-tapa-cara estuche-tapa-interior"><img src="${tapaInterior}" alt="" /></div>
        </div>
        <button class="estuche-abrir" type="button" aria-label="Abrir estuche tocando la tapa">${id === 'colon' ? '<span class="estuche-abrir-etiqueta" aria-hidden="true">Abrir estuche</span>' : ''}</button>
      </div>
    </section>
    <div class="presentacion-carta" hidden>
      <div class="presentacion-velo" aria-hidden="true"></div>
      <div class="presentacion-panel">
        <div class="presentacion-encuadre"></div>
        <div class="presentacion-informacion" aria-hidden="true">
           <p class="presentacion-etiqueta">${id === 'colon' ? 'CARTA ÉPICA · RECREACIÓN ARTÍSTICA CON IA' : 'NUEVA CARTA DESCUBIERTA'}</p>
          <h2>${carta.nombre}</h2>
          <p>${carta.rareza.toLocaleUpperCase('es')} · ${carta.categoria}</p>
          <div class="presentacion-acciones">
            <button class="accion-recompensa" type="button" disabled>${modoPrueba ? 'Guardar en mi colección' : 'Ver en mi álbum'}</button>
             ${modoPrueba ? '' : id === 'colon'
                ? '<a class="accion-continuar-historia" href="#/colecciones">Ir a Colecciones</a><a class="accion-continuar-historia" href="#/salas">Volver a las salas</a>'
                : id === 'isabel-i'
               ? '<a class="accion-continuar-historia" href="#/prologo/sala-02">Continuar la historia</a>'
               : '<a class="accion-continuar-historia" href="#/salas">Volver a las salas</a>'}
          </div>
          <p class="recompensa-mensaje" role="status" aria-live="polite"></p>
        </div>
      </div>
    </div>
    ${modoPrueba ? `<section class="prueba-controles" aria-label="Controles técnicos de esta prueba">
      <p class="prueba-aviso">Controles técnicos · solo modo de pruebas</p>
      <button class="cerrar-estuche" type="button" disabled>Cerrar estuche</button>
      <button class="reiniciar-estuche" type="button">Reiniciar</button>
      <p class="prueba-estado" role="status" aria-live="polite">Estuche cerrado.</p>
    </section>` : `<div class="recompensa-controles">
      <p class="prueba-estado" role="status" aria-live="polite">Estuche cerrado.</p></div>`}
  `
}

// La lógica y las animaciones son idénticas en la prueba y en la recompensa.
// Solo cambian el guardado (manual en pruebas, previo en la experiencia pública)
// y la presencia de controles técnicos.
export function iniciarEstuche(raiz, { id, modoPrueba = false, alAlbum, guardarAlDescubrir = false }) {
  const escena = raiz.querySelector('.estuche-escena')
  const tapa = raiz.querySelector('.estuche-tapa')
  const carta = raiz.querySelector('.estuche-carta')
  const base = raiz.querySelector('.estuche-base')
  const presentacion = raiz.querySelector('.presentacion-carta')
  const encuadre = raiz.querySelector('.presentacion-encuadre')
  const informacion = raiz.querySelector('.presentacion-informacion')
  const accion = raiz.querySelector('.accion-recompensa')
  const mensaje = raiz.querySelector('.recompensa-mensaje')
  const abrir = raiz.querySelector('.estuche-abrir')
  const cerrar = raiz.querySelector('.cerrar-estuche')
  const reiniciar = raiz.querySelector('.reiniciar-estuche')
  const estadoTexto = raiz.querySelector('.prueba-estado')
  const accesoAlbum = raiz.querySelector('.prueba-acceso-album')
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)')
  let respaldo = null
  let respaldoCarta = null
  let girando = false
  let generacion = 0
  let animacionCarta = null
  let guardada = !modoPrueba && !guardarAlDescubrir
  let secuencia
  let estadoAnterior = null

  if (modoPrueba) {
    try { guardada = obtenerDesbloqueadas().includes(id) } catch {
      mensaje.textContent = 'No se pudo leer la colección. Comprueba el almacenamiento antes de guardar.'
    }
    if (accesoAlbum) accesoAlbum.hidden = !guardada
  }
  if (guardarAlDescubrir) {
    try { guardada = obtenerDesbloqueadas().includes(id) } catch {
      mensaje.textContent = 'No se pudo leer la colección. Podrás reintentar el guardado tras descubrir la carta.'
    }
  }

  function avisarSalida(evento) {
    if (!modoPrueba || !recompensaPendiente(guardada, secuencia.faseCartaActual())) return
    evento.preventDefault()
    evento.returnValue = ''
  }
  window.addEventListener('beforeunload', avisarSalida)
  function cancelarRespaldo() {
    if (respaldo !== null) clearTimeout(respaldo)
    respaldo = null
  }
  function mostrarEstado({ estado, invertida, faseCarta }) {
    cancelarRespaldo()
    escena.dataset.estado = estado
    escena.classList.toggle('estuche-abierto', estado === 'abriendo' || estado === 'abierto')
    carta.classList.toggle('carta-invertida', invertida)
    carta.disabled = estado !== 'abierto'
    carta.setAttribute('aria-disabled', String(['ampliando', 'girando', 'regresando'].includes(faseCarta)))
    carta.setAttribute('aria-pressed', String(invertida))
    carta.setAttribute('aria-label', faseCarta === 'guardada'
      ? `Presentar la carta de ${buscarCarta(id).nombre}`
      : `Girar la carta de ${buscarCarta(id).nombre} para ver el ${invertida ? 'anverso' : 'reverso'}`)
    abrir.setAttribute('aria-disabled', String(estado !== 'cerrado'))
    if (cerrar) cerrar.disabled = estado !== 'abierto' || faseCarta !== 'guardada'
    if (reiniciar) reiniciar.disabled = recompensaPendiente(guardada, faseCarta)
    accion.disabled = faseCarta !== 'ampliada'
    accion.textContent = guardada ? 'Ver en mi álbum' : 'Guardar en mi colección'
    informacion.classList.toggle('visible', faseCarta === 'ampliada' || faseCarta === 'girando')
    informacion.setAttribute('aria-hidden', String(faseCarta !== 'ampliada' && faseCarta !== 'girando'))
    estadoTexto.textContent = faseCarta === 'ampliando' ? 'Presentando la carta.'
      : faseCarta === 'ampliada' || faseCarta === 'girando'
        ? invertida ? 'Carta ampliada; reverso visible.' : 'Carta ampliada; anverso visible.'
        : ({
          cerrado: 'Estuche cerrado.', espera: 'Preparando la apertura.',
          abriendo: 'Abriendo estuche.', abierto: 'Estuche abierto; carta disponible.',
          cerrando: 'Cerrando estuche.',
        }[estado])
    if (estado === 'abriendo' || estado === 'cerrando') {
      if (movimientoReducido.matches) queueMicrotask(() => secuencia.completarGiro())
      else respaldo = setTimeout(() => secuencia.completarGiro(), 1750)
    }
    // El control de la tapa desaparece al abrirse: entregamos el foco a la carta.
    if (estado === 'abierto' && estadoAnterior === 'abriendo') carta.focus({ preventScroll: true })
    if (estado === 'cerrado' && estadoAnterior === 'cerrando') abrir.focus({ preventScroll: true })
    estadoAnterior = estado
  }
  secuencia = crearSecuencia(mostrarEstado)
  abrir.addEventListener('click', () => { secuencia.abrir(movimientoReducido.matches) })

  // FLIP mide el mismo elemento antes y después de trasladarlo al plano superior.
  async function presentarCarta() {
    if (!secuencia.presentarCarta()) return
    const token = generacion
    const desde = carta.getBoundingClientRect()
    presentacion.hidden = false
    encuadre.append(carta)
    carta.classList.add('en-presentacion')
    const hasta = carta.getBoundingClientRect()
    let animacion = null
    if (!movimientoReducido.matches) {
      const invertida = `translate(${desde.left - hasta.left}px, ${desde.top - hasta.top}px) scale(${desde.width / hasta.width})`
      animacion = carta.animate(
        [{ transform: invertida }, { transform: 'none' }],
        { duration: 800, easing: 'cubic-bezier(0.22, 0.65, 0.25, 1)', fill: 'both' },
      )
      animacionCarta = animacion
      try { await animacion.finished } catch { return }
    }
    if (token !== generacion) return
    animacion?.cancel()
    animacionCarta = null
    secuencia.completarPresentacion()
    // El descubrimiento ocurre al terminar el vuelo de la carta, no al llegar
    // al mapa ni al terminar el vídeo. Si falla el almacenamiento, el botón
    // de la presentación permite reintentar sin repetir la navegación.
    if (guardarAlDescubrir && !guardada) {
      try {
        guardarCarta(id)
        guardada = true
        mostrarEstado({ estado: secuencia.estadoActual(), faseCarta: secuencia.faseCartaActual(),
          invertida: carta.classList.contains('carta-invertida') })
        mensaje.textContent = 'Carta descubierta y guardada en tu colección.'
      } catch {
        mensaje.textContent = 'No se pudo guardar la carta. Usa «Guardar en mi colección» para reintentar.'
      }
    }
    carta.focus({ preventScroll: true })
  }
  function terminarGiroCarta() {
    if (!girando) return
    if (respaldoCarta !== null) clearTimeout(respaldoCarta)
    respaldoCarta = null
    girando = false
    secuencia.completarGiroCarta()
  }
  carta.addEventListener('click', () => {
    if (secuencia.faseCartaActual() === 'guardada') { void presentarCarta(); return }
    if (girando || secuencia.faseCartaActual() !== 'ampliada') return
    girando = true
    secuencia.girarCarta()
    if (movimientoReducido.matches) terminarGiroCarta()
    else respaldoCarta = setTimeout(terminarGiroCarta, 850)
  })
  accion.addEventListener('click', () => {
    if (secuencia.faseCartaActual() !== 'ampliada') return
    if (!guardada) {
      try {
        guardarCarta(id)
        guardada = true
        if (accesoAlbum) accesoAlbum.hidden = false
        mostrarEstado({ estado: secuencia.estadoActual(), faseCarta: secuencia.faseCartaActual(),
          invertida: carta.classList.contains('carta-invertida') })
        mensaje.textContent = 'Carta guardada. Ya puedes verla en tu álbum.'
        accion.focus({ preventScroll: true })
      } catch {
        mensaje.textContent = 'No se pudo guardar. Comprueba el almacenamiento e inténtalo de nuevo.'
      }
      return
    }
    alAlbum(id)
  })
  cerrar?.addEventListener('click', () => { secuencia.cerrar() })
  reiniciar?.addEventListener('click', () => {
    if (recompensaPendiente(guardada, secuencia.faseCartaActual())) return
    generacion += 1
    animacionCarta?.cancel()
    animacionCarta = null
    cancelarRespaldo()
    if (respaldoCarta !== null) clearTimeout(respaldoCarta)
    respaldoCarta = null
    girando = false
    escena.classList.add('sin-transicion')
    carta.classList.remove('en-presentacion')
    base.append(carta)
    presentacion.hidden = true
    secuencia.reiniciar()
    void escena.offsetWidth
    escena.classList.remove('sin-transicion')
  })
  tapa.addEventListener('transitionend', (evento) => {
    if (evento.target === tapa && evento.propertyName === 'transform') secuencia.completarGiro()
  })
  raiz.querySelector('.estuche-carta-giro').addEventListener('transitionend', (evento) => {
    if (evento.target === evento.currentTarget && evento.propertyName === 'transform') terminarGiroCarta()
  })
  return () => {
    generacion += 1
    animacionCarta?.cancel()
    cancelarRespaldo()
    if (respaldoCarta !== null) clearTimeout(respaldoCarta)
    window.removeEventListener('beforeunload', avisarSalida)
  }
}
