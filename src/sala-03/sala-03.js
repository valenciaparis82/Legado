import './sala-03.css'
import mapa from '../../images/sala-03/mapa/carta-nautica-atlantico-1492.webp'
import { ANCHO_MAPA, ALTO_MAPA, ZOOM_MAXIMO, vistaInicial, escalaMinima, limitarVista, desplazar, acercar } from './navegacion-mapa.js'
import { etapas, estadoInicialEtapas } from './etapas.js'
import { posicionesMarcadores, posicionEnMapa } from './posiciones-marcadores.js'
import videoPartida from '../../images/sala-03/videos/salida-palos-1492.mp4?url'
import audioPartida from '../../images/sala-03/audios/locucion-salida-palos-1492.mp3?url'
import videoCanarias from '../../images/sala-03/videos/LEGADO_Canarias_1492.mp4?url'
import videoAtlantico from '../../images/sala-03/videos/LEGADO_Atlantico_1492.mp4?url'
import videoGuanahani from '../../images/sala-03/videos/LEGADO_guanahani_1492.mp4?url'
import { crearReproduccionPartida } from './reproduccion-partida.js'
import { crearReproduccionCanarias } from './reproduccion-canarias.js'
import { flota } from './flota.js'
import { crearRutaCanarias, crearAnimacionCanarias } from './navegacion-canarias.js'
import { crearRutaAtlantico, DURACION_ATLANTICO } from './navegacion-atlantico.js'
import { crearRutaGuanahani, DURACION_GUANAHANI } from './navegacion-guanahani.js'
import { obtenerDesbloqueadas } from '../coleccion/coleccion.js'

const centroFlota = {
  x: flota.reduce((total, barco) => total + barco.posicion.x, 0) / flota.length,
  y: flota.reduce((total, barco) => total + barco.posicion.y, 0) / flota.length,
}
const rutaCanarias = crearRutaCanarias(centroFlota)
const rutaAtlantico = crearRutaAtlantico(rutaCanarias.fin)
const rutaGuanahani = crearRutaGuanahani(rutaAtlantico.fin)
const CLAVE_SESION = 'legado:sala-03:canarias'

function crearMarcadores(estado) {
  return etapas.filter(({ id }) => estado[id] !== 'oculta').map(({ id, nombre }) => {
    const { x, y } = posicionEnMapa(posicionesMarcadores[id], ANCHO_MAPA, ALTO_MAPA)
    return `<button type="button" class="sala-03-marcador" style="left: ${x}px; top: ${y}px" data-etapa="${id}" aria-label="Abrir ficha de ${nombre}" aria-controls="sala-03-ficha" aria-expanded="false"><span aria-hidden="true">✦</span></button>`
  }).join('')
}

function crearBarcos() {
  return flota.map(({ id, nombre, imagen, posicion, ancho, orientacion }) => {
    const { x, y } = posicionEnMapa(posicion, ANCHO_MAPA, ALTO_MAPA)
    return `<img class="sala-03-barco" data-barco="${id}" src="${imagen}" alt="${nombre}, ilustración de la embarcación" style="left: ${x}px; top: ${y}px; --ancho-barco: ${ancho}px; --orientacion: ${orientacion}deg" draggable="false">`
  }).join('')
}

function crearFicha(etapa) {
  return `
    <aside class="sala-03-ficha" id="sala-03-ficha" aria-labelledby="sala-03-ficha-titulo" hidden>
      <div class="sala-03-ficha-cabecera">
        <p>ETAPA <span class="sala-03-ficha-numero">01</span> · <span class="sala-03-ficha-estado">Disponible</span></p>
        <button type="button" class="sala-03-ficha-cerrar" aria-label="Cerrar ficha de ${etapa.nombre}">×</button>
      </div>
      <h2 id="sala-03-ficha-titulo" tabindex="-1">${etapa.nombre}</h2>
      <h2 class="sala-03-aprendizaje-titulo" id="sala-03-aprendizaje-titulo" tabindex="-1" hidden>Pon a prueba lo aprendido</h2>
      <p class="sala-03-ficha-fecha">${etapa.fecha}</p>
      <p class="sala-03-ficha-relato">${etapa.relato}</p>
      <button type="button" class="sala-03-expedicion" aria-controls="sala-03-embarcaciones" aria-expanded="false">Conocer la expedición</button>
      <div id="sala-03-embarcaciones" hidden>
        <p>Las tres embarcaciones de este viaje fueron:</p>
        <ul>${etapa.embarcaciones.map((nombre) => `<li>${nombre}</li>`).join('')}</ul>
      </div>
      <button type="button" class="sala-03-zarpar">Zarpar</button>
      <button type="button" class="sala-03-repetir" hidden>Volver a ver la partida</button>
      <button type="button" class="sala-03-rumbo" hidden>Poner rumbo a Canarias</button>
      <button type="button" class="sala-03-adentrarse" hidden>Adentrarse en el Atlántico</button>
      <button type="button" class="sala-03-rumbo-guanahani" hidden>Poner rumbo a Guanahaní</button>
      <div class="sala-03-canarias-contenido" hidden>
        <p>Durante la escala se reparó la Pinta, cuyo timón había dado problemas. Según el relato de Hernando Colón, también se cambió el aparejo de vela latina de la Niña por vela redonda. La expedición se aprovisionó antes de partir de La Gomera el 6 de septiembre de 1492.</p>
        <p class="sala-03-canarias-fuente">Síntesis histórica; el vídeo y las embarcaciones son recreaciones artísticas, no documentación visual exacta.</p>
        <button type="button" class="sala-03-canarias-repetir">Volver a ver la llegada a Canarias</button>
        <fieldset class="sala-03-pregunta">
          <legend>¿Por qué fue importante la escala en Canarias?</legend>
          <button type="button" data-respuesta="a">A. Porque allí terminó la expedición.</button>
          <button type="button" data-respuesta="b">B. Porque permitió reparar y preparar las naves antes de cruzar el Atlántico.</button>
          <button type="button" data-respuesta="c">C. Porque allí encontraron el continente americano.</button>
        </fieldset>
        <p class="sala-03-respuesta-estado" role="status" aria-live="polite"></p>
        <button type="button" class="sala-03-continuar" hidden>Continuar travesía</button>
      </div>
      <div class="sala-03-atlantico-contenido" hidden>
        <p>Tras abandonar La Gomera el 6 de septiembre de 1492, la expedición se adentró en el océano Atlántico.</p>
        <p>Durante semanas, las tres embarcaciones avanzaron hacia occidente aprovechando los vientos alisios del nordeste.</p>
        <p>Para seguir el rumbo, se estimaban las distancias recorridas. La incertidumbre aumentó al pasar los días sin encontrar tierra.</p>
        <p>El 12 de octubre de 1492, la expedición llegó a una isla habitada de las Bahamas llamada Guanahaní por sus habitantes. Su identificación con una isla actual sigue debatida.</p>
        <p class="sala-03-canarias-fuente">Síntesis histórica; el vídeo es una recreación artística asistida por IA, no documentación exacta del viaje.</p>
        <button type="button" class="sala-03-atlantico-repetir">Volver a ver la travesía del Atlántico</button>
        <fieldset class="sala-03-pregunta sala-03-decision">
          <legend>Decisión del navegante</legend>
          <p>Lleváis días navegando hacia occidente. El viento sopla de forma persistente y las velas mantienen su impulso. Como responsable del rumbo, debes decidir cómo aprovechar estas condiciones.</p>
          <p>¿Qué decisión favorece la navegación hacia el oeste?</p>
          <button type="button" data-decision="a">A. Aprovechar los vientos alisios que soplan predominantemente desde el este hacia el oeste.</button>
          <button type="button" data-decision="b">B. Navegar directamente contra los vientos predominantes.</button>
          <button type="button" data-decision="c">C. Abandonar el rumbo y esperar a que desaparezca el viento.</button>
        </fieldset>
        <p class="sala-03-decision-estado" role="status" aria-live="polite"></p>
        <button type="button" class="sala-03-continuar-guanahani" hidden>Continuar hacia Guanahaní</button>
        <p class="sala-03-canarias-fuente">Esta decisión es un ejercicio educativo, no una elección documentada de un tripulante concreto.</p>
      </div>
      <div class="sala-03-guanahani-contenido" hidden>
        <p>La expedición llegó el 12 de octubre de 1492 a Guanahaní, una isla habitada en el ámbito de las Bahamas. Su identificación con una isla actual sigue debatida.</p>
        <p class="sala-03-canarias-fuente">El audiovisual y la carta son recreaciones artísticas realizadas con IA, no documentación visual de 1492.</p>
        <button type="button" class="sala-03-guanahani-repetir">Volver a ver la llegada a Guanahaní</button>
        <button type="button" class="sala-03-guanahani-recompensa" hidden>Abrir estuche</button>
        <a class="sala-03-guanahani-album" href="#/album?carta=colon" hidden>Ver la carta en mi álbum</a>
        <p class="sala-03-guanahani-estado" role="status" aria-live="polite"></p>
        <a href="#/colecciones">Ir a Colecciones</a> · <a href="#/salas">Volver a las salas</a>
      </div>
    </aside>
  `
}

export function crearSala03() {
  const estado = estadoInicialEtapas()
  return `
    <div class="sala-03">
      <header class="sala-03-cabecera">
        <a class="sala-03-marca" href="#/salas">LEGADO</a>
        <span>SALA 03 · 1492</span>
        <button type="button" class="sala-03-reiniciar" aria-label="Reiniciar travesía desde Palos sin borrar las cartas"><span class="sala-03-reiniciar-texto">Reiniciar travesía</span><span class="sala-03-reiniciar-icono" aria-hidden="true">↺</span></button>
        <a class="sala-03-volver" href="#/salas">Volver al explorador de salas</a>
        <p class="sala-03-reinicio-error" role="alert" hidden>No se pudo guardar el reinicio. La travesía actual continúa sin cambios.</p>
      </header>
      <main class="sala-03-principal">
        <h1 tabindex="-1">Rumbo a lo desconocido</h1>
        <div class="sala-03-rotacion">
          <span aria-hidden="true">↻</span>
          <p>Gira tu dispositivo para comenzar la travesía</p>
        </div>
        <section class="sala-03-experiencia" aria-label="Carta náutica interactiva">
          <div class="sala-03-introduccion">
            <p>Etapa 01 — Preparativos de la expedición</p>
            <p id="sala-03-instruccion" role="status" aria-live="polite">Explora la carta náutica. Arrastra para desplazarte, utiliza los controles para acercarte y selecciona el punto de Palos para conocer el inicio del viaje.</p>
          </div>
          <div class="sala-03-marco">
            <div class="sala-03-visor" tabindex="0" role="group" aria-label="Carta náutica interactiva: arrastra o usa las flechas del teclado para recorrerla" aria-describedby="sala-03-instruccion">
              <div class="sala-03-plano" style="width: ${ANCHO_MAPA}px; height: ${ALTO_MAPA}px">
                <img src="${mapa}" width="${ANCHO_MAPA}" height="${ALTO_MAPA}" alt="Recreación artística retrospectiva del Atlántico: América a la izquierda y la península ibérica a la derecha." draggable="false" />
                <svg class="sala-03-rastro" viewBox="0 0 ${ANCHO_MAPA} ${ALTO_MAPA}" aria-hidden="true" focusable="false">
                  <defs>
                    <mask id="sala-03-mascara-ruta" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="${ANCHO_MAPA}" height="${ALTO_MAPA}">
                      <path class="sala-03-rastro-revelar" d="${rutaCanarias.d}" pathLength="1" fill="none" stroke="white" stroke-width="16" stroke-dasharray="1 1" stroke-dashoffset="1" />
                    </mask>
                    <mask id="sala-03-mascara-atlantico" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="${ANCHO_MAPA}" height="${ALTO_MAPA}">
                      <path class="sala-03-rastro-atlantico-revelar" d="${rutaAtlantico.d}" pathLength="1" fill="none" stroke="white" stroke-width="16" stroke-dasharray="1 1" stroke-dashoffset="1" />
                    </mask>
                    <mask id="sala-03-mascara-guanahani" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="${ANCHO_MAPA}" height="${ALTO_MAPA}">
                      <path class="sala-03-rastro-guanahani-revelar" d="${rutaGuanahani.d}" pathLength="1" fill="none" stroke="white" stroke-width="16" stroke-dasharray="1 1" stroke-dashoffset="1" />
                    </mask>
                  </defs>
                  <path class="sala-03-rastro-trazo" d="${rutaCanarias.d}" mask="url(#sala-03-mascara-ruta)" />
                  <path class="sala-03-rastro-trazo" d="${rutaAtlantico.d}" mask="url(#sala-03-mascara-atlantico)" style="stroke-dashoffset: ${rutaCanarias.total % 30}" />
                  <path class="sala-03-rastro-trazo" d="${rutaGuanahani.d}" mask="url(#sala-03-mascara-guanahani)" style="stroke-dashoffset: ${(rutaCanarias.total + rutaAtlantico.total) % 30}" />
                </svg>
                <div class="sala-03-flota" role="group" aria-label="Flota de la expedición, recreación artística" aria-hidden="true"></div>
                <div class="sala-03-capa">${crearMarcadores(estado)}</div>
              </div>
            </div>
            ${crearFicha(etapas[0])}
            <aside class="sala-03-informacion" id="sala-03-informacion" aria-label="Información sobre la carta" hidden>
              <button type="button" class="sala-03-informacion-cerrar" aria-label="Cerrar información">×</button>
              <p>Arrastra la carta para explorarla, usa dos dedos o los controles para acercarte y selecciona los marcadores para conocer cada etapa.</p>
              <p>Recreación retrospectiva: la representación de América no refleja los conocimientos de Colón en 1492.</p>
            </aside>
          </div>
          <div class="sala-03-pie">
            <p>Recreación retrospectiva: la representación de América no refleja los conocimientos de Colón en 1492.</p>
            <div class="sala-03-controles" aria-label="Controles del mapa">
              <button type="button" class="sala-03-alejar" aria-label="Alejar el mapa">−</button>
              <button type="button" class="sala-03-acercar" aria-label="Acercar el mapa">+</button>
              <button type="button" class="sala-03-restablecer">Restablecer vista</button>
              <button type="button" class="sala-03-pantalla-completa" aria-label="Entrar en pantalla completa" aria-pressed="false" title="Pantalla completa"><span aria-hidden="true">⛶</span></button>
              <button type="button" class="sala-03-informacion-boton" aria-controls="sala-03-informacion" aria-expanded="false" aria-label="Información de la carta" title="Información"><span aria-hidden="true">i</span></button>
            </div>
          </div>
          <p class="sala-03-pantalla-estado" role="status" hidden></p>
        </section>
      </main>
    </div>
    <div class="sala-03-cine" role="dialog" aria-modal="true" aria-label="Partida de Palos de la Frontera" hidden>
      <video playsinline muted preload="none" aria-label="Recreación cinematográfica de la partida de Palos"></video>
      <audio preload="none"></audio>
      <div class="sala-03-cine-acciones">
        <p class="sala-03-cine-aviso" role="alert" hidden>No se pudo reproducir la secuencia. Puedes reintentar o continuar al mapa.</p>
        <button type="button" class="sala-03-cine-reintentar" hidden>Reintentar</button>
        <button type="button" class="sala-03-cine-saltar">Saltar introducción</button>
      </div>
    </div>
    <div class="sala-03-cine sala-03-cine-canarias" role="dialog" aria-modal="true" aria-label="Llegada a Canarias, recreación artística asistida por IA" hidden inert>
      <video playsinline preload="none" aria-label="Recreación artística audiovisual de la escala en Canarias"></video>
      <div class="sala-03-cine-acciones">
        <p class="sala-03-canarias-aviso" role="alert" hidden>No se pudo reproducir el vídeo. Puedes volver a intentarlo o continuar a la ficha histórica.</p>
        <button type="button" class="sala-03-canarias-reproducir" hidden>Reproducir llegada a Canarias</button>
        <button type="button" class="sala-03-canarias-saltar">Saltar vídeo y ver la ficha</button>
      </div>
    </div>
    <div class="sala-03-cine sala-03-cine-atlantico" role="dialog" aria-modal="true" aria-label="Travesía del Atlántico, recreación artística asistida por IA" hidden inert>
      <video playsinline preload="none" aria-label="Recreación artística audiovisual de la travesía del Atlántico"></video>
      <div class="sala-03-cine-acciones">
        <p class="sala-03-atlantico-aviso" role="alert" hidden>No se pudo reproducir el vídeo. Puedes volver a intentarlo o continuar a la ficha histórica.</p>
        <button type="button" class="sala-03-atlantico-reproducir" hidden>Reproducir travesía del Atlántico</button>
        <button type="button" class="sala-03-atlantico-saltar">Saltar vídeo y ver la ficha</button>
      </div>
    </div>
    <div class="sala-03-cine sala-03-cine-guanahani" role="dialog" aria-modal="true" aria-label="Llegada a Guanahaní, recreación artística realizada con IA" hidden inert>
      <video playsinline preload="none" aria-label="Recreación artística audiovisual de la llegada a Guanahaní"></video>
      <div class="sala-03-cine-acciones">
        <p class="sala-03-guanahani-aviso" role="alert" hidden>No se pudo reproducir el vídeo. Puedes reintentarlo o saltarlo para continuar.</p>
        <button type="button" class="sala-03-guanahani-reproducir" hidden>Ver la llegada a Guanahaní</button>
        <button type="button" class="sala-03-guanahani-saltar">Saltar vídeo</button>
      </div>
    </div>
  `
}

export function iniciarSala03(contenedor, alAbrirEstuche = () => {},
  alReiniciar = () => window.location.reload()) {
  const visor = contenedor.querySelector('.sala-03-visor')
  const plano = contenedor.querySelector('.sala-03-plano')
  const capaMarcadores = contenedor.querySelector('.sala-03-capa')
  const capaFlota = contenedor.querySelector('.sala-03-flota')
  const botonAcercar = contenedor.querySelector('.sala-03-acercar')
  const botonAlejar = contenedor.querySelector('.sala-03-alejar')
  const botonRestablecer = contenedor.querySelector('.sala-03-restablecer')
  const botonPantalla = contenedor.querySelector('.sala-03-pantalla-completa')
  const botonInformacion = contenedor.querySelector('.sala-03-informacion-boton')
  const informacion = contenedor.querySelector('.sala-03-informacion')
  const cerrarInformacion = contenedor.querySelector('.sala-03-informacion-cerrar')
  const estadoPantalla = contenedor.querySelector('.sala-03-pantalla-estado')
  // #app contiene la sala Y los cuadros audiovisuales, que son sus hermanos.
  const superficieCompleta = contenedor
  const documento = globalThis.document
  const botonReiniciar = contenedor.querySelector('.sala-03-reiniciar')
  const errorReinicio = contenedor.querySelector('.sala-03-reinicio-error')
  const marcador = contenedor.querySelector('.sala-03-marcador')
  const ficha = contenedor.querySelector('.sala-03-ficha')
  const marco = contenedor.querySelector('.sala-03-marco')
  const controlesMapa = contenedor.querySelector('.sala-03-controles')
  const tituloAprendizaje = contenedor.querySelector('.sala-03-aprendizaje-titulo')
  const cerrarFicha = contenedor.querySelector('.sala-03-ficha-cerrar')
  const estadoFicha = contenedor.querySelector('.sala-03-ficha-estado')
  const numeroFicha = contenedor.querySelector('.sala-03-ficha-numero')
  const expedicion = contenedor.querySelector('.sala-03-expedicion')
  const embarcaciones = contenedor.querySelector('#sala-03-embarcaciones')
  const tituloFicha = contenedor.querySelector('#sala-03-ficha-titulo')
  const fechaFicha = contenedor.querySelector('.sala-03-ficha-fecha')
  const relatoFicha = contenedor.querySelector('.sala-03-ficha-relato')
  const zarpar = contenedor.querySelector('.sala-03-zarpar')
  const repetir = contenedor.querySelector('.sala-03-repetir')
  const rumbo = contenedor.querySelector('.sala-03-rumbo')
  const adentrarse = contenedor.querySelector('.sala-03-adentrarse')
  const rumboGuanahani = contenedor.querySelector('.sala-03-rumbo-guanahani')
  const instruccion = contenedor.querySelector('#sala-03-instruccion')
  const revelarRastro = contenedor.querySelector('.sala-03-rastro-revelar')
  const revelarAtlantico = contenedor.querySelector('.sala-03-rastro-atlantico-revelar')
  const revelarGuanahani = contenedor.querySelector('.sala-03-rastro-guanahani-revelar')
  const cine = contenedor.querySelector('.sala-03-cine')
  const cineCanarias = contenedor.querySelector('.sala-03-cine-canarias')
  const cineAtlantico = contenedor.querySelector('.sala-03-cine-atlantico')
  const cineGuanahani = contenedor.querySelector('.sala-03-cine-guanahani')
  const contenidoGuanahani = contenedor.querySelector('.sala-03-guanahani-contenido')
  const repetirGuanahani = contenedor.querySelector('.sala-03-guanahani-repetir')
  const recompensaGuanahani = contenedor.querySelector('.sala-03-guanahani-recompensa')
  const albumGuanahani = contenedor.querySelector('.sala-03-guanahani-album')
  const estadoGuanahani = contenedor.querySelector('.sala-03-guanahani-estado')
  const contenidoCanarias = contenedor.querySelector('.sala-03-canarias-contenido')
  const repetirCanarias = contenedor.querySelector('.sala-03-canarias-repetir')
  const pregunta = contenedor.querySelector('.sala-03-pregunta')
  const respuestaEstado = contenedor.querySelector('.sala-03-respuesta-estado')
  const continuar = contenedor.querySelector('.sala-03-continuar')
  const contenidoAtlantico = contenedor.querySelector('.sala-03-atlantico-contenido')
  const repetirAtlantico = contenedor.querySelector('.sala-03-atlantico-repetir')
  const decision = contenedor.querySelector('.sala-03-decision')
  const decisionEstado = contenedor.querySelector('.sala-03-decision-estado')
  const continuarGuanahani = contenedor.querySelector('.sala-03-continuar-guanahani')
  const saltar = contenedor.querySelector('.sala-03-cine-saltar')
  const reintentar = contenedor.querySelector('.sala-03-cine-reintentar')
  const estadoEtapas = estadoInicialEtapas()
  let guardado = null
  let reinicioVoluntario = false
  try {
    const datos = JSON.parse(globalThis.sessionStorage?.getItem(CLAVE_SESION) ?? 'null')
    reinicioVoluntario = datos?.reinicioVoluntario === true
    if (datos?.partida === true && ['pendiente', 'navegando', 'llegada'].includes(datos.navegacion)
      && Number.isFinite(datos.progreso) && datos.progreso >= 0 && datos.progreso <= 1) guardado = datos
  } catch { /* La sala debe seguir funcionando si el almacenamiento está bloqueado. */ }
  // La carta persistida es la fuente de verdad entre pestañas y sesiones:
  // quien ya la obtuvo puede revisar Guanahaní sin repetir tres travesías.
  try {
    if (!reinicioVoluntario && obtenerDesbloqueadas().includes('colon') && guardado?.guanahani !== 'llegada') {
      guardado = {
        partida: true, navegacion: 'llegada', progreso: 1, videoVisto: true, aprendizaje: true,
        atlantico: 'llegada', progresoAtlantico: 1, videoAtlanticoVisto: true, decisionAtlantico: true,
        guanahani: 'llegada', progresoGuanahani: 1, videoGuanahaniVisto: true,
      }
    }
  } catch { /* No se infiere un desbloqueo si el almacenamiento no responde. */ }
  let marcadorCanarias = null
  let marcadorAtlantico = null
  let marcadorGuanahani = null
  let videoVisto = guardado?.navegacion === 'llegada' && guardado.videoVisto === true
  let aprendizaje = guardado?.navegacion === 'llegada' && guardado.aprendizaje === true
  const tramoGuardado = aprendizaje && ['pendiente', 'navegando', 'llegada'].includes(guardado?.atlantico)
    && Number.isFinite(guardado?.progresoAtlantico) && guardado.progresoAtlantico >= 0
    && guardado.progresoAtlantico <= 1 ? guardado.atlantico : 'pendiente'
  let videoAtlanticoVisto = tramoGuardado === 'llegada' && guardado?.videoAtlanticoVisto === true
  let decisionAtlantico = tramoGuardado === 'llegada' && guardado?.decisionAtlantico === true
  const tramoGuanahaniGuardado = decisionAtlantico
    && ['pendiente', 'navegando', 'llegada'].includes(guardado?.guanahani)
    && Number.isFinite(guardado?.progresoGuanahani)
    && guardado.progresoGuanahani >= 0 && guardado.progresoGuanahani <= 1
    ? guardado.guanahani : 'pendiente'
  let videoGuanahaniVisto = tramoGuanahaniGuardado === 'llegada' && guardado?.videoGuanahaniVisto === true
  let restaurando = true
  let marcadorActivo = marcador
  let preguntaModal = null
  let partida = 'antes'
  let reinicioEnCurso = false
  const punteros = new Map()
  let vista = null
  let ultimoTamano = null
  let centroAnterior = null
  let distanciaAnterior = null
  const tamano = () => ({ ancho: visor.clientWidth, alto: visor.clientHeight })

  function dibujar() {
    if (!vista) return
    plano.style.transform = `translate(${vista.x}px, ${vista.y}px) scale(${vista.escala})`
    // El ancla viaja con el plano; la escala inversa conserva 44 px de área táctil.
    marcador.style.setProperty('--escala-inversa', 1 / vista.escala)
    marcadorCanarias?.style.setProperty('--escala-inversa', 1 / vista.escala)
    marcadorAtlantico?.style.setProperty('--escala-inversa', 1 / vista.escala)
    marcadorGuanahani?.style.setProperty('--escala-inversa', 1 / vista.escala)
    for (const barco of capaFlota.querySelectorAll('.sala-03-barco')) {
      barco.style.setProperty('--escala-inversa', 1 / vista.escala)
    }
    const { ancho, alto } = tamano()
    botonAlejar.disabled = vista.escala <= escalaMinima(ancho, alto) + 0.00001
    botonAcercar.disabled = vista.escala >= escalaMinima(ancho, alto) * ZOOM_MAXIMO - 0.00001
  }

  function restablecer() {
    const { ancho, alto } = tamano()
    if (!ancho || !alto) return
    vista = vistaInicial(ancho, alto)
    ultimoTamano = { ancho, alto }
    dibujar()
  }

  function zoom(factor, x, y) {
    if (!vista) return
    const { ancho, alto } = tamano()
    vista = acercar(vista, factor, x, y, ancho, alto)
    dibujar()
  }

  function mostrarMarcadorSiHaceFalta(id) {
    if (!vista || !posicionesMarcadores[id]) return
    const { ancho, alto } = tamano()
    if (!ancho || !alto) return
    const { x: mapaX, y: mapaY } = posicionesMarcadores[id]
    const x = mapaX * ANCHO_MAPA * vista.escala + vista.x
    const y = mapaY * ALTO_MAPA * vista.escala + vista.y
    // Los 26 px dejan visible el marcador completo (44 px) y su borde.
    if (x >= 26 && x <= ancho - 26 && y >= 26 && y <= alto - 26) return
    vista = limitarVista({
      escala: vista.escala,
      x: ancho / 2 - mapaX * ANCHO_MAPA * vista.escala,
      y: alto / 2 - mapaY * ALTO_MAPA * vista.escala,
    }, ancho, alto)
    dibujar()
  }

  function coordenadas(evento) {
    const caja = visor.getBoundingClientRect()
    return { x: evento.clientX - caja.left, y: evento.clientY - caja.top }
  }

  function gesto() {
    const puntos = [...punteros.values()]
    centroAnterior = puntos.length ? {
      x: puntos.reduce((total, punto) => total + punto.x, 0) / puntos.length,
      y: puntos.reduce((total, punto) => total + punto.y, 0) / puntos.length,
    } : null
    distanciaAnterior = puntos.length === 2
      ? Math.hypot(puntos[0].x - puntos[1].x, puntos[0].y - puntos[1].y) : null
  }

  function alPulsar(evento) {
    if (evento.pointerType === 'mouse' && evento.button !== 0) return
    evento.preventDefault()
    visor.setPointerCapture(evento.pointerId)
    punteros.set(evento.pointerId, coordenadas(evento))
    gesto()
    visor.classList.add('sala-03-arrastrando')
  }

  function alMover(evento) {
    if (!punteros.has(evento.pointerId) || !vista) return
    punteros.set(evento.pointerId, coordenadas(evento))
    const centroPrevio = centroAnterior
    const distanciaPrevia = distanciaAnterior
    gesto()
    const { ancho, alto } = tamano()
    if (centroPrevio) vista = desplazar(vista, centroAnterior.x - centroPrevio.x, centroAnterior.y - centroPrevio.y, ancho, alto)
    if (distanciaPrevia && distanciaAnterior) {
      vista = acercar(vista, distanciaAnterior / distanciaPrevia, centroAnterior.x, centroAnterior.y, ancho, alto)
    }
    dibujar()
  }

  function alSoltar(evento) {
    punteros.delete(evento.pointerId)
    gesto()
    if (!punteros.size) visor.classList.remove('sala-03-arrastrando')
  }

  function alRueda(evento) {
    evento.preventDefault()
    const { x, y } = coordenadas(evento)
    zoom(Math.exp(-evento.deltaY * 0.001), x, y)
  }

  function alTeclado(evento) {
    // Los botones del mapa y de la ficha conservan sus teclas nativas.
    if (!vista || evento.target !== visor) return
    const { ancho, alto } = tamano()
    const pasos = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }
    if (pasos[evento.key]) {
      evento.preventDefault()
      vista = desplazar(vista, ...pasos[evento.key], ancho, alto)
      dibujar()
    } else if (evento.key === '+' || evento.key === '=') {
      evento.preventDefault()
      zoom(1.25, ancho / 2, alto / 2)
    } else if (evento.key === '-') {
      evento.preventDefault()
      zoom(1 / 1.25, ancho / 2, alto / 2)
    } else if (evento.key === 'Home') {
      evento.preventDefault()
      restablecer()
    }
  }

  function alCambiarTamano() {
    const { ancho, alto } = tamano()
    if (!ancho || !alto) return
    if (!vista) return restablecer()
    const { ancho: anteriorAncho, alto: anteriorAlto } = ultimoTamano
    const centroX = (anteriorAncho / 2 - vista.x) / vista.escala
    const centroY = (anteriorAlto / 2 - vista.y) / vista.escala
    // Conservar el centro y el factor relativo de zoom al girar o redimensionar.
    const factor = Math.min(ZOOM_MAXIMO, vista.escala / escalaMinima(anteriorAncho, anteriorAlto))
    const escala = escalaMinima(ancho, alto) * factor
    vista = limitarVista({
      escala, x: ancho / 2 - centroX * escala, y: alto / 2 - centroY * escala,
    }, ancho, alto)
    ultimoTamano = { ancho, alto }
    dibujar()
  }

  const observador = new ResizeObserver(alCambiarTamano)
  observador.observe(visor)
  visor.addEventListener('pointerdown', alPulsar)
  visor.addEventListener('pointermove', alMover)
  visor.addEventListener('pointerup', alSoltar)
  visor.addEventListener('pointercancel', alSoltar)
  visor.addEventListener('lostpointercapture', alSoltar)
  visor.addEventListener('wheel', alRueda, { passive: false })
  visor.addEventListener('keydown', alTeclado)
  botonAcercar.addEventListener('click', () => {
    const { ancho, alto } = tamano()
    zoom(1.25, ancho / 2, alto / 2)
  })
  botonAlejar.addEventListener('click', () => {
    const { ancho, alto } = tamano()
    zoom(1 / 1.25, ancho / 2, alto / 2)
  })
  botonRestablecer.addEventListener('click', restablecer)
  function actualizarPantalla() {
    const activa = documento?.fullscreenElement === superficieCompleta
    botonPantalla.setAttribute('aria-pressed', String(activa))
    botonPantalla.setAttribute('aria-label', activa ? 'Salir de pantalla completa' : 'Entrar en pantalla completa')
    botonPantalla.title = activa ? 'Salir de pantalla completa' : 'Pantalla completa'
    // ResizeObserver conservará el centro y el zoom al cambiar el tamaño del visor.
    alCambiarTamano()
  }
  async function alternarPantalla() {
    estadoPantalla.hidden = true
    try {
      if (documento?.fullscreenElement === superficieCompleta) {
        await documento.exitFullscreen()
      } else if (documento?.fullscreenElement) {
        estadoPantalla.textContent = 'Sal de la pantalla completa actual antes de ampliar la sala.'
        estadoPantalla.hidden = false
      } else if (superficieCompleta.requestFullscreen) {
        await superficieCompleta.requestFullscreen()
      } else {
        estadoPantalla.textContent = 'Este navegador no permite ampliar la sala a pantalla completa.'
        estadoPantalla.hidden = false
      }
    } catch {
      estadoPantalla.textContent = 'El navegador no ha permitido activar la pantalla completa. Puedes seguir explorando el mapa.'
      estadoPantalla.hidden = false
    }
    actualizarPantalla()
  }
  function ocultarInformacion(devolverFoco = true) {
    informacion.hidden = true
    botonInformacion.setAttribute('aria-expanded', 'false')
    if (devolverFoco) botonInformacion.focus()
  }
  function alternarInformacion() {
    if (!informacion.hidden) return ocultarInformacion()
    informacion.hidden = false
    botonInformacion.setAttribute('aria-expanded', 'true')
    cerrarInformacion.focus()
  }
  function teclasInformacion(evento) {
    if (evento.key === 'Escape') {
      evento.preventDefault()
      ocultarInformacion()
    }
  }
  botonPantalla.addEventListener('click', alternarPantalla)
  documento?.addEventListener('fullscreenchange', actualizarPantalla)
  botonInformacion.addEventListener('click', alternarInformacion)
  cerrarInformacion.addEventListener('click', () => ocultarInformacion())
  informacion.addEventListener('keydown', teclasInformacion)
  function reiniciarTravesia() {
    try {
      // Reemplazamos únicamente el progreso temporal de esta sala. El indicador
      // evita que la carta ya ganada fuerce de nuevo la llegada al reentrar.
      globalThis.sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ reinicioVoluntario: true }))
      reinicioEnCurso = true
      alReiniciar()
    } catch {
      errorReinicio.hidden = false
    }
  }
  botonReiniciar.addEventListener('click', reiniciarTravesia)

  function abrirFicha(punto = marcador) {
    if (!informacion.hidden) ocultarInformacion(false)
    const id = punto.dataset.etapa
    if (estadoEtapas[id] === 'oculta' || partida === 'reproduciendo') return
    marcadorActivo = punto
    const etapa = etapas.find((dato) => dato.id === id)
    tituloFicha.textContent = etapa.nombre
    cerrarFicha.setAttribute('aria-label', `Cerrar ficha de ${etapa.nombre}`)
    fechaFicha.textContent = etapa.fecha
    relatoFicha.textContent = etapa.relato
    if (id === 'palos') {
      numeroFicha.textContent = '01'
      estadoFicha.textContent = partida === 'completada' ? 'Partida completada' : 'Consultada'
      expedicion.hidden = false
      zarpar.hidden = partida === 'completada'
      repetir.hidden = partida !== 'completada' || navegacion.estado === 'navegando'
      rumbo.hidden = true
      adentrarse.hidden = true
      rumboGuanahani.hidden = true
    } else if (id === 'canarias') {
      numeroFicha.textContent = '02'
      if (navegacion.estado === 'pendiente') estadoEtapas[id] = 'consultada'
      estadoFicha.textContent = navegacion.estado === 'llegada' ? 'Llegada completada'
        : navegacion.estado === 'navegando' ? 'En ruta' : 'Disponible'
      expedicion.hidden = true
      zarpar.hidden = true
      repetir.hidden = true
      rumbo.hidden = navegacion.estado !== 'pendiente'
      adentrarse.hidden = true
      rumboGuanahani.hidden = true
    } else if (id === 'atlantico') {
      numeroFicha.textContent = '03'
      const estado = navegacionAtlantico.estado
      estadoFicha.textContent = estado === 'llegada' ? 'Llegada completada'
        : estado === 'navegando' ? 'En ruta' : 'Desbloqueada'
      tituloFicha.textContent = estado === 'llegada' ? 'En medio del Atlántico' : 'La inmensidad del Atlántico'
      relatoFicha.textContent = estado === 'llegada' ? ''
        : 'El 6 de septiembre de 1492, las tres naves abandonaron La Gomera y se adentraron en el Atlántico. Por delante quedaban semanas de navegación, guiadas por los vientos y por los conocimientos náuticos de su tiempo.'
      expedicion.hidden = true
      zarpar.hidden = true
      repetir.hidden = true
      rumbo.hidden = true
      adentrarse.hidden = estado !== 'pendiente'
      rumboGuanahani.hidden = true
    } else {
      numeroFicha.textContent = '04'
      const estado = navegacionGuanahani.estado
      estadoFicha.textContent = estado === 'llegada' ? 'Llegada completada'
        : estado === 'navegando' ? 'En ruta' : 'Desbloqueada'
      if (estado === 'llegada') tituloFicha.textContent = 'Guanahaní, 12 de octubre de 1492'
      expedicion.hidden = true
      zarpar.hidden = true
      repetir.hidden = true
      rumbo.hidden = true
      adentrarse.hidden = true
      rumboGuanahani.hidden = estado !== 'pendiente'
    }
    contenidoCanarias.hidden = id !== 'canarias' || navegacion.estado !== 'llegada'
    if (!contenidoCanarias.hidden) actualizarAprendizaje()
    contenidoAtlantico.hidden = id !== 'atlantico' || navegacionAtlantico.estado !== 'llegada'
    if (!contenidoAtlantico.hidden) actualizarDecision()
    contenidoGuanahani.hidden = id !== 'guanahani' || navegacionGuanahani.estado !== 'llegada'
    if (!contenidoGuanahani.hidden) actualizarRecompensaGuanahani()
    // Solo los cuestionarios pendientes ocupan el centro del mapa. Una vez
    // resueltos, la ficha vuelve a ser una consulta lateral normal.
    preguntaModal = id === 'canarias' && !contenidoCanarias.hidden
      && navegacionAtlantico.estado === 'pendiente' ? 'canarias'
      : id === 'atlantico' && !contenidoAtlantico.hidden
        && navegacionGuanahani.estado === 'pendiente' ? 'atlantico' : null
    if (preguntaModal) {
      ficha.classList.add('sala-03-ficha--aprendizaje')
      marco.classList.add('sala-03-marco--aprendizaje')
      ficha.setAttribute('role', 'dialog')
      ficha.setAttribute('aria-modal', 'true')
      ficha.setAttribute('aria-labelledby', 'sala-03-aprendizaje-titulo')
      tituloAprendizaje.hidden = false
      visor.inert = true
      controlesMapa.inert = true
    }
    ficha.hidden = false
    punto.setAttribute('aria-expanded', 'true')
    punto.classList.add('sala-03-marcador--activo')
    const botonSiguiente = id === 'canarias' && aprendizaje ? continuar
      : id === 'atlantico' && decisionAtlantico ? continuarGuanahani : null
    if (preguntaModal && !botonSiguiente) tituloAprendizaje.focus()
    else if (botonSiguiente) {
      botonSiguiente.scrollIntoView({ block: 'nearest' })
      botonSiguiente.focus({ preventScroll: true })
    } else cerrarFicha.focus()
  }

  function actualizarRecompensaGuanahani() {
    let obtenida = false
    try { obtenida = obtenerDesbloqueadas().includes('colon') } catch {
      estadoGuanahani.textContent = 'No se pudo leer la colección. Puedes intentar abrir el estuche; si falla el guardado, podrás reintentarlo.'
    }
    recompensaGuanahani.hidden = obtenida
    albumGuanahani.hidden = !obtenida
  }

  function ocultarFicha(devolverFoco = true) {
    preguntaModal = null
    ficha.classList.remove('sala-03-ficha--aprendizaje')
    marco.classList.remove('sala-03-marco--aprendizaje')
    ficha.removeAttribute('role')
    ficha.removeAttribute('aria-modal')
    ficha.setAttribute('aria-labelledby', 'sala-03-ficha-titulo')
    tituloAprendizaje.hidden = true
    visor.inert = false
    controlesMapa.inert = false
    ficha.hidden = true
    embarcaciones.hidden = true
    expedicion.setAttribute('aria-expanded', 'false')
    marcadorActivo.setAttribute('aria-expanded', 'false')
    marcadorActivo.classList.remove('sala-03-marcador--activo')
    if (devolverFoco) marcadorActivo.focus()
  }

  function mostrarEmbarcaciones() {
    embarcaciones.hidden = !embarcaciones.hidden
    expedicion.setAttribute('aria-expanded', String(!embarcaciones.hidden))
  }

  function alEscape(evento) {
    if (ficha.hidden) return
    if (evento.key === 'Tab' && preguntaModal) {
      const opciones = preguntaModal === 'canarias' ? pregunta.querySelectorAll('button')
        : decision.querySelectorAll('button')
      const siguiente = preguntaModal === 'canarias' ? continuar : continuarGuanahani
      const activos = [cerrarFicha, tituloAprendizaje, ...opciones, siguiente]
        .filter((boton) => !boton.hidden && !boton.disabled)
      const indice = activos.indexOf(globalThis.document?.activeElement)
      if (indice === -1 || (evento.shiftKey && indice === 0)
        || (!evento.shiftKey && indice === activos.length - 1)) {
        evento.preventDefault()
        activos[evento.shiftKey ? activos.length - 1 : 0].focus()
      }
    } else if (evento.key === 'Escape') {
      evento.preventDefault()
      ocultarFicha()
    }
  }

  function guardarEstado() {
    if (partida !== 'completada' || restaurando || reinicioEnCurso) return
    try {
      globalThis.sessionStorage?.setItem(CLAVE_SESION, JSON.stringify({
        partida: true, reinicioVoluntario, navegacion: navegacion.estado, progreso: navegacion.progreso,
        videoVisto, aprendizaje, atlantico: navegacionAtlantico.estado,
        progresoAtlantico: navegacionAtlantico.progreso,
        videoAtlanticoVisto, decisionAtlantico,
         guanahani: navegacionGuanahani.estado, progresoGuanahani: navegacionGuanahani.progreso,
         videoGuanahaniVisto,
      }))
    } catch { /* Sin almacenamiento, el progreso sigue en memoria hasta salir. */ }
  }

  function completarPartida({ enfocar = true } = {}) {
    const primeraVez = estadoEtapas.canarias === 'oculta'
    partida = 'completada'
    estadoEtapas.palos = 'completada'
    if (primeraVez) {
      // Compartir plano con el mapa ancla cada barco a la misma coordenada;
      // insertar solo después de zarpar evita incluso cargar los PNG antes.
      capaFlota.insertAdjacentHTML('beforeend', crearBarcos())
      capaFlota.removeAttribute('aria-hidden')
    }
    if (primeraVez) {
      estadoEtapas.canarias = 'disponible'
      // Solo se añade una vez; el mismo plano mueve ambos anclajes.
      capaMarcadores.insertAdjacentHTML('beforeend', crearMarcadores({
        ...estadoInicialEtapas(), palos: 'oculta', canarias: 'disponible',
      }))
      marcadorCanarias = capaMarcadores.querySelector('[data-etapa="canarias"]')
      marcadorCanarias.addEventListener('pointerdown', detenerPunteroMarcador)
      marcadorCanarias.addEventListener('click', abrirCanarias)
      dibujar()
    }
    if (navegacion.estado === 'pendiente') {
      instruccion.textContent = 'La expedición ha comenzado. Selecciona Canarias para preparar la siguiente etapa.'
    }
    guardarEstado()
    if (enfocar) {
      if (primeraVez || navegacion.estado === 'llegada') marcadorCanarias.focus()
      else marcador.focus()
    }
  }

  function desbloquearAtlantico() {
    if (marcadorAtlantico) return
    estadoEtapas.atlantico = 'disponible'
    capaMarcadores.insertAdjacentHTML('beforeend', crearMarcadores({
      ...estadoInicialEtapas(), palos: 'oculta', canarias: 'oculta', atlantico: 'disponible',
    }))
    marcadorAtlantico = capaMarcadores.querySelector('[data-etapa="atlantico"]')
    marcadorAtlantico.addEventListener('pointerdown', detenerPunteroMarcador)
    marcadorAtlantico.addEventListener('click', abrirAtlantico)
    marcadorAtlantico.style.setProperty('--escala-inversa', 1 / vista.escala)
  }

  function desbloquearGuanahani() {
    if (marcadorGuanahani) return
    estadoEtapas.guanahani = 'disponible'
    capaMarcadores.insertAdjacentHTML('beforeend', crearMarcadores({
      ...estadoInicialEtapas(), palos: 'oculta', canarias: 'oculta',
      atlantico: 'oculta', guanahani: 'disponible',
    }))
    marcadorGuanahani = capaMarcadores.querySelector('[data-etapa="guanahani"]')
    marcadorGuanahani.addEventListener('pointerdown', detenerPunteroMarcador)
    marcadorGuanahani.addEventListener('click', abrirGuanahani)
    if (vista) marcadorGuanahani.style.setProperty('--escala-inversa', 1 / vista.escala)
  }

  function actualizarAprendizaje() {
    for (const boton of pregunta.querySelectorAll('button')) boton.disabled = aprendizaje
    if (aprendizaje) respuestaEstado.textContent = 'Correcto. La escala permitió reparar y preparar las naves antes del cruce. La travesía del Atlántico está desbloqueada.'
    continuar.hidden = !aprendizaje
  }

  function responder(evento) {
    const opcion = evento.target.closest('[data-respuesta]')
    if (!opcion || aprendizaje || contenidoCanarias.hidden) return
    if (opcion.dataset.respuesta !== 'b') {
      respuestaEstado.textContent = 'No es correcto. La escala sirvió para reparar y aprovisionar las naves; puedes volver a intentarlo.'
      return
    }
    aprendizaje = true
    desbloquearAtlantico()
    actualizarAprendizaje()
    // La ficha tiene scroll interno, especialmente corto en móvil horizontal:
    // mostrar la respuesta y su siguiente acción sin volver a la cabecera.
    continuar.scrollIntoView({ block: 'nearest' })
    continuar.focus({ preventScroll: true })
    instruccion.textContent = 'La travesía del Atlántico está desbloqueada. Puedes consultar su marcador.'
    guardarEstado()
  }

  function continuarExpedicion() {
    if (!aprendizaje || contenidoCanarias.hidden || ficha.hidden || marcadorActivo !== marcadorCanarias) return
    ocultarFicha(false)
    mostrarMarcadorSiHaceFalta('atlantico')
    visor.focus()
  }

  function actualizarDecision() {
    for (const boton of decision.querySelectorAll('button')) boton.disabled = decisionAtlantico
    if (decisionAtlantico) {
      decisionEstado.textContent = 'Correcto. Los alisios del nordeste favorecieron el avance hacia el oeste. Guanahaní está desbloqueada.'
    }
    continuarGuanahani.hidden = !decisionAtlantico
  }

  function responderDecision(evento) {
    const opcion = evento.target.closest('[data-decision]')
    if (!opcion || decisionAtlantico || contenidoAtlantico.hidden) return
    if (opcion.dataset.decision !== 'a') {
      decisionEstado.textContent = 'Esa decisión no aprovecha el viento favorable: navegar contra él dificulta el avance, y esperar no utiliza su impulso. Prueba otra opción.'
      return
    }
    decisionAtlantico = true
    desbloquearGuanahani()
    actualizarDecision()
    continuarGuanahani.scrollIntoView({ block: 'nearest' })
    continuarGuanahani.focus({ preventScroll: true })
    instruccion.textContent = 'Guanahaní está desbloqueada. Puedes consultar su marcador en la carta.'
    guardarEstado()
  }

  function continuarHaciaGuanahani() {
    if (!decisionAtlantico || contenidoAtlantico.hidden || ficha.hidden || marcadorActivo !== marcadorAtlantico) return
    ocultarFicha(false)
    mostrarMarcadorSiHaceFalta('guanahani')
    visor.focus()
  }

  const navegacion = crearAnimacionCanarias({
    ruta: rutaCanarias,
    reducirMovimiento: () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    alDibujar({ x, y, giro }, progreso) {
      // Las tres imágenes conservan su ancla y desplazamiento relativos.
      // El único progreso mueve el centro común sin modificar el plano.
      for (const [indice, barco] of capaFlota.querySelectorAll('.sala-03-barco').entries()) {
        barco.style.setProperty('--avance-x', `${x}px`)
        barco.style.setProperty('--avance-y', `${y}px`)
        barco.style.setProperty('--orientacion', `${flota[indice].orientacion + giro}deg`)
      }
      revelarRastro.setAttribute('stroke-dashoffset', String(1 - progreso))
    },
    alLlegar() {
      estadoEtapas.canarias = 'completada'
      instruccion.textContent = 'La flota ha llegado a Canarias. Se presenta la escala histórica.'
      if (!ficha.hidden && marcadorActivo === marcadorCanarias) {
        estadoFicha.textContent = 'Llegada completada'
        rumbo.hidden = true
      }
      guardarEstado()
      // Reentrar nunca inicia sonido sin una acción nueva; la llegada real sí
      // intenta reproducir el vídeo una sola vez, incluso con movimiento reducido.
      if (!restaurando && !videoVisto) reproductorCanarias.iniciar()
    },
  })

  const finCanarias = rutaCanarias.enProgreso(1)
  const navegacionAtlantico = crearAnimacionCanarias({
    ruta: rutaAtlantico,
    duracion: DURACION_ATLANTICO,
    suavizarLlegada: true,
    reducirMovimiento: () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    alDibujar({ x, y, giro }, progreso) {
      // La base es el desplazamiento FINAL del primer tramo: la misma imagen
      // continúa desde el mismo píxel, sin recrear barcos ni cambiar sus anclas.
      for (const [indice, barco] of capaFlota.querySelectorAll('.sala-03-barco').entries()) {
        barco.style.setProperty('--avance-x', `${finCanarias.x + x}px`)
        barco.style.setProperty('--avance-y', `${finCanarias.y + y}px`)
        barco.style.setProperty('--orientacion', `${flota[indice].orientacion + finCanarias.giro + giro}deg`)
      }
      revelarAtlantico.setAttribute('stroke-dashoffset', String(1 - progreso))
    },
    alLlegar() {
      estadoEtapas.atlantico = 'completada'
      instruccion.textContent = 'La flota se encuentra en medio del Atlántico. Consulta su marcador para revisar la travesía.'
      guardarEstado()
      if (!restaurando) {
        if (!ficha.hidden) ocultarFicha(false)
        if (!videoAtlanticoVisto) reproductorAtlantico.iniciar()
        else {
          abrirFicha(marcadorAtlantico)
          tituloFicha.focus()
        }
      }
    },
  })

  const finAtlantico = rutaAtlantico.enProgreso(1)
  const navegacionGuanahani = crearAnimacionCanarias({
    ruta: rutaGuanahani,
    duracion: DURACION_GUANAHANI,
    suavizarLlegada: true,
    reducirMovimiento: () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    alDibujar({ x, y, giro }, progreso) {
      // Reutilizar las mismas imágenes: la base incluye AMBOS desplazamientos
      // finales y la rotación anterior. En progreso cero no hay ningún salto.
      for (const [indice, barco] of capaFlota.querySelectorAll('.sala-03-barco').entries()) {
        barco.style.setProperty('--avance-x', `${finCanarias.x + finAtlantico.x + x}px`)
        barco.style.setProperty('--avance-y', `${finCanarias.y + finAtlantico.y + y}px`)
        barco.style.setProperty('--orientacion',
          `${flota[indice].orientacion + finCanarias.giro + finAtlantico.giro + giro}deg`)
      }
      revelarGuanahani.setAttribute('stroke-dashoffset', String(1 - progreso))
    },
    alLlegar() {
      estadoEtapas.guanahani = 'completada'
      instruccion.textContent = 'La flota ha llegado cerca de Guanahaní. Consulta su marcador para conocer la llegada.'
      guardarEstado()
      if (!restaurando) {
        if (!ficha.hidden) ocultarFicha(false)
        if (!videoGuanahaniVisto) reproductorGuanahani.iniciar()
        else {
          abrirFicha(marcadorGuanahani)
          tituloFicha.focus()
        }
      }
    },
  })

  function iniciarNavegacion() {
    if (partida !== 'completada' || estadoEtapas.canarias === 'oculta'
      || navegacion.estado !== 'pendiente' || ficha.hidden || marcadorActivo !== marcadorCanarias) return
    estadoEtapas.canarias = 'navegando'
    ocultarFicha(false)
    visor.focus()
    instruccion.textContent = 'La flota navega hacia Canarias. Puedes seguir explorando y acercando la carta.'
    navegacion.iniciar()
    guardarEstado()
  }

  function iniciarAtlantico() {
    if (!aprendizaje || navegacion.estado !== 'llegada' || navegacionAtlantico.estado !== 'pendiente'
      || ficha.hidden || marcadorActivo !== marcadorAtlantico) return
    estadoEtapas.atlantico = 'navegando'
    ocultarFicha(false)
    visor.focus()
    instruccion.textContent = 'La flota navega por el Atlántico. Puedes explorar la carta durante el recorrido.'
    navegacionAtlantico.iniciar()
    guardarEstado()
  }

  function iniciarGuanahani() {
    if (!decisionAtlantico || navegacionAtlantico.estado !== 'llegada'
      || navegacionGuanahani.estado !== 'pendiente'
      || ficha.hidden || marcadorActivo !== marcadorGuanahani) return
    estadoEtapas.guanahani = 'navegando'
    ocultarFicha(false)
    visor.focus()
    instruccion.textContent = 'La flota navega hacia Guanahaní. Puedes explorar la carta durante el recorrido.'
    navegacionGuanahani.iniciar()
    guardarEstado()
  }

  // Restaurar la etapa puede añadir Canarias inmediatamente. Su manejador
  // debe estar inicializado antes de esa inserción, no después de ella.
  const detenerPunteroMarcador = (evento) => evento.stopPropagation()

  if (guardado) {
    completarPartida({ enfocar: false })
    if (guardado.navegacion !== 'pendiente') {
      estadoEtapas.canarias = 'navegando'
      navegacion.reanudar(guardado.navegacion === 'llegada' ? 1 : guardado.progreso)
      if (navegacion.estado === 'navegando') {
        instruccion.textContent = 'La flota navega hacia Canarias. Puedes seguir explorando y acercando la carta.'
        guardarEstado()
      }
    }
  }
  if (aprendizaje) desbloquearAtlantico()
  if (tramoGuardado !== 'pendiente' && navegacion.estado === 'llegada') {
    estadoEtapas.atlantico = 'navegando'
    navegacionAtlantico.reanudar(tramoGuardado === 'llegada' ? 1 : guardado.progresoAtlantico)
  }
  if (decisionAtlantico && navegacionAtlantico.estado === 'llegada') desbloquearGuanahani()
  if (tramoGuanahaniGuardado !== 'pendiente' && navegacionAtlantico.estado === 'llegada') {
    estadoEtapas.guanahani = 'navegando'
    navegacionGuanahani.reanudar(tramoGuanahaniGuardado === 'llegada' ? 1 : guardado.progresoGuanahani)
  }
  restaurando = false
  guardarEstado()

  const reproductor = crearReproduccionPartida({
    video: contenedor.querySelector('.sala-03-cine video'),
    audio: contenedor.querySelector('.sala-03-cine audio'),
    capa: cine, saltar, reintentar,
    aviso: contenedor.querySelector('.sala-03-cine-aviso'),
    videoUrl: videoPartida, audioUrl: audioPartida,
    alCompletar: completarPartida,
  })

  const reproductorCanarias = crearReproduccionCanarias({
    video: contenedor.querySelector('.sala-03-cine-canarias video'),
    videoUrl: videoCanarias, capa: cineCanarias,
    reproducir: contenedor.querySelector('.sala-03-canarias-reproducir'),
    saltar: contenedor.querySelector('.sala-03-canarias-saltar'),
    aviso: contenedor.querySelector('.sala-03-canarias-aviso'),
    alCompletar() {
      videoVisto = true
      guardarEstado()
      abrirFicha(marcadorCanarias)
      // Al cerrar el diálogo, el foco sale de él y llega a la ficha.
      tituloFicha.focus()
    },
  })

  const reproductorAtlantico = crearReproduccionCanarias({
    video: contenedor.querySelector('.sala-03-cine-atlantico video'),
    videoUrl: videoAtlantico, capa: cineAtlantico,
    reproducir: contenedor.querySelector('.sala-03-atlantico-reproducir'),
    saltar: contenedor.querySelector('.sala-03-atlantico-saltar'),
    aviso: contenedor.querySelector('.sala-03-atlantico-aviso'),
    alCompletar() {
      videoAtlanticoVisto = true
      guardarEstado()
      if (!ficha.hidden) ocultarFicha(false)
      abrirFicha(marcadorAtlantico)
      tituloFicha.focus()
    },
  })

  const reproductorGuanahani = crearReproduccionCanarias({
    video: contenedor.querySelector('.sala-03-cine-guanahani video'),
    videoUrl: videoGuanahani, capa: cineGuanahani,
    reproducir: contenedor.querySelector('.sala-03-guanahani-reproducir'),
    saltar: contenedor.querySelector('.sala-03-guanahani-saltar'),
    aviso: contenedor.querySelector('.sala-03-guanahani-aviso'),
    alCompletar() {
      videoGuanahaniVisto = true
      guardarEstado()
      let obtenida = false
      try { obtenida = obtenerDesbloqueadas().includes('colon') } catch { /* El estuche ofrecerá reintento de guardado. */ }
      if (obtenida) {
        if (!ficha.hidden) ocultarFicha(false)
        abrirFicha(marcadorGuanahani)
        tituloFicha.focus()
      } else {
        // El cambio de ruta limpia el reproductor antes de montar el estuche.
        // El guardado de la carta sigue ocurriendo solo en el descubrimiento.
        alAbrirEstuche()
      }
    },
  })

  function iniciarPartida() {
    if (partida === 'reproduciendo') return
    ocultarFicha(false)
    partida = 'reproduciendo'
    reproductor.iniciar()
    saltar.focus()
  }

  function abrirCanarias() { abrirFicha(marcadorCanarias) }
  function abrirAtlantico() { abrirFicha(marcadorAtlantico) }
  function abrirGuanahani() { abrirFicha(marcadorGuanahani) }
  function repetirLlegada() {
    if (navegacion.estado !== 'llegada') return
    ocultarFicha(false)
    reproductorCanarias.iniciar()
  }

  function repetirTravesia() {
    if (navegacionAtlantico.estado !== 'llegada') return
    ocultarFicha(false)
    reproductorAtlantico.iniciar()
  }
  function repetirLlegadaGuanahani() {
    if (navegacionGuanahani.estado !== 'llegada') return
    ocultarFicha(false)
    reproductorGuanahani.iniciar()
  }
  function reclamarColon() {
    if (navegacionGuanahani.estado !== 'llegada') return
    guardarEstado()
    alAbrirEstuche()
  }

  // Evitar la captura del visor al tocar el botón; el resto del plano sigue
  // recibiendo punteros para arrastre y pinza sin cambiar su geometría.
  marcador.addEventListener('pointerdown', detenerPunteroMarcador)
  const abrirPalos = () => abrirFicha(marcador)
  const cerrar = () => ocultarFicha()
  marcador.addEventListener('click', abrirPalos)
  cerrarFicha.addEventListener('click', cerrar)
  expedicion.addEventListener('click', mostrarEmbarcaciones)
  zarpar.addEventListener('click', iniciarPartida)
  repetir.addEventListener('click', iniciarPartida)
  rumbo.addEventListener('click', iniciarNavegacion)
  adentrarse.addEventListener('click', iniciarAtlantico)
  rumboGuanahani.addEventListener('click', iniciarGuanahani)
  repetirCanarias.addEventListener('click', repetirLlegada)
  pregunta.addEventListener('click', responder)
  continuar.addEventListener('click', continuarExpedicion)
  repetirAtlantico.addEventListener('click', repetirTravesia)
  decision.addEventListener('click', responderDecision)
  continuarGuanahani.addEventListener('click', continuarHaciaGuanahani)
  repetirGuanahani.addEventListener('click', repetirLlegadaGuanahani)
  recompensaGuanahani.addEventListener('click', reclamarColon)
  ficha.addEventListener('keydown', alEscape)

  // Si se abandonó durante el vídeo, no se inicia audio al reentrar:
  // mostramos de inmediato la vía de recuperación sin repetir la travesía.
  if (tramoGuanahaniGuardado === 'llegada' && !videoGuanahaniVisto) {
    abrirFicha(marcadorGuanahani)
    tituloFicha.focus()
  } else if (aprendizaje && navegacion.estado === 'llegada'
    && navegacionAtlantico.estado === 'pendiente') {
    // Recuperar el siguiente paso visible incluso si la respuesta ya constaba
    // como acertada antes de recargar, en lugar de dejarla en una ficha lateral.
    abrirFicha(marcadorCanarias)
  } else if (decisionAtlantico && navegacionAtlantico.estado === 'llegada'
    && navegacionGuanahani.estado === 'pendiente') {
    abrirFicha(marcadorAtlantico)
  }

  return () => {
    guardarEstado()
    navegacion.limpiar()
    navegacionAtlantico.limpiar()
    navegacionGuanahani.limpiar()
    reproductor.limpiar()
    reproductorCanarias.limpiar()
    reproductorAtlantico.limpiar()
    reproductorGuanahani.limpiar()
    observador.disconnect()
    documento?.removeEventListener('fullscreenchange', actualizarPantalla)
    if (documento?.fullscreenElement === superficieCompleta) {
      documento.exitFullscreen?.().catch?.(() => {})
    }
    botonPantalla.removeEventListener('click', alternarPantalla)
    botonInformacion.removeEventListener('click', alternarInformacion)
    informacion.removeEventListener('keydown', teclasInformacion)
    visor.removeEventListener('pointerdown', alPulsar)
    visor.removeEventListener('pointermove', alMover)
    visor.removeEventListener('pointerup', alSoltar)
    visor.removeEventListener('pointercancel', alSoltar)
    visor.removeEventListener('lostpointercapture', alSoltar)
    visor.removeEventListener('wheel', alRueda)
    visor.removeEventListener('keydown', alTeclado)
    marcador.removeEventListener('pointerdown', detenerPunteroMarcador)
    marcador.removeEventListener('click', abrirPalos)
    marcadorCanarias?.removeEventListener('pointerdown', detenerPunteroMarcador)
    marcadorCanarias?.removeEventListener('click', abrirCanarias)
    marcadorAtlantico?.removeEventListener('pointerdown', detenerPunteroMarcador)
    marcadorAtlantico?.removeEventListener('click', abrirAtlantico)
    marcadorGuanahani?.removeEventListener('pointerdown', detenerPunteroMarcador)
    marcadorGuanahani?.removeEventListener('click', abrirGuanahani)
    cerrarFicha.removeEventListener('click', cerrar)
    expedicion.removeEventListener('click', mostrarEmbarcaciones)
    zarpar.removeEventListener('click', iniciarPartida)
    repetir.removeEventListener('click', iniciarPartida)
    rumbo.removeEventListener('click', iniciarNavegacion)
    adentrarse.removeEventListener('click', iniciarAtlantico)
    rumboGuanahani.removeEventListener('click', iniciarGuanahani)
    repetirCanarias.removeEventListener('click', repetirLlegada)
    pregunta.removeEventListener('click', responder)
    continuar.removeEventListener('click', continuarExpedicion)
    repetirAtlantico.removeEventListener('click', repetirTravesia)
    decision.removeEventListener('click', responderDecision)
    continuarGuanahani.removeEventListener('click', continuarHaciaGuanahani)
    repetirGuanahani.removeEventListener('click', repetirLlegadaGuanahani)
    recompensaGuanahani.removeEventListener('click', reclamarColon)
    ficha.removeEventListener('keydown', alEscape)
    botonReiniciar.removeEventListener('click', reiniciarTravesia)
  }
}
