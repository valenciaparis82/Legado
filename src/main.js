import './style.css'
import ilustracion from '../images/Mapa náutico y galeón al atardecer.png'
import { crearSala01, iniciarSala01 } from './prologo/escena-01.js'
import { crearAlbum, iniciarAlbum } from './album/album.js'
import { crearEstuche, iniciarEstuche } from './estuche/estuche.js'
import { concluirYGuardar } from './prologo/recompensa.js'
import { crearExplorador } from './salas/explorador.js'

const portada = `
  <header class="cabecera">
    <div class="identidad">
      <span class="marca">LEGADO</span>
      <span class="ornamento" aria-hidden="true">⚜</span>
    </div>
    <nav aria-label="Navegación principal">
      <ul class="navegacion">
        <li><span aria-current="page">Inicio</span></li>
        <li><a href="#/salas">Explorar</a></li>
        <li><a href="#/album">Mi álbum</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="panel" aria-labelledby="titulo-portada">
      <!-- La imagen es un recurso independiente: el oscurecimiento lo aporta CSS, no una captura de la interfaz. -->
      <img class="ilustracion" src="${ilustracion}" alt="" />
      <div class="presentacion">
        <p class="intro">Un viaje a través del tiempo</p>
        <h1 id="titulo-portada" tabindex="-1">La historia merece ser recordada</h1>
        <p class="descripcion">Descubre la historia, conoce a sus protagonistas y comienza tu colección.</p>
        <div class="accion-futura">
          <a class="accion" href="#/prologo/sala-01">Comenzar mi viaje <span class="flecha" aria-hidden="true">→</span></a>
        </div>
      </div>
      <div class="icono-decorativo" aria-hidden="true">i</div>
    </section>
  </main>
  <footer class="portada-footer">
    <span class="portada-footer-ornamento" aria-hidden="true">⚜</span>
    <p class="portada-footer-marca">LEGADO</p>
    <p class="portada-footer-lema">El pasado nos explica. Su legado nos pertenece</p>
    <p class="portada-footer-descripcion">Un museo digital interactivo dedicado a descubrir los personajes, acontecimientos y aportaciones que marcaron nuestra historia</p>
    <ul class="portada-footer-conceptos" aria-label="Conceptos de LEGADO">
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M6 3h12M6 21h12M7 3c0 5 2 6 5 9-3 3-5 4-5 9m10-18c0 5-2 6-5 9 3 3 5 4 5 9"/>
        </svg>
        Historia
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M12 5c-2.5-2-6-2-9-1v14c3-1 6.5-1 9 1 2.5-2 6-2 9-1V4c-3-1-6.5-1-9 1Zm0 0v14"/>
        </svg>
        Conocimiento
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <rect x="5" y="3" width="12" height="16" rx="1"/>
          <path d="M8 7h6m-6 3h6m4-3h2v14H8"/>
        </svg>
        Colección
      </li>
    </ul>
    <div class="portada-footer-base">
      <span>© 2026 LEGADO · Proyecto académico</span>
      <span>Diseño y Tecnologías Creativas</span>
    </div>
  </footer>
`

const app = document.querySelector('#app')
let ceremoniaEnCurso = false
let limpiarEstuche = () => {}
let limpiarSala = () => {}

function concluirPrologo() {
  const error = app.querySelector('.sala-concluir-error')
  try {
    const primeraVez = concluirYGuardar('isabel-i')
    if (!primeraVez) {
      app.querySelector('.sala-album-fin').hidden = false
      app.querySelector('.sala-aviso-texto').textContent = 'Prólogo concluido. Isabel I ya está en tu colección.'
      return true
    }
    // Guardado confirmado ANTES de navegar: cerrar durante la ceremonia no pierde la carta.
    ceremoniaEnCurso = true
    window.location.hash = '#/recompensa/isabel-i'
    return true
  } catch {
    error.hidden = false
    return false
  }
}

function mostrarVista() {
  const esSala = window.location.hash === '#/prologo/sala-01'
  const rutaSalas = window.location.hash === '#/salas'
  const rutaAlbum = window.location.hash.match(/^#\/album(?:\?(.*))?$/)
  const rutaRecompensa = window.location.hash === '#/recompensa/isabel-i'
  if (rutaRecompensa && !ceremoniaEnCurso) {
    window.location.replace('/#/album?carta=isabel-i')
    return
  }
  const idAlbum = rutaAlbum ? new URLSearchParams(rutaAlbum[1] || '').get('carta') : null
  // El DOM antiguo puede seguir reproduciendo audio aunque deje de verse.
  app.querySelector('.sala-medio')?.pause()
  limpiarSala()
  limpiarSala = () => {}
  limpiarEstuche()
  limpiarEstuche = () => {}
  if (!rutaRecompensa) ceremoniaEnCurso = false
  document.title = esSala ? 'Sala 01 · Dos coronas, un destino — LEGADO'
    : rutaSalas ? 'Las salas de la historia — LEGADO'
    : rutaAlbum ? 'Mi álbum — LEGADO'
      : rutaRecompensa ? 'Primer legado · Isabel I — LEGADO' : 'LEGADO'
  document.body.classList.toggle('en-prologo', esSala)
  document.body.classList.toggle('en-album', Boolean(rutaAlbum))
  app.innerHTML = esSala ? crearSala01() : rutaSalas ? crearExplorador() : rutaAlbum ? crearAlbum(idAlbum)
    : rutaRecompensa ? `<div class="recompensa-publica"><main class="prueba">
      <header class="prueba-cabecera">
        <p class="prueba-marca">LEGADO</p>
        <h1 tabindex="-1">HAS DESCUBIERTO TU PRIMER LEGADO</h1>
        <p>Isabel I de Castilla</p>
      </header>
      ${crearEstuche('isabel-i')}
    </main></div>` : portada
  if (esSala) limpiarSala = iniciarSala01(app, concluirPrologo)
  if (rutaAlbum) iniciarAlbum(app)
  if (rutaRecompensa) limpiarEstuche = iniciarEstuche(app, {
    id: 'isabel-i', alAlbum: (id) => {
      ceremoniaEnCurso = false
      window.location.hash = `#/album?carta=${encodeURIComponent(id)}`
    },
  })
  // Al navegar entre vistas, el encabezado vuelve a estar al inicio de lectura.
  window.scrollTo(0, 0)
  app.querySelector('h1').focus({ preventScroll: true })
}

window.addEventListener('hashchange', mostrarVista)
mostrarVista()
