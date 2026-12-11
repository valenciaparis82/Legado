import './navegacion.css'

// Una sola definición de pestañas y estado activo para las vistas con cabecera
// principal. Las escenas conservan sus propias cabeceras inmersivas.
const destinos = [
  { id: 'inicio', texto: 'Inicio', ruta: '#/' },
  { id: 'salas', texto: 'Salas', ruta: '#/salas' },
  { id: 'explorar', texto: 'Colecciones', ruta: '#/colecciones' },
  { id: 'album', texto: 'Mi álbum', ruta: '#/album' },
]

export function crearNavegacion(activa) {
  return `<nav class="navegacion-principal" aria-label="Navegación principal">
    <ul class="navegacion">
      ${destinos.map(({ id, texto, ruta }) => `
        <li><a href="${ruta}"${id === activa ? ' aria-current="page"' : ''}>${texto}</a></li>`).join('')}
    </ul>
  </nav>`
}
