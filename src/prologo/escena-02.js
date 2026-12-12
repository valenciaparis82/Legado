import './escena-02.css'
import mapa from '../../images/sala-02/mapa-granada.png'
import granada from '../../images/sala-02/granada-1491.png'
import boabdil from '../../images/sala-02/boabdil-escena.png'
import rendicion from '../../images/sala-02/rendicion-granada.png'
import capitulaciones from '../../images/sala-02/capitulaciones.png'
import audio from '../../audio/sala-02/conquista-granada.mp3'
import vtt from '../../audio/sala-02/conquista-granada.vtt?raw'
import { momentosSala02 } from './momentos-sala-02.js'
import { iniciarReproductor } from './reproductor.js'
import { leerVtt } from './sincronizacion.js'
import { situacionesConsejo, leerProgresoConsejo, evaluarConsejo, puedeReclamarConsejo } from './consejo-sala-02.js'
import { obtenerDesbloqueadas } from '../coleccion/coleccion.js'

const CLAVE_ESCUCHA = 'legado:sala-02-escucha:v1'
const CLAVE_CONSEJO = 'legado:sala-02-consejo:v1'

function leerSesion(clave) {
  try { return window.sessionStorage.getItem(clave) } catch { return null }
}

function escribirSesion(clave, valor) {
  // El almacenamiento puede estar deshabilitado: el reto sigue funcionando
  // durante esta visita aunque no pueda recuperarse tras recargar.
  try { window.sessionStorage.setItem(clave, valor) } catch { /* Sin persistencia. */ }
}

export function iniciarSala02(contenedor, alReclamar = () => false) {
  const examinar = contenedor.querySelector('.sala-02-examinar')
  const introduccion = contenedor.querySelector('.sala-02-introduccion')
  const cerrar = contenedor.querySelector('.sala-02-cerrar')
  const anterior = contenedor.querySelector('.sala-02-anterior')
  const siguiente = contenedor.querySelector('.sala-02-siguiente')
  const indicador = contenedor.querySelector('.sala-02-pagina-indicador')
  const paginas = [...contenedor.querySelectorAll('.sala-02-pagina')]
  const invitacion = contenedor.querySelector('.sala-02-invitacion')
  const sala = contenedor.querySelector('.sala-02')
  const consejo = contenedor.querySelector('.sala-02-consejo')
  const descripcionEscena = contenedor.querySelector('.sala-escena-descripcion')
  const entorno = [
    contenedor.querySelector('.sala-02-cabecera'),
    contenedor.querySelector('.sala-02-apertura'),
    contenedor.querySelector('.sala-02-galeria'),
    contenedor.querySelector('.sala-02-subtitulos'),
    contenedor.querySelector('.sala-02-visita'),
  ]
  const consultar = contenedor.querySelector('.sala-02-consultar')
  const audioSala = contenedor.querySelector('.sala-medio')
  let acreditada = leerSesion(CLAVE_ESCUCHA) === 'acreditada'
  let resueltas = leerProgresoConsejo(leerSesion(CLAVE_CONSEJO))
  let visitaIniciada = false
  let consejoVisible = false
  let origenDocumento = 'examen'
  let paginaActual = 0
  audioSala.addEventListener('play', () => { visitaIniciada = true })

  function actualizarAcceso(finalizado = false) {
    // Al regresar en la misma pestaña, el acceso reaparece sin fingir que el
    // audio se ha reproducido en esta carga. Al reproducir, vuelve a ocultarse.
    const retomar = acreditada && !visitaIniciada && audioSala.currentTime === 0 && audioSala.paused
    sala.dataset.retomar = String(retomar && !consejoVisible)
    if (retomar || consejoVisible) {
      descripcionEscena.textContent = 'Recreación artística de un documento de las Capitulaciones; no muestra el manuscrito histórico original.'
    }
    const visible = acreditada && (finalizado || retomar) && !consejoVisible
    examinar.hidden = !visible
    invitacion.hidden = !visible
  }

  function salirConsejo(devolverFoco = true) {
    consejoVisible = false
    consejo.hidden = true
    entorno.forEach((elemento) => { elemento.inert = false })
    delete sala.dataset.consejo
    actualizarAcceso(audioSala.ended)
    if (devolverFoco && !examinar.hidden) examinar.focus({ preventScroll: true })
  }

  function mostrarConsejo() {
    if (!acreditada || examinar.hidden && !consejoVisible) return
    consejoVisible = true
    consejo.hidden = false
    entorno.forEach((elemento) => { elemento.inert = true })
    sala.dataset.consejo = 'activo'
    actualizarAcceso(audioSala.ended)
    if (resueltas === situacionesConsejo.length) mostrarFinal()
    else if (resueltas > 0) mostrarSituacion()
    else mostrarIntroduccion()
  }

  function enfocarConsejo() {
    consejo.querySelector('.sala-02-consejo-titulo').focus({ preventScroll: true })
  }

  function mostrarIntroduccion() {
    consejo.querySelector('.sala-02-consejo-pie').hidden = false
    consejo.querySelector('.sala-02-continuar').hidden = true
    consejo.querySelector('.sala-02-consejo-intro').hidden = false
    consejo.querySelector('.sala-02-consejo-paso').hidden = true
    consejo.querySelector('.sala-02-consejo-final').hidden = true
    enfocarConsejo()
  }

  function mostrarSituacion() {
    consejo.querySelector('.sala-02-consejo-pie').hidden = false
    const situacion = situacionesConsejo[resueltas]
    const paso = consejo.querySelector('.sala-02-consejo-paso')
    consejo.querySelector('.sala-02-consejo-intro').hidden = true
    consejo.querySelector('.sala-02-consejo-final').hidden = true
    paso.hidden = false
    paso.querySelector('.sala-02-paso-indicador').textContent = `${['I', 'II', 'III'][resueltas]} de III`
    paso.querySelector('.sala-02-paso-titulo').textContent = situacion.tema
    paso.querySelector('.sala-02-paso-contexto').textContent = situacion.contexto
    paso.querySelector('.sala-02-opciones').innerHTML = situacion.opciones.map((opcion, indice) => `
      <label class="sala-02-opcion"><input type="radio" name="interpretacion" value="${indice}" required />
        <span class="sala-02-opcion-letra" aria-hidden="true">${'ABC'[indice]}.</span><span>${opcion}</span>
      </label>`).join('')
    paso.querySelector('.sala-02-opciones').disabled = false
    paso.querySelector('.sala-02-respuesta').hidden = true
    paso.querySelector('.sala-02-confirmar').hidden = false
    paso.querySelector('.sala-02-confirmar').textContent = 'Confirmar interpretación'
    consejo.querySelector('.sala-02-continuar').hidden = true
    paso.querySelector('.sala-02-paso-titulo').focus({ preventScroll: true })
  }

  function mostrarFinal() {
    consejo.querySelector('.sala-02-consejo-intro').hidden = true
    consejo.querySelector('.sala-02-consejo-paso').hidden = true
    consejo.querySelector('.sala-02-consejo-final').hidden = false
    consejo.querySelector('.sala-02-consejo-pie').hidden = true
    consejo.querySelector('.sala-02-continuar').hidden = true
    consejo.querySelector('.sala-02-ultima-explicacion').textContent =
      situacionesConsejo.at(-1).explicacion
    const reclamar = consejo.querySelector('.sala-02-reclamar')
    const album = consejo.querySelector('.sala-02-album-final')
    const error = consejo.querySelector('.sala-02-reclamar-error')
    error.hidden = true
    try {
      const obtenida = obtenerDesbloqueadas().includes('boabdil')
      reclamar.hidden = obtenida
      album.hidden = !obtenida
    } catch {
      reclamar.hidden = false
      album.hidden = true
      error.hidden = false
    }
    consejo.querySelector('.sala-02-final-titulo').focus({ preventScroll: true })
  }

  function mostrarPagina(indice) {
    paginaActual = indice
    paginas.forEach((pagina, posicion) => { pagina.hidden = posicion !== indice })
    indicador.textContent = `${['I', 'II', 'III'][indice]} de III`
    anterior.disabled = indice === 0
    siguiente.disabled = indice === paginas.length - 1
    contenedor.querySelector('.sala-02-al-consejo').hidden = indice !== paginas.length - 1
    paginas[indice].querySelector('h3').focus({ preventScroll: true })
  }

  function ocultarAccion() {
    sala.dataset.retomar = 'false'
    examinar.hidden = true
    invitacion.hidden = true
    if (introduccion.open) introduccion.close()
  }

  examinar.addEventListener('click', () => {
    if (!acreditada || examinar.hidden) return
    origenDocumento = 'examen'
    introduccion.showModal()
    mostrarPagina(0)
  })
  contenedor.querySelector('.sala-02-al-consejo').addEventListener('click', () => {
    if (paginaActual !== 2 || !acreditada) return
    introduccion.close()
    if (consejoVisible) consultar.focus({ preventScroll: true })
    else mostrarConsejo()
  })
  consultar.addEventListener('click', () => {
    if (!consejoVisible || !acreditada) return
    origenDocumento = 'consejo'
    introduccion.showModal()
    mostrarPagina(0)
  })
  consejo.querySelector('.sala-02-salir-consejo').addEventListener('click', () => salirConsejo())
  consejo.querySelector('.sala-02-comenzar').addEventListener('click', mostrarSituacion)
  consejo.querySelector('.sala-02-reclamar').addEventListener('click', () => {
    // La ruta de recompensa no concede cartas: aquí se exige también el estado
    // de la visita y del reto antes de delegar el guardado permanente.
    if (!puedeReclamarConsejo({
      visible: consejoVisible, acreditada, resueltas,
      escuchaGuardada: leerSesion(CLAVE_ESCUCHA),
      progresoGuardado: leerSesion(CLAVE_CONSEJO),
    })) return
    const error = consejo.querySelector('.sala-02-reclamar-error')
    error.hidden = true
    try {
      if (alReclamar()) return
      mostrarFinal()
    } catch {
      error.hidden = false
      error.focus({ preventScroll: true })
    }
  })
  consejo.querySelector('.sala-02-formulario').addEventListener('submit', (evento) => {
    evento.preventDefault()
    const paso = consejo.querySelector('.sala-02-consejo-paso')
    const seleccion = paso.querySelector('input[name="interpretacion"]:checked')
    if (!seleccion || resueltas >= situacionesConsejo.length) return
    const correcta = evaluarConsejo(resueltas, Number(seleccion.value))
    const respuesta = paso.querySelector('.sala-02-respuesta')
    respuesta.hidden = false
    respuesta.querySelector('.sala-02-resultado').textContent = correcta
      ? 'Interpretación acertada.' : 'Esta interpretación no corresponde al acuerdo. Puedes reintentar.'
    respuesta.querySelector('.sala-02-explicacion').textContent = situacionesConsejo[resueltas].explicacion
    respuesta.focus({ preventScroll: true })
    if (correcta) {
      resueltas++
      escribirSesion(CLAVE_CONSEJO, String(resueltas))
      if (resueltas === situacionesConsejo.length) {
        // El último acierto muestra el cierre directamente; no requiere otro botón.
        mostrarFinal()
        return
      }
      paso.querySelector('.sala-02-opciones').disabled = true
      paso.querySelector('.sala-02-confirmar').hidden = true
      consejo.querySelector('.sala-02-continuar').hidden = false
    } else {
      paso.querySelector('.sala-02-confirmar').textContent = 'Reintentar'
    }
  })
  consejo.querySelector('.sala-02-opciones').addEventListener('change', () => {
    const paso = consejo.querySelector('.sala-02-consejo-paso')
    paso.querySelector('.sala-02-respuesta').hidden = true
    paso.querySelector('.sala-02-confirmar').textContent = 'Confirmar interpretación'
  })
  consejo.querySelector('.sala-02-continuar').addEventListener('click', () => {
    if (resueltas < situacionesConsejo.length) mostrarSituacion()
  })
  consejo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !introduccion.open) {
      evento.preventDefault()
      salirConsejo()
    }
  })
  anterior.addEventListener('click', () => mostrarPagina(paginaActual - 1))
  siguiente.addEventListener('click', () => mostrarPagina(paginaActual + 1))
  cerrar.addEventListener('click', () => introduccion.close())
  introduccion.addEventListener('close', () => {
    if (origenDocumento === 'consejo' && consejoVisible) consultar.focus({ preventScroll: true })
    else if (!examinar.hidden) examinar.focus({ preventScroll: true })
  })

  const reproductor = iniciarReproductor(contenedor, leerVtt(vtt), () => {
    // «ended» solo abre este paso si el seguimiento acredita escucha efectiva.
    acreditada = true
    escribirSesion(CLAVE_ESCUCHA, 'acreditada')
    actualizarAcceso(true)
  }, momentosSala02, {
    mantenerMomentoFinal: true,
    alActualizar: ({ finalizado }) => {
      if (!finalizado && !audioSala.paused && consejoVisible) salirConsejo(false)
      if (!finalizado && !audioSala.paused) ocultarAccion()
      else actualizarAcceso(finalizado)
    },
  })
  actualizarAcceso(audioSala.ended)
  return reproductor
}

export function crearSala02() {
  return `
    <div class="sala-02">
      <header class="sala-02-cabecera">
        <a class="sala-02-marca" href="#/" aria-label="Ir a la portada de LEGADO">LEGADO</a>
        <span class="sala-02-indicador">PRÓLOGO · SALA 02</span>
        <a class="sala-02-volver" href="#/salas">Volver a las salas</a>
      </header>
      <main class="sala-02-contenido">
        <section class="sala-02-apertura" aria-labelledby="titulo-sala-02">
          <p>Una historia por descubrir</p>
          <h1 id="titulo-sala-02" tabindex="-1">La conquista de Granada</h1>
          <span aria-label="Periodo 1482 a 1492">1482 — 1492</span>
        </section>
        <section class="sala-02-escenario" aria-labelledby="descripcion-escena-sala-02">
          <div class="sala-02-galeria" data-momento="mapa">
            <img data-escena="mapa" src="${mapa}" alt="" />
            <img data-escena="granada" src="${granada}" alt="" />
            <img data-escena="boabdil" src="${boabdil}" alt="" />
            <img data-escena="rendicion" src="${rendicion}" alt="" />
            <img data-escena="capitulaciones" src="${capitulaciones}" alt="" />
            <div class="sala-02-documento" aria-label="Síntesis divulgativa de las Capitulaciones">
              <div class="sala-02-documento-contenido">
                <p class="sala-02-documento-fecha">REAL DE LA VEGA DE GRANADA<br />25 DE NOVIEMBRE DE 1491</p>
                <h2>LAS CAPITULACIONES DE GRANADA</h2>
                <p class="sala-02-documento-resumen">Un acuerdo para la entrega de Granada que establecía condiciones para sus habitantes, sus bienes, su religión y sus costumbres.</p>
                <p class="sala-02-documento-nota">Recreación divulgativa del documento histórico.</p>
              </div>
            </div>
            <ol class="sala-02-hitos" aria-label="Cronología de fortalezas nazaríes">
              <li class="sala-02-hito" data-hito-inicio="31" hidden><strong>Málaga</strong><span>1487</span></li>
              <li class="sala-02-hito" data-hito-inicio="32" hidden><strong>Baza</strong><span>1489</span></li>
              <li class="sala-02-hito" data-hito-inicio="33" hidden><strong>Almería</strong><span>1489</span></li>
            </ol>
          </div>
          <section class="sala-02-consejo" aria-labelledby="sala-02-consejo-titulo" hidden>
            <div class="sala-02-consejo-panel">
              <header class="sala-02-consejo-cabecera">
                <p>Audiencia histórica · Papel ficticio: consejero de Boabdil</p>
                <h2 id="sala-02-consejo-titulo" class="sala-02-consejo-titulo" tabindex="-1">EL ÚLTIMO CONSEJO DE GRANADA</h2>
              </header>
              <div class="sala-02-consejo-cuerpo">
                <div class="sala-02-consejo-intro">
                  <p>Granada se encuentra ante una decisión que marcará su destino. Las condiciones de la entrega están sobre la mesa.</p>
                  <p>Boabdil necesita que examines las garantías pactadas y determines qué protecciones se han acordado para sus habitantes.</p>
                  <p>La historia ya está escrita. Tu misión no es cambiarla, sino comprender las decisiones que la marcaron.</p>
                  <button type="button" class="sala-02-comenzar">Comenzar el consejo</button>
                </div>
                <div class="sala-02-consejo-paso" hidden>
                  <p class="sala-02-paso-indicador" aria-live="polite">I de III</p>
                  <h3 class="sala-02-paso-titulo" tabindex="-1"></h3>
                  <p class="sala-02-paso-contexto"></p>
                  <form class="sala-02-formulario">
                    <fieldset class="sala-02-opciones"><legend>¿Qué establece el acuerdo?</legend></fieldset>
                    <button type="submit" class="sala-02-confirmar">Confirmar interpretación</button>
                  </form>
                  <div class="sala-02-respuesta" role="status" tabindex="-1" hidden>
                    <p class="sala-02-resultado"></p>
                    <p class="sala-02-explicacion"></p>
                  </div>
                </div>
                <div class="sala-02-consejo-final" hidden>
                  <h3 class="sala-02-final-titulo" tabindex="-1">HAS COMPRENDIDO LAS PROMESAS DE GRANADA</h3>
                  <p>Las Capitulaciones pusieron fin a una guerra, pero no a las dificultades de quienes vivieron sus consecuencias.</p>
                  <p class="sala-02-ultima-explicacion"></p>
                  <p>Has superado el consejo histórico.</p>
                  <div class="sala-02-final-acciones">
                    <button type="button" class="sala-02-reclamar">Reclamar mi legado</button>
                    <a class="sala-02-album-final" href="#/album?carta=boabdil" hidden>Ver en mi álbum</a>
                    <a href="#/salas">Volver a las salas</a>
                  </div>
                  <p class="sala-02-reclamar-error" role="alert" tabindex="-1" hidden>No se pudo guardar la carta. Comprueba el almacenamiento e inténtalo de nuevo.</p>
                </div>
              </div>
              <div class="sala-02-consejo-pie">
                <button type="button" class="sala-02-continuar" hidden>Siguiente situación</button>
                <button type="button" class="sala-02-consultar" aria-haspopup="dialog" aria-controls="sala-02-introduccion">Consultar las Capitulaciones</button>
                <button type="button" class="sala-02-salir-consejo">Salir del consejo</button>
              </div>
            </div>
          </section>
          <p id="descripcion-escena-sala-02" class="solo-lectores sala-escena-descripcion">Recreación artística de la península ibérica y del entorno de Granada; no es cartografía histórica verificada.</p>
        </section>
        <div class="sala-02-pie-narracion">
          <div class="sala-subtitulos sala-02-subtitulos" id="subtitulos-sala" aria-label="Subtítulo actual" aria-live="polite" aria-atomic="true">
            <div class="sala-02-texto-subtitulos">
              <p class="sala-subtitulo-actual"></p>
              <p class="sala-02-invitacion" hidden>La rendición fue firmada. Pero ¿qué se prometió realmente a sus habitantes?</p>
              ${leerVtt(vtt).map(({ texto }) => `<p class="sala-02-medida" aria-hidden="true">${texto}</p>`).join('')}
              <p class="sala-02-medida" aria-hidden="true">La rendición fue firmada. Pero ¿qué se prometió realmente a sus habitantes?</p>
            </div>
          </div>
          <div class="sala-02-acciones">
            <button class="sala-02-examinar" type="button" aria-haspopup="dialog" aria-controls="sala-02-introduccion" hidden>Examinar las Capitulaciones</button>
          </div>
        </div>
        <dialog class="sala-02-introduccion" id="sala-02-introduccion" aria-labelledby="sala-02-introduccion-titulo" aria-describedby="sala-02-lectura-nota">
          <h2 id="sala-02-introduccion-titulo">Las Capitulaciones de Granada</h2>
          <p id="sala-02-lectura-nota" class="sala-02-lectura-nota">Síntesis divulgativas modernas; no son citas literales del documento.</p>
          <div class="sala-02-paginas">
            <section class="sala-02-pagina" aria-labelledby="sala-02-fe-titulo">
              <p class="sala-02-pagina-tema">LA FE</p>
              <h3 id="sala-02-fe-titulo" tabindex="-1">La libertad religiosa</h3>
              <p>Las Capitulaciones establecían garantías para que los habitantes musulmanes de Granada pudieran conservar su religión, sus mezquitas y determinadas prácticas religiosas.</p>
              <p>Estas condiciones formaban parte del acuerdo de entrega de la ciudad. Sin embargo, su cumplimiento cambiaría profundamente en los años posteriores.</p>
            </section>
            <section class="sala-02-pagina" aria-labelledby="sala-02-bienes-titulo" hidden>
              <p class="sala-02-pagina-tema">LOS BIENES</p>
              <h3 id="sala-02-bienes-titulo" tabindex="-1">La protección de las personas y sus propiedades</h3>
              <p>El acuerdo contemplaba garantías para la seguridad de los habitantes y la conservación de sus casas, tierras y propiedades.</p>
              <p>La rendición debía evitar un asalto final a la ciudad y establecer las condiciones de su incorporación al dominio de los Reyes Católicos.</p>
            </section>
            <section class="sala-02-pagina" aria-labelledby="sala-02-costumbres-titulo" hidden>
              <p class="sala-02-pagina-tema">LAS COSTUMBRES</p>
              <h3 id="sala-02-costumbres-titulo" tabindex="-1">Una forma de vida bajo un nuevo poder</h3>
              <p>Las Capitulaciones incluían disposiciones relativas a las costumbres, las normas y ciertos aspectos de la organización de la comunidad musulmana.</p>
              <p>La convivencia prometida en el acuerdo entraría posteriormente en conflicto con las políticas de conversión religiosa y los cambios impuestos por las nuevas autoridades.</p>
            </section>
          </div>
          <div class="sala-02-paginacion">
            <button class="sala-02-anterior" type="button" disabled>Anterior</button>
            <span class="sala-02-pagina-indicador" aria-live="polite">I de III</span>
            <button class="sala-02-siguiente" type="button">Siguiente</button>
            <button class="sala-02-al-consejo" type="button" hidden>Continuar al consejo</button>
            <button class="sala-02-cerrar" type="button">Cerrar</button>
          </div>
        </dialog>
        <section class="sala-visita sala-02-visita" aria-labelledby="titulo-visita">
          <audio class="sala-medio" preload="metadata" src="${audio}"></audio>
          <div class="sala-visita-encabezado">
            <h2 id="titulo-visita">Visita guiada</h2>
            <p class="sala-estado" role="status">Sin iniciar</p>
          </div>
          <div class="sala-reproductor">
            <button class="sala-reproducir" type="button">Iniciar visita guiada</button>
            <button class="sala-repetir" type="button" disabled>Repetir desde el inicio</button>
            <button class="sala-silencio" type="button" aria-pressed="false">Silenciar</button>
            <button class="sala-control-subtitulos" type="button" aria-controls="subtitulos-sala" aria-expanded="true">Ocultar subtítulos</button>
            <label class="sala-progreso-etiqueta" for="progreso-visita">Posición de la narración</label>
            <div class="sala-barra">
              <span class="sala-tiempo-actual" aria-hidden="true">0:00</span>
              <input id="progreso-visita" class="sala-progreso" type="range" min="0" max="1" step="0.1" value="0" disabled aria-valuetext="0:00 de duración desconocida" />
              <span class="sala-tiempo-total" aria-hidden="true">--:--</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  `
}
