import './colecciones.css'
import { colecciones, vistaPreviaBlas } from './catalogo.js'

// Vite convierte las rutas de los PNG aportados en URL válidas también para el build.
// El ID relaciona cada colección con su recurso sin duplicar rutas en el catálogo.
const ilustraciones = import.meta.glob('../../images/colecciones/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})

// Describimos lo visible sin identificar figuras o instrumentos como fuentes históricas.
const descripciones = {
  'monarquia-hispanica': 'Recreación artística de dos figuras ante una ciudad amurallada al atardecer.',
  'grandes-guerreros': 'Recreación artística de un ejército con armaduras y estandartes en un paisaje.',
  'mujeres-historia': 'Recreación artística de tres mujeres en una estancia con libros y una ventana.',
  'arte-ciencia-pensamiento': 'Recreación artística de un gabinete con libros, mapas e instrumentos de estudio.',
}

export function crearColecciones() {
  return `
    <div class="colecciones">
      <header class="colecciones-cabecera">
        <a href="#/" aria-label="Ir al inicio de LEGADO">LEGADO</a>
        <a href="#/album">Mi álbum</a>
      </header>
      <main class="colecciones-contenido">
        <div class="colecciones-apertura">
          <p>LEGADO · ARCHIVO DE COLECCIONES</p>
          <h1 tabindex="-1">Colecciones temáticas</h1>
          <p>Cuatro recorridos para explorar el museo.</p>
        </div>
        <div class="colecciones-lista">
          ${colecciones.map((coleccion, indice) => {
            const imagen = ilustraciones[`../../images/colecciones/${coleccion.id}.png`]
            return `
            <section class="colecciones-area" aria-labelledby="coleccion-${coleccion.id}">
              <div class="colecciones-texto">
                <span class="colecciones-numero">COLECCIÓN ${String(indice + 1).padStart(2, '0')}</span>
                <h2 id="coleccion-${coleccion.id}"><a href="#/colecciones/${coleccion.id}">${coleccion.titulo} <span aria-hidden="true">→</span></a></h2>
                <p class="colecciones-descripcion">${coleccion.descripcion}</p>
                ${coleccion.salas ? `
                  <a class="colecciones-salas" href="#/salas">Explorar las salas 01 y 02 <span aria-hidden="true">→</span></a>` : ''}
                ${coleccion.id === 'grandes-guerreros' ? `
                  <article class="colecciones-futura">
                    <p>${vistaPreviaBlas.titulo} · ${vistaPreviaBlas.protagonista} · ${vistaPreviaBlas.estado}</p>
                  </article>` : ''}
              </div>
              ${imagen ? `<figure class="colecciones-ilustracion">
                <img src="${imagen}" alt="${descripciones[coleccion.id]}" loading="lazy" width="1672" height="941" />
              </figure>` : ''}
            </section>`
          }).join('')}
        </div>
      </main>
    </div>`
}
