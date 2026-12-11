import './explorador.css'
import reyes from '../../images/prologo/escena-01/prologo-01-reyes-catolicos.png'
import granada from '../../images/sala-02/granada-1491.png'
import { salas } from './catalogo.js'
import { estadoDeSala } from './progreso.js'
import { crearNavegacion } from '../navegacion.js'

const imagenes = { reyes, granada }

const etiquetasEstado = {
  bloqueada: 'Bloqueada',
  descubierta: 'Descubierta',
  completada: 'Completada',
}

function tarjetaSala(sala, estado) {
  const contenido = `
    ${sala.imagen ? `<span class="explorador-sala-imagen">
      <img src="${imagenes[sala.imagen]}" alt="" />
    </span>` : ''}
    <span class="explorador-sala-contenido">
      <span class="explorador-sala-numero">${sala.numero}</span>
      ${sala.disponible === false ? '' : `<span class="explorador-sala-estado explorador-sala-estado--${estado}">${etiquetasEstado[estado]}</span>`}
      <span class="explorador-sala-titulo">${sala.titulo}</span>
      <span class="explorador-sala-subtitulo">${sala.subtitulo}</span>
      ${sala.disponible === false
        ? '<span class="explorador-sala-aviso">Próximamente</span>'
        : '<span class="explorador-sala-accion">Entrar en la sala <span aria-hidden="true">→</span></span>'}
    </span>
  `

  // Una sala sin experiencia no aparenta ser un enlace: así no hay destinos
  // vacíos ni controles que prometan una interacción inexistente.
  return sala.disponible === false
    ? `<article class="explorador-sala explorador-sala--preparacion">${contenido}</article>`
    : `<a class="explorador-sala" href="${sala.ruta}">${contenido}</a>`
}

export function crearExplorador(almacen = window.localStorage) {
  let errorDeProgreso = false
  const tarjetas = salas.map((sala) => {
    if (sala.disponible === false) return tarjetaSala(sala)
    try {
      return tarjetaSala(sala, estadoDeSala(sala, almacen))
    } catch {
      // Un dato local dañado no debe ocultar las salas ni impedir visitarlas.
      errorDeProgreso = true
      return tarjetaSala(sala, sala.estadoInicial)
    }
  }).join('')

  return `
    <div class="explorador">
      <header class="explorador-cabecera">
        <a class="explorador-marca" href="#/" aria-label="Ir a la portada de LEGADO">LEGADO</a>
        ${crearNavegacion('salas')}
      </header>
      <main class="explorador-contenido">
        <section class="explorador-apertura" aria-labelledby="titulo-explorador">
          <p>Archivo de experiencias</p>
          <h1 id="titulo-explorador" tabindex="-1">Las salas de la historia</h1>
          <span class="explorador-ornamento" aria-hidden="true">✦</span>
          <p class="explorador-introduccion">Recorre los episodios, personajes y decisiones que dejaron su huella en nuestra historia.</p>
        </section>
        <section class="explorador-lista" aria-label="Salas de la historia">
          ${errorDeProgreso
            ? '<p class="explorador-error" role="alert">No se pudo leer el progreso de este navegador. Las salas siguen disponibles, pero su estado puede no estar actualizado.</p>'
            : ''}
          ${tarjetas}
        </section>
      </main>
    </div>
  `
}
