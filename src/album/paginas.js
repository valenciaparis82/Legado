import { biografiaIsabel } from './biografia-isabel.js'

const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

export function bloquesBiografia(biografia = biografiaIsabel) {
  const bloques = []
  if (biografia.entradilla || biografia.tituloInicial) {
    bloques.push({ tipo: 'titulo', capitulo: 0, texto: biografia.titulo })
    if (biografia.entradilla) bloques.push({ tipo: 'entradilla', capitulo: 0, texto: biografia.entradilla })
  }
  biografia.capitulos.forEach((capitulo, indice) => {
    bloques.push({ tipo: 'titulo', capitulo: indice, texto: biografia.provisional
      ? `INTRODUCCIÓN BIOGRÁFICA PROVISIONAL · ${capitulo.titulo}`
      : biografia.titulosLiterales ? capitulo.titulo : `CAPÍTULO ${romanos[indice]}. ${capitulo.titulo}` })
    capitulo.parrafos.forEach((texto, parrafo) => {
      if (capitulo.subtitulos?.[parrafo]) {
        bloques.push({ tipo: 'subtitulo', capitulo: indice, texto: capitulo.subtitulos[parrafo] })
      }
      bloques.push({
        tipo: parrafo === capitulo.parrafos.length - 1 && indice === biografia.capitulos.length - 1 && !biografia.provisional ? 'cierre' : 'parrafo',
        capitulo: indice,
        texto,
        enfasis: capitulo.enfasis?.[parrafo],
        cursivas: Boolean(biografia.cursivas && texto.includes('*')),
      })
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
    if (bloque.tipo === 'titulo' || bloque.tipo === 'titulo-fuentes' || bloque.tipo === 'subtitulo') {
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
  const etiquetas = { titulo: 'h3', 'titulo-fuentes': 'h3', subtitulo: 'h4', entradilla: 'p', parrafo: 'p', cierre: 'p', enlace: 'a' }
  const nodo = documento.createElement(etiquetas[bloque.tipo])
  nodo.className = `album-biografia-${bloque.tipo}`
  // El énfasis editorial se conserva incluso si el párrafo se parte entre
  // páginas: se calcula el tramo visible antes de crear nodos de texto seguros.
  const inicio = bloque.texto.split(' ').slice(0, pieza.inicio).join(' ').length + (pieza.inicio ? 1 : 0)
  const desde = bloque.enfasis ? bloque.texto.indexOf(bloque.enfasis) - inicio : -1
  const hasta = desde + (bloque.enfasis?.length ?? 0)
  if (bloque.cursivas) {
    // Los rangos se calculan sobre el párrafo completo: si una página parte
    // un título en cursiva, cada fragmento sigue dentro de <em>. Nunca se
    // interpreta el texto editorial como HTML.
    const original = bloque.texto
    const fin = inicio + texto.length
    let cursor = 0
    const agregar = (desde, hasta, cursiva = false) => {
      const recorte = original.slice(Math.max(inicio, desde), Math.min(fin, hasta))
      if (!recorte) return
      if (!cursiva) nodo.append(documento.createTextNode(recorte))
      else {
        const em = documento.createElement('em')
        em.textContent = recorte
        nodo.append(em)
      }
    }
    for (const marca of original.matchAll(/\*([^*]+)\*/g)) {
      agregar(cursor, marca.index)
      agregar(marca.index + 1, marca.index + marca[0].length - 1, true)
      cursor = marca.index + marca[0].length
    }
    agregar(cursor, original.length)
  } else if (desde < texto.length && hasta > 0) {
    const principio = Math.max(0, desde)
    const final = Math.min(texto.length, hasta)
    nodo.append(documento.createTextNode(texto.slice(0, principio)))
    const fuerte = documento.createElement('strong')
    fuerte.textContent = texto.slice(principio, final)
    nodo.append(fuerte, documento.createTextNode(texto.slice(final)))
  } else nodo.textContent = texto
  if (bloque.tipo === 'enlace') {
    nodo.href = bloque.url
    nodo.target = '_blank'
    nodo.rel = 'noopener noreferrer'
  }
  return nodo
}
