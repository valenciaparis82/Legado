import { biografiaIsabel } from './biografia-isabel.js'

const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

export function bloquesBiografia(biografia = biografiaIsabel) {
  const bloques = []
  if (biografia.entradilla) {
    bloques.push({ tipo: 'titulo', capitulo: 0, texto: biografia.titulo })
    bloques.push({ tipo: 'entradilla', capitulo: 0, texto: biografia.entradilla })
  }
  biografia.capitulos.forEach((capitulo, indice) => {
    bloques.push({ tipo: 'titulo', capitulo: indice, texto: biografia.provisional
      ? `INTRODUCCIÓN BIOGRÁFICA PROVISIONAL · ${capitulo.titulo}`
      : biografia.titulosLiterales ? capitulo.titulo : `CAPÍTULO ${romanos[indice]}. ${capitulo.titulo}` })
    capitulo.parrafos.forEach((texto, parrafo) => {
      bloques.push({ tipo: parrafo === capitulo.parrafos.length - 1 && indice === 6 && !biografia.provisional ? 'cierre' : 'parrafo', capitulo: indice, texto })
    })
  })
  const fuentes = biografia.capitulos.length
  bloques.push({ tipo: 'titulo-fuentes', capitulo: fuentes, texto: 'FUENTES HISTÓRICAS DE REFERENCIA' })
  biografia.fuentes.forEach(({ nombre, url }) => bloques.push({ tipo: 'enlace', capitulo: fuentes, texto: nombre, url }))
  bloques.push({ tipo: 'parrafo', capitulo: fuentes, texto: biografia.notaFuentes })
  return bloques
}

// "cabe" recibe una página tentativa y mide su alto en el DOM (o en un
// simulador para las pruebas). No hay presupuestos de caracteres por página.
export function paginarBloques(bloques, cabe) {
  const paginas = []
  let pagina = []
  const cerrar = () => {
    if (pagina.length) paginas.push(pagina)
    pagina = []
  }

  bloques.forEach((bloque, indice) => {
    if (bloque.tipo === 'titulo' || bloque.tipo === 'titulo-fuentes') {
      const siguiente = bloques[indice + 1]
      const muestra = siguiente?.tipo === 'enlace'
        ? [{ indice: indice + 1, inicio: 0, fin: 0 }]
        : siguiente ? [{ indice: indice + 1, inicio: 0, fin: 1 }] : []
      const titulo = { indice, inicio: 0, fin: 0 }
      // Evitar que un título quede solo al pie de una página.
      if (pagina.length && !cabe([...pagina, titulo, ...muestra])) cerrar()
      pagina.push(titulo)
      return
    }

    if (bloque.tipo === 'enlace') {
      const pieza = { indice, inicio: 0, fin: 0 }
      if (pagina.length && !cabe([...pagina, pieza]) &&
        bloques[pagina.at(-1).indice].tipo !== 'titulo-fuentes') cerrar()
      pagina.push(pieza)
      return
    }

    const palabras = bloque.texto.split(' ')
    let inicio = 0
    while (inicio < palabras.length) {
      const pieza = (fin) => ({ indice, inicio, fin })
      if (cabe([...pagina, pieza(palabras.length)])) {
        pagina.push(pieza(palabras.length))
        break
      }
      // Buscar el máximo fragmento que cabe, por palabras, según la altura
      // realmente medida. Un capítulo puede continuar en páginas posteriores.
      let izquierda = inicio + 1
      let derecha = palabras.length
      let limite = inicio
      while (izquierda <= derecha) {
        const medio = Math.floor((izquierda + derecha) / 2)
        if (cabe([...pagina, pieza(medio)])) {
          limite = medio
          izquierda = medio + 1
        } else derecha = medio - 1
      }
      if (limite === inicio && pagina.length && pagina.at(-1).indice !== indice - 1) {
        cerrar()
        continue
      }
      // Si ni una palabra entra (zoom extremo), la página permite scroll
      // interior; avanzar siempre impide bucles y nunca se pierde contenido.
      const fin = limite > inicio ? limite : inicio + 1
      pagina.push(pieza(fin))
      inicio = fin
      cerrar()
    }
  })
  cerrar()
  return paginas
}

export function crearNodoBloque(bloque, pieza, documento = document) {
  const texto = pieza.fin ? bloque.texto.split(' ').slice(pieza.inicio, pieza.fin).join(' ') : bloque.texto
  const etiquetas = { titulo: 'h3', 'titulo-fuentes': 'h3', entradilla: 'p', parrafo: 'p', cierre: 'p', enlace: 'a' }
  const nodo = documento.createElement(etiquetas[bloque.tipo])
  nodo.className = `album-biografia-${bloque.tipo}`
  nodo.textContent = texto
  if (bloque.tipo === 'enlace') {
    nodo.href = bloque.url
    nodo.target = '_blank'
    nodo.rel = 'noopener noreferrer'
  }
  return nodo
}
