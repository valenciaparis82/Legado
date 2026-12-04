import './explorador.css'
import reyes from '../../images/prologo/escena-01/prologo-01-reyes-catolicos.png'
import { crearNavegacion } from '../navegacion.js'

// Esta portada enumera recorridos narrativos, no álbumes ni cartas.
// Por ahora solo existe el recorrido que reúne las dos salas ya publicadas.
export function crearRecorridos() {
  return `
    <div class="explorador">
      <header class="explorador-cabecera">
        <a class="explorador-marca" href="#/" aria-label="Ir a la portada de LEGADO">LEGADO</a>
        ${crearNavegacion('salas')}
      </header>
      <main class="explorador-contenido">
        <section class="explorador-apertura" aria-labelledby="titulo-recorridos">
          <p>Archivo de experiencias</p>
          <h1 id="titulo-recorridos" tabindex="-1">Recorridos históricos</h1>
          <span class="explorador-ornamento" aria-hidden="true">✦</span>
          <p class="explorador-introduccion">Experiencias narrativas organizadas en salas.</p>
        </section>
        <section class="explorador-lista" aria-label="Recorridos disponibles">
          <a class="explorador-sala" href="#/recorridos/monarquia-hispanica">
            <span class="explorador-sala-imagen"><img src="${reyes}" alt="" /></span>
            <span class="explorador-sala-contenido">
              <span class="explorador-sala-numero">RECORRIDO HISTÓRICO</span>
              <span class="explorador-sala-titulo">La Monarquía Hispánica</span>
              <span class="explorador-sala-subtitulo">Dos salas disponibles: Los Reyes Católicos y La conquista de Granada.</span>
              <span class="explorador-sala-accion">Explorar las salas <span aria-hidden="true">→</span></span>
            </span>
          </a>
        </section>
      </main>
    </div>
  `
}
