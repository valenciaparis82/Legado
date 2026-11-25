import './album.css'
import { cartas } from '../coleccion/catalogo.js'
import { obtenerDesbloqueadas } from '../coleccion/coleccion.js'
import { imagenesCartas } from '../coleccion/recursos.js'
import { bloquesBiografia, crearNodoBloque, paginarBloques } from './paginas.js'
import { biografiaIsabel } from './biografia-isabel.js'
import { biografiaBoabdil } from './biografia-boabdil.js'

const biografias = { 'isabel-i': biografiaIsabel, boabdil: biografiaBoabdil }

// Motivo vegetal abstracto y simétrico: no representa un blasón histórico.
const floritura = `
  <svg class="album-floritura" viewBox="0 0 100 36" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M50 29V9m0 13c-9 0-13-5-12-12 7 0 11 4 12 12Zm0 0c9 0 13-5 12-12-7 0-11 4-12 12ZM36 27c-9 2-17-1-21-9 7-3 15 1 21 9Zm28 0c9 2 17-1 21-9-7-3-15 1-21 9Z"/>
    <path d="M13 27c-4 0-7 2-9 5m83-5c4 0 7 2 9 5M45 7c2-3 4-4 5-6 1 2 3 3 5 6"/>
  </svg>
`

function encabezado(totalDescubiertas = null) {
  return `
    <header class="album-cabecera">
      <div class="album-cabecera-identidad">
        <a class="album-marca" href="#/" aria-label="Ir al inicio de LEGADO">LEGADO</a>
        <span class="album-cabecera-ornamento">${floritura}</span>
        <div>
          <h1 tabindex="-1">Mi álbum</h1>
          <p class="album-subtitulo">Colección de la Monarquía Hispánica</p>
        </div>
      </div>
      ${totalDescubiertas === null ? '' : `
        <div class="album-progreso" aria-label="${totalDescubiertas} ${totalDescubiertas === 1 ? 'carta descubierta' : 'cartas descubiertas'}">
          <span class="album-progreso-numero">${totalDescubiertas}</span>
          <span>${totalDescubiertas === 1 ? 'Carta descubierta' : 'Cartas descubiertas'}</span>
        </div>`}
    </header>
  `
}

function ficha(carta) {
  const imagenes = imagenesCartas[carta.id]
  return `
    <main class="album-contenido album-contenido-detalle">
      <a class="album-volver" href="#/album"><span aria-hidden="true">←</span> Volver al álbum</a>
      <section class="album-detalle" aria-labelledby="album-ficha-titulo">
        <div class="album-carta-columna">
          <div class="album-carta-escenario">
             <button class="album-carta" type="button" data-id="${carta.id}" data-nombre="${carta.nombre}" aria-label="Girar la carta de ${carta.nombre} para ver el reverso" aria-pressed="false">
              <span class="album-carta-giro">
                <span class="album-cara album-anverso"><img src="${imagenes.anverso}" alt="" /></span>
                <span class="album-cara album-reverso">
                  <img src="${imagenes.reverso}" alt="" />
                  <span class="album-reverso-texto" aria-hidden="true">
                    <span class="album-reverso-identidad"><span>${carta.cargo}</span><span>Reinado: ${carta.reinado}</span></span>
                    <span class="album-reverso-descripcion">${carta.descripcion}</span>
                    <span class="album-reverso-hitos">${carta.hitos.map((hito) => `<span>${hito}</span>`).join('')}</span>
                     ${carta.id === 'isabel-i' ? `<span class="album-reverso-pie">LEGADO · ${carta.rareza.toLocaleUpperCase('es')}</span>` : ''}
                  </span>
                </span>
              </span>
            </button>
          </div>
          <p class="album-ayuda">Pulsa la carta para contemplar la otra cara.</p>
        </div>
        <div class="album-ficha">
           <h1 id="album-ficha-titulo" tabindex="-1" aria-label="${carta.id === 'isabel-i' ? `${carta.nombre} · 1451–1504 · Reina de Castilla` : `${carta.nombre} · ${carta.nombreHistorico} · ${carta.categoria}`}">${carta.id === 'isabel-i' ? 'ISABEL I · 1451–1504 · REINA DE CASTILLA' : 'BOABDIL · MUHAMMAD XII'}</h1>
           <div class="album-biografia-lectura" role="region" aria-label="Biografía de ${carta.nombre}, páginas">
            <div class="album-biografia-contenido" tabindex="-1"></div>
          </div>
          <nav class="album-biografia-navegacion" aria-label="Páginas de la biografía">
            <button class="album-pagina-anterior" type="button" disabled>Anterior</button>
            <span class="album-pagina-estado" role="status" aria-live="polite">Preparando lectura…</span>
            <button class="album-pagina-siguiente" type="button" disabled>Siguiente</button>
          </nav>
          <div class="album-biografia-medidor" aria-hidden="true"></div>
        </div>
      </section>
    </main>
  `
}

function galeria(desbloqueadas) {
  return `
    <main class="album-contenido">
      <ul class="album-lista" aria-label="Cartas y espacios por descubrir">
        ${cartas.map((carta) => {
          const abierta = desbloqueadas.includes(carta.id)
          return `<li class="album-hueco">${abierta
            ? `<a class="album-pieza" href="#/album?carta=${encodeURIComponent(carta.id)}">
                <span class="album-imagen"><img src="${imagenesCartas[carta.id].anverso}" alt="" /></span>
                <span class="album-inscripcion">${carta.nombre}<small>${carta.rareza}</small></span>
              </a>`
            : `<div class="album-pieza album-bloqueada" aria-label="${carta.nombre}, bloqueada">
                <span class="album-silueta" aria-hidden="true"></span>
                <span class="album-inscripcion">${carta.nombre}<small>Por descubrir</small></span>
              </div>`}</li>`
        }).join('')}
         ${Array.from({ length: 2 }, () => `
          <li class="album-hueco album-reserva">
            <div class="album-pieza album-bloqueada" aria-label="Espacio reservado, por descubrir">
              <span class="album-silueta" aria-hidden="true"></span>
              <span class="album-inscripcion">Por descubrir</span>
            </div>
          </li>`).join('')}
      </ul>
    </main>
  `
}

export function crearAlbum(idSeleccionado = '') {
  let desbloqueadas
  try {
    desbloqueadas = obtenerDesbloqueadas()
  } catch {
    return `<div class="album">${encabezado()}<main class="album-contenido"><p role="alert">No se pudo leer la colección de este navegador. Comprueba el almacenamiento local antes de continuar.</p></main></div>`
  }
  const elegida = cartas.find((carta) => carta.id === idSeleccionado && desbloqueadas.includes(carta.id))
  const totalDescubiertas = cartas.filter((carta) => desbloqueadas.includes(carta.id)).length
  return `<div class="album">${elegida ? '' : encabezado(totalDescubiertas)}${elegida ? ficha(elegida) : galeria(desbloqueadas)}</div>`
}

export function iniciarAlbum(raiz) {
  const carta = raiz.querySelector('.album-carta')
  if (!carta) return
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)')
  let girando = false
  let respaldo
  const nombre = carta.dataset.nombre
  carta.addEventListener('click', () => {
    if (girando) return
    girando = true
    const invertida = carta.classList.toggle('invertida')
    carta.setAttribute('aria-pressed', String(invertida))
    carta.setAttribute('aria-label', `Girar la carta de ${nombre} para ver el ${invertida ? 'anverso' : 'reverso'}`)
    if (movimientoReducido.matches) girando = false
    else respaldo = setTimeout(() => { girando = false }, 850)
  })
  carta.querySelector('.album-carta-giro').addEventListener('transitionend', (evento) => {
    if (evento.target === evento.currentTarget && evento.propertyName === 'transform') {
      clearTimeout(respaldo)
      girando = false
    }
  })
  const id = raiz.querySelector('.album-carta')?.dataset.id
  if (biografias[id]) iniciarBiografia(raiz, biografias[id])
}

function iniciarBiografia(raiz, biografia) {
  const columna = raiz.querySelector('.album-carta-columna')
  const panel = raiz.querySelector('.album-ficha')
  const lectura = panel.querySelector('.album-biografia-lectura')
  const contenido = panel.querySelector('.album-biografia-contenido')
  const medidor = panel.querySelector('.album-biografia-medidor')
  const anterior = panel.querySelector('.album-pagina-anterior')
  const siguiente = panel.querySelector('.album-pagina-siguiente')
  const estado = panel.querySelector('.album-pagina-estado')
  const bloques = bloquesBiografia(biografia)
  let paginas = []
  let numero = 0
  let fotograma = null
  const movil = window.matchMedia('(max-width: 900px)')
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)')

  function nodos(piezas) {
    return piezas.map((pieza) => crearNodoBloque(bloques[pieza.indice], pieza))
  }
  function mostrar(animar = false) {
    contenido.replaceChildren(...nodos(paginas[numero]))
    lectura.scrollTop = 0
    const capitulo = bloques[paginas[numero][0].indice].capitulo
    estado.textContent = `Página ${numero + 1} de ${paginas.length} · ${capitulo === biografia.capitulos.length ? 'Fuentes' : biografia.provisional ? 'Introducción provisional' : `Capítulo ${capitulo + 1}`}`
    anterior.disabled = numero === 0
    siguiente.disabled = numero === paginas.length - 1
    // La transición solo afecta al manuscrito, nunca a la carta ni al pie.
    if (animar && !reducido.matches) {
      contenido.classList.remove('album-pagina-entrando')
      void contenido.offsetWidth
      contenido.classList.add('album-pagina-entrando')
    }
  }
  function recalcular() {
    if (!raiz.isConnected) return
    // En escritorio la altura sigue a la carta; en móvil CSS asigna un
    // espacio de lectura cómodo y la carta queda encima.
    panel.style.height = movil.matches ? '' : `${Math.ceil(columna.getBoundingClientRect().height)}px`
    const ancla = paginas[numero]?.[0]
    const alto = lectura.clientHeight
    if (!alto || !lectura.clientWidth) return
    const cabe = (piezas) => {
      medidor.replaceChildren(...nodos(piezas))
      return medidor.scrollHeight <= alto + 1
    }
    paginas = paginarBloques(bloques, cabe)
    if (!paginas.length) return
    numero = ancla
      ? Math.max(0, paginas.findIndex((pagina, indice) =>
        pagina[0].indice > ancla.indice ||
        (pagina.at(-1).indice >= ancla.indice &&
          (pagina.at(-1).indice > ancla.indice || pagina.at(-1).fin > ancla.inicio)) ||
        indice === paginas.length - 1))
      : 0
    mostrar()
  }
  function programar() {
    if (fotograma !== null) cancelAnimationFrame(fotograma)
    fotograma = requestAnimationFrame(() => { fotograma = null; recalcular() })
  }
  function cambiar(direccion) {
    const destino = numero + direccion
    if (destino < 0 || destino >= paginas.length) return
    numero = destino
    mostrar(true)
    // Al cambiar de hoja, el lector de teclado empieza por el texto nuevo.
    contenido.focus({ preventScroll: true })
  }
  anterior.addEventListener('click', () => cambiar(-1))
  siguiente.addEventListener('click', () => cambiar(1))
  const observador = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(programar)
  observador?.observe(columna)
  observador?.observe(lectura)
  window.addEventListener('resize', programar)
  document.fonts?.ready.then(programar)
  // Las rutas hash reconstruyen la vista: desconectar observadores al salir.
  window.addEventListener('hashchange', () => {
    observador?.disconnect()
    window.removeEventListener('resize', programar)
    if (fotograma !== null) cancelAnimationFrame(fotograma)
  }, { once: true })
  programar()
}
