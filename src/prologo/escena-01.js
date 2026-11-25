import './escena-01.css'
import retrato from '../../images/prologo/escena-01/prologo-01-reyes-catolicos.png'
import mapa from '../../images/prologo/escena-01/prologo-01-mapa-iberia-1479.png'
import { territorios } from './territorios.js'
import audio from '../../audio/prologo/escena-01/prologo-01-narracion-es.mp3'
import vtt from '../../audio/prologo/escena-01/prologo-01-narracion-es.vtt?raw'
import { guion } from './guion.js'
import { iniciarSala01 as iniciarInteracciones } from './interacciones.js'
import { leerVtt } from './sincronizacion.js'

export function iniciarSala01(contenedor, alCompletar) {
  return iniciarInteracciones(contenedor, leerVtt(vtt), alCompletar)
}

export function crearSala01() {
  const contenido = guion.map((parrafo) => `<p>${parrafo}</p>`).join('')
  const opciones = territorios.map((territorio, indice) => `
    <li><button class="territorio" type="button" data-territorio="${territorio.id}"
      aria-pressed="${indice === 0}">${territorio.nombre}</button></li>
  `).join('')

  return `
    <div class="sala-01">
      <header class="sala-cabecera">
        <a class="sala-marca" href="#/">LEGADO</a>
        <span class="sala-indicador">PRÓLOGO · SALA 01</span>
        <a class="sala-volver" href="#/">Volver a la portada</a>
      </header>
      <main class="sala-contenido">
        <div class="sala-apertura">
          <div>
            <p class="sala-sobretitulo">Una historia por descubrir</p>
            <h1 tabindex="-1">Dos coronas, un destino</h1>
          </div>
          <p class="sala-fecha" aria-label="Año 1479">1479</p>
        </div>

        <section class="sala-escenario" aria-label="Escenario de la visita guiada">
          <div class="sala-galeria" data-momento="equilibrio">
            <figure class="sala-retrato">
              <img src="${retrato}" alt="Recreación artística de Isabel I de Castilla y Fernando II de Aragón; no es un retrato documental." />
              <figcaption>Isabel y Fernando · recreación artística; procedencia visual por confirmar.</figcaption>
            </figure>
            <figure class="sala-cartografia">
              <img src="${mapa}" alt="Ilustración orientativa de la península ibérica con áreas coloreadas. Los límites representados no están verificados cartográficamente; consulta la leyenda para obtener información histórica." />
              <figcaption>Mapa ilustrativo: fronteras no verificadas. Explora los territorios debajo.</figcaption>
            </figure>
          </div>
          <div class="sala-subtitulos" id="subtitulos-sala" aria-label="Subtítulo actual" aria-live="polite" aria-atomic="true">
            <p class="sala-subtitulo-actual"></p>
          </div>
          <section class="sala-visita" aria-labelledby="titulo-visita">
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
        </section>

        <section class="sala-exploracion" aria-labelledby="titulo-mapa">
          <div class="sala-seccion-encabezado">
            <p class="sala-numero">01 / EL TERRITORIO</p>
            <h2 id="titulo-mapa">Una península, distintos reinos</h2>
          </div>
          <div class="sala-exploracion-contenido">
            <div class="sala-leyenda">
              <h3>Explora los territorios</h3>
              <ul aria-label="Territorios de la península ibérica en 1479">${opciones}</ul>
            </div>
            <section class="sala-ficha" aria-live="polite" aria-atomic="true" aria-labelledby="ficha-nombre">
              <p class="sala-ficha-etiqueta">CONTEXTO HISTÓRICO · 1479</p>
              <h3 id="ficha-nombre"></h3>
              <p class="sala-ficha-situacion"></p>
              <p class="sala-ficha-explicacion"></p>
              <p class="sala-ficha-relacion"></p>
              <a class="sala-ficha-fuente" href="#" target="_blank" rel="noopener noreferrer">Consultar fuente histórica (abre una nueva pestaña)</a>
            </section>
          </div>
        </section>

        <section class="sala-narracion" aria-labelledby="titulo-narracion">
          <div class="sala-seccion-encabezado">
            <p class="sala-numero">02 / LA HISTORIA</p>
            <h2 id="titulo-narracion">La unión de dos coronas</h2>
          </div>
          <div class="sala-texto">${contenido}</div>
          <aside class="sala-nota">
            La unión fue dinástica: Castilla y Aragón conservaron sus instituciones.
            Portugal, Navarra y Granada no formaban parte de esa unión en 1479.
          </aside>
        </section>
        <section class="sala-controles" aria-label="Controles y navegación de la sala">
          <p class="sala-audiodescripcion">Audiodescripción: pista pendiente de incorporar. Transcripción completa disponible arriba.</p>
          <div class="sala-navegacion">
            <a href="#/">Volver a la portada</a>
          </div>
        </section>
      </main>
      <aside class="sala-aviso-cierre" aria-label="Cierre del prólogo" hidden>
        <svg class="sala-aviso-ornamento" viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M32 26V7m0 15c-7 0-11-4-11-10 6 0 10 3 11 10Zm0 0c7 0 11-4 11-10-6 0-10 3-11 10ZM18 24c-6 1-10-2-12-7 5-1 9 1 12 7Zm28 0c6 1 10-2 12-7-5-1-9 1-12 7Z"/>
        </svg>
        <p class="sala-aviso-titulo" role="status">Tu viaje acaba de comenzar</p>
        <p class="sala-aviso-texto">Sigue explorando o concluye el prólogo para descubrir tu primer legado</p>
        <button class="sala-concluir" type="button" disabled>Concluir prólogo</button>
        <a class="sala-album-fin" href="#/album?carta=isabel-i" hidden>Ver en mi álbum</a>
        <a class="sala-continuar-fin" href="#/prologo/sala-02" hidden>Continuar la historia</a>
        <p class="sala-concluir-error" role="alert" hidden>No se pudo guardar la carta. Comprueba el almacenamiento local y vuelve a intentarlo.</p>
      </aside>
    </div>
  `
}
