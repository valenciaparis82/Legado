import './style.css'
import ilustracion from '../images/portada/portada-legado.webp'
import { crearSala01, iniciarSala01 } from './prologo/escena-01.js'
import { crearSala02, iniciarSala02 } from './prologo/escena-02.js'
import { crearSala03, iniciarSala03 } from './sala-03/sala-03.js'
import { crearAlbum, iniciarAlbum } from './album/album.js'
import { crearEstuche, iniciarEstuche } from './estuche/estuche.js'
import { concluirYGuardar } from './prologo/recompensa.js'
import { obtenerDesbloqueadas } from './coleccion/coleccion.js'
import { crearExplorador } from './salas/explorador.js'
import { crearColecciones } from './colecciones/colecciones.js'
import { buscarColeccion } from './colecciones/catalogo.js'
import { crearNavegacion } from './navegacion.js'

const portada = `
  <header class="cabecera">
    <div class="identidad">
      <span class="marca">LEGADO</span>
      <span class="ornamento" aria-hidden="true">⚜</span>
    </div>
    ${crearNavegacion('inicio')}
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
let limpiarAlbum = () => {}

function concluirPrologo() {
  const error = app.querySelector('.sala-concluir-error')
  try {
    const primeraVez = concluirYGuardar('isabel-i')
    if (!primeraVez) {
      app.querySelector('.sala-album-fin').hidden = false
      app.querySelector('.sala-continuar-fin').hidden = false
      app.querySelector('.sala-aviso-texto').textContent = 'Prólogo concluido. Isabel I ya está en tu colección.'
      return true
    }
    // Guardado confirmado ANTES de navegar: cerrar durante la ceremonia no pierde la carta.
    ceremoniaEnCurso = 'isabel-i'
    window.location.hash = '#/recompensa/isabel-i'
    return true
  } catch {
    error.hidden = false
    return false
  }
}

function reclamarBoabdil() {
  // El controlador del consejo valida escucha y tres aciertos antes de llamar.
  // El guardado precede a la ruta: una recarga no pierde el legado obtenido.
  const primeraVez = concluirYGuardar('boabdil')
  if (!primeraVez) return false
  ceremoniaEnCurso = 'boabdil'
  window.location.hash = '#/recompensa/boabdil'
  return true
}

function llegadaGuanahaniGuardada() {
  try {
    const datos = JSON.parse(window.sessionStorage.getItem('legado:sala-03:canarias'))
    return datos?.partida === true && datos?.decisionAtlantico === true
      && datos?.guanahani === 'llegada' && datos?.progresoGuanahani === 1
  } catch { return false }
}

function abrirRecompensaColon() {
  ceremoniaEnCurso = 'colon'
  window.location.hash = '#/recompensa/colon'
}

function mostrarVista() {
  const esSala = window.location.hash === '#/prologo/sala-01'
  const esSala02 = window.location.hash === '#/prologo/sala-02'
  const esSala03 = window.location.hash === '#/prologo/sala-03'
  // Las rutas antiguas abren el mismo explorador, sin pantalla intermedia.
  const rutaSalas = window.location.hash === '#/salas'
    || window.location.hash === '#/recorridos'
    || window.location.hash === '#/recorridos/monarquia-hispanica'
  const rutaColecciones = window.location.hash === '#/colecciones'
  const idColeccion = window.location.hash.match(/^#\/colecciones\/([a-z0-9-]+)$/)?.[1]
  const coleccion = buscarColeccion(idColeccion)
  if (idColeccion && !coleccion) {
    window.location.hash = '#/colecciones'
    return
  }
  const rutaAlbum = window.location.hash.match(/^#\/album(?:\?(.*))?$/)
  const idRecompensa = ['isabel-i', 'boabdil', 'colon']
    .find((id) => window.location.hash === `#/recompensa/${id}`)
  const rutaRecompensa = Boolean(idRecompensa)
  if (idRecompensa === 'colon' && ceremoniaEnCurso !== 'colon') {
    let obtenida = false
    try { obtenida = obtenerDesbloqueadas().includes('colon') } catch { /* La llegada sigue disponible. */ }
    if (!obtenida && !llegadaGuanahaniGuardada()) {
      window.location.hash = '#/prologo/sala-03'
      return
    }
    ceremoniaEnCurso = 'colon'
  }
  if (rutaRecompensa && ceremoniaEnCurso !== idRecompensa) {
    let destino = '#/album'
    if (idRecompensa === 'isabel-i') destino = '#/album?carta=isabel-i'
    else {
      try {
        if (obtenerDesbloqueadas().includes('boabdil')) destino = '#/album?carta=boabdil'
      } catch { /* El álbum mostrará el error de almacenamiento existente. */ }
    }
    window.location.replace(`/${destino}`)
    return
  }
  const parametrosAlbum = new URLSearchParams(rutaAlbum?.[1] || '')
  const idAlbum = rutaAlbum ? parametrosAlbum.get('carta') : null
  const desdeAlbum = rutaAlbum ? parametrosAlbum.get('desde') : null
  // El DOM antiguo puede seguir reproduciendo audio aunque deje de verse.
  app.querySelector('.sala-medio')?.pause()
  limpiarSala()
  limpiarSala = () => {}
  limpiarEstuche()
  limpiarEstuche = () => {}
  limpiarAlbum()
  limpiarAlbum = () => {}
  if (!rutaRecompensa) ceremoniaEnCurso = false
  document.title = esSala ? 'Sala 01 · Dos coronas, un destino — LEGADO'
    : esSala02 ? 'Sala 02 · La conquista de Granada — LEGADO'
    : esSala03 ? 'Sala 03 · Rumbo a lo desconocido — LEGADO'
    : rutaSalas ? 'Las salas de la historia — LEGADO'
    : rutaColecciones ? 'Colecciones temáticas — LEGADO'
    : coleccion ? `${coleccion.titulo} · Álbum — LEGADO`
    : rutaAlbum ? 'Mi álbum — LEGADO'
    : rutaRecompensa ? `${idRecompensa === 'isabel-i' ? 'Primer legado · Isabel I' : idRecompensa === 'colon' ? 'Legado épico · Cristóbal Colón' : 'Legado épico · Boabdil'} — LEGADO` : 'LEGADO'
  document.body.classList.toggle('en-prologo', esSala)
  document.body.classList.toggle('en-sala-02', esSala02)
  document.body.classList.toggle('en-sala-03', esSala03)
  document.body.classList.toggle('en-album', Boolean(rutaAlbum || coleccion))
  app.innerHTML = esSala ? crearSala01() : esSala02 ? crearSala02() : esSala03 ? crearSala03() : rutaSalas ? crearExplorador() : rutaColecciones ? crearColecciones() : coleccion ? crearAlbum('', coleccion.id) : rutaAlbum ? crearAlbum(idAlbum, desdeAlbum)
    : rutaRecompensa ? `<div class="recompensa-publica"><main class="prueba">
      <header class="prueba-cabecera">
        <p class="prueba-marca">LEGADO</p>
        <h1 tabindex="-1">${idRecompensa === 'isabel-i' ? 'HAS DESCUBIERTO TU PRIMER LEGADO' : idRecompensa === 'colon' ? 'UN LEGADO TE ESPERA' : 'HAS DESCUBIERTO UN NUEVO LEGADO'}</h1>
        <p>${idRecompensa === 'isabel-i' ? 'Isabel I de Castilla' : idRecompensa === 'colon' ? 'Cristóbal Colón · Carta ilustrada con IA, recreación artística' : 'Boabdil · Muhammad XII'}</p>
      </header>
      ${crearEstuche(idRecompensa)}
    </main></div>` : portada
  if (esSala) limpiarSala = iniciarSala01(app, concluirPrologo)
  // Sala 02 devuelve el controlador del reproductor, no una función de limpieza.
  // El audio se pausa arriba y sus escuchas quedan en el DOM que se desmonta.
  if (esSala02) iniciarSala02(app, reclamarBoabdil)
  if (esSala03) limpiarSala = iniciarSala03(app, abrirRecompensaColon)
  if (rutaAlbum || coleccion) limpiarAlbum = iniciarAlbum(app)
  if (rutaRecompensa) limpiarEstuche = iniciarEstuche(app, {
    id: idRecompensa, guardarAlDescubrir: idRecompensa === 'colon', alAlbum: (id) => {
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
