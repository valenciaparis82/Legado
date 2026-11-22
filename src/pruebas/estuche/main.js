import { crearEstuche, iniciarEstuche } from '../../estuche/estuche.js'

const raiz = document.querySelector('#estuche-prueba')
raiz.querySelector('#estuche-montaje').innerHTML = crearEstuche('isabel-i', true)
iniciarEstuche(raiz, {
  id: 'isabel-i',
  modoPrueba: true,
  alAlbum: (id) => { window.location.assign(`/#/album?carta=${encodeURIComponent(id)}`) },
})
