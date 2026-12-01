import test from 'node:test'
import assert from 'node:assert/strict'
import { biografiaIsabel } from '../src/album/biografia-isabel.js'
import { biografiaBoabdil } from '../src/album/biografia-boabdil.js'
import { biografiaGranCapitan } from '../src/album/biografia-gran-capitan.js'
import { biografiaQuevedo } from '../src/album/biografia-quevedo.js'
import { bloquesBiografia, crearNodoBloque, paginarBloques } from '../src/album/paginas.js'

const bloques = bloquesBiografia()

function reconstruir(paginas) {
  return bloques.map((bloque, indice) => paginas.flat()
    .filter((pieza) => pieza.indice === indice)
    .map((pieza) => pieza.fin
      ? bloque.texto.split(' ').slice(pieza.inicio, pieza.fin).join(' ')
      : bloque.texto)
    .join(bloque.tipo === 'parrafo' || bloque.tipo === 'cierre' ? ' ' : ''))
}

test('la biografía aportada contiene los siete capítulos ordenados y sus fuentes', () => {
  assert.equal(biografiaIsabel.capitulos.length, 7)
  assert.deepEqual(biografiaIsabel.capitulos.map((c) => c.titulo), [
    'La infanta que no estaba destinada a reinar',
    'Un matrimonio que cambió la península',
    'Una reina decidida a transformar su reino',
    '1492: el año que cambió la historia',
    'La fe y las sombras del poder',
    'Los últimos años de la reina',
    'El legado de Isabel',
  ])
  assert.match(biografiaIsabel.capitulos[5].parrafos.join(' '), /Su codicilo reclamaba/)
  assert.equal(biografiaIsabel.capitulos[6].parrafos.at(-1),
    'Conocer a Isabel es descubrir cómo las decisiones de una persona pueden transformar el destino de millones.')
  assert.deepEqual(biografiaIsabel.fuentes.map((f) => new URL(f.url).protocol), ['https:', 'https:', 'https:'])
})

test('la paginación conserva cada palabra, título y enlace sin páginas vacías', () => {
  for (const espacio of [45, 85, 160, 1000]) {
    // Simula espacio medible; en navegador la función recibe scrollHeight.
    const cabe = (piezas) => piezas.reduce((total, pieza) =>
      total + (pieza.fin ? pieza.fin - pieza.inicio : 8) + 4, 0) <= espacio
    const paginas = paginarBloques(bloques, cabe)
    assert.ok(paginas.length >= 1)
    assert.ok(paginas.every((pagina) => pagina.length > 0))
    assert.deepEqual(reconstruir(paginas), bloques.map((bloque) => bloque.texto))
    assert.equal(paginas.flat().filter((pieza) => bloques[pieza.indice].tipo === 'titulo').length, 7)
    assert.equal(paginas.flat().filter((pieza) => bloques[pieza.indice].tipo === 'enlace').length, 3)
  }
})

test('un párrafo largo puede continuar en varias páginas sin cortar palabras', () => {
  const paginas = paginarBloques([
    { tipo: 'titulo', texto: 'CAPÍTULO I. Comienzo' },
    { tipo: 'parrafo', texto: Array.from({ length: 32 }, (_, n) => `palabra${n}`).join(' ') },
  ], (piezas) => piezas.reduce((total, pieza) => total + (pieza.fin ? pieza.fin - pieza.inicio : 3), 0) <= 6)
  assert.ok(paginas.length > 3)
  assert.equal(paginas[0].length > 1, true)
  assert.equal(paginas.flat().filter((pieza) => pieza.indice === 1).map(
    ({ inicio, fin }) => Array.from({ length: fin - inicio }, (_, j) => `palabra${inicio + j}`).join(' '),
  ).join(' '), Array.from({ length: 32 }, (_, n) => `palabra${n}`).join(' '))
})

test('Boabdil conserva título, entradilla, siete capítulos y cierre, sin texto provisional', () => {
  assert.equal(biografiaBoabdil.titulo, 'BOABDIL — EL REY QUE PERDIÓ GRANADA')
  assert.equal(biografiaBoabdil.entradilla,
    'Una corona disputada. Un reino dividido. Una conquista que cambió la historia de España.')
  assert.deepEqual(biografiaBoabdil.capitulos.map((c) => c.titulo), [
    'CAPÍTULO I — EL HEREDERO DE UN REINO AMENAZADO',
    'CAPÍTULO II — LA REBELIÓN CONTRA SU PADRE',
    'CAPÍTULO III — LUCENA: LA DERROTA DEL SULTÁN',
    'CAPÍTULO IV — LA OFENSIVA DE LOS REYES CATÓLICOS',
    'CAPÍTULO V — LAS CAPITULACIONES: EL FINAL DEL PODER NAZARÍ',
    'CAPÍTULO VI — DE SULTÁN A EXILIADO',
    'CAPÍTULO VII — EL JUICIO DE LA HISTORIA',
  ])
  assert.deepEqual(biografiaBoabdil.capitulos.map((c) => c.parrafos.length),
    [9, 10, 13, 13, 18, 14, 14])
  assert.equal(biografiaBoabdil.capitulos[6].parrafos.at(-1),
    'Boabdil perdió su corona. Isabel y Fernando conquistaron Granada. Y el año 1492 quedó inscrito para siempre en la historia de España.')
  assert.ok(biografiaBoabdil.fuentes.every((f) => new URL(f.url).protocol === 'https:'))
  const piezas = bloquesBiografia(biografiaBoabdil)
  assert.deepEqual(piezas.slice(0, 3).map(({ tipo, texto }) => [tipo, texto]), [
    ['titulo', biografiaBoabdil.titulo],
    ['entradilla', biografiaBoabdil.entradilla],
    ['titulo', biografiaBoabdil.capitulos[0].titulo],
  ])
  assert.equal(piezas.filter(({ tipo }) => tipo === 'titulo').length, 8)
  assert.equal(piezas.filter(({ tipo }) => tipo === 'cierre').length, 1)
  assert.doesNotMatch(piezas.map(({ texto }) => texto).join(' '), /provisional/i)
})

test('la paginación de Boabdil reconstruye todos los bloques y conserva fuentes aparte', () => {
  const piezas = bloquesBiografia(biografiaBoabdil)
  for (const espacio of [45, 85, 160, 1000]) {
    const paginas = paginarBloques(piezas, (pagina) => pagina.reduce((total, pieza) =>
      total + (pieza.fin ? pieza.fin - pieza.inicio : 8) + 4, 0) <= espacio)
    assert.ok(paginas.length > 1)
    assert.ok(paginas.every((pagina) => pagina.length))
    assert.deepEqual(piezas.map((bloque, indice) => paginas.flat()
      .filter((pieza) => pieza.indice === indice)
      .map((pieza) => pieza.fin
        ? bloque.texto.split(' ').slice(pieza.inicio, pieza.fin).join(' ')
        : bloque.texto)
      .join(['parrafo', 'entradilla', 'cierre'].includes(bloque.tipo) ? ' ' : '')),
    piezas.map((bloque) => bloque.texto))
    assert.equal(paginas.flat().filter(({ indice }) => piezas[indice].tipo === 'enlace').length, 2)
    assert.equal(paginas.flat().filter(({ indice }) => piezas[indice].tipo === 'titulo-fuentes').length, 1)
  }
})

test('el texto aprobado del Gran Capitán conserva seis capítulos, subtítulos y tradición diferenciada', () => {
  const bio = biografiaGranCapitan
  assert.equal(bio.capitulos.length, 6)
  assert.deepEqual(bio.capitulos.map(({ titulo }) => titulo), [
    'CAPÍTULO I — UN NOBLE DESTINADO A LAS ARMAS',
    'CAPÍTULO II — BAJO LAS MURALLAS DE GRANADA',
    'CAPÍTULO III — ITALIA: LA PRUEBA DEL FUEGO',
    'CAPÍTULO IV — EL ARTE DE VENCER',
    'CAPÍTULO V — LAS CUENTAS DEL GRAN CAPITÁN',
    'CAPÍTULO VI — LA GLORIA Y EL LEGADO',
  ])
  const piezas = bloquesBiografia(bio)
  assert.deepEqual(piezas.filter(({ tipo }) => tipo === 'subtitulo').map(({ texto }) => texto), [
    'Ceriñola: la fuerza de una posición bien elegida',
    'Garellano: vencer cuando el enemigo no lo espera',
    'Una respuesta que se convirtió en leyenda',
    '¿Qué hizo verdaderamente grande al Gran Capitán?',
  ])
  assert.match(piezas.map(({ texto }) => texto).join(' '), /No existe una base suficiente para considerar auténtica/)
  assert.equal(piezas.filter(({ tipo }) => tipo === 'cierre').length, 1)
  assert.equal(piezas.find(({ enfasis }) => enfasis === 'el Gran Capitán')?.texto,
    'Por eso la historia lo recuerda como el Gran Capitán.')
  assert.ok(bio.fuentes.every(({ url }) => new URL(url).protocol === 'https:'))
})

test('el lector reconstruye íntegros todos los bloques del Gran Capitán en varias capacidades', () => {
  const piezas = bloquesBiografia(biografiaGranCapitan)
  for (const espacio of [45, 85, 160, 1000]) {
    const paginas = paginarBloques(piezas, (pagina) => pagina.reduce((total, pieza) =>
      total + (pieza.fin ? pieza.fin - pieza.inicio : 8) + 4, 0) <= espacio)
    assert.ok(paginas.length > 1)
    assert.ok(paginas.every((pagina) => pagina.length))
    assert.deepEqual(piezas.map((bloque, indice) => paginas.flat()
      .filter((pieza) => pieza.indice === indice)
      .map((pieza) => pieza.fin
        ? bloque.texto.split(' ').slice(pieza.inicio, pieza.fin).join(' ')
        : bloque.texto)
      .join(['parrafo', 'entradilla', 'cierre'].includes(bloque.tipo) ? ' ' : '')),
    piezas.map(({ texto }) => texto))
    assert.equal(paginas.flat().filter(({ indice }) => piezas[indice].tipo === 'subtitulo').length, 4)
    assert.equal(paginas.flat().filter(({ indice }) => piezas[indice].tipo === 'enlace').length, 1)
  }
})

test('Quevedo conserva los seis capítulos, cada párrafo, las cursivas y el cierre editorial', () => {
  const bio = biografiaQuevedo
  assert.equal(bio.titulo, 'Francisco de Quevedo — El hombre que convirtió las palabras en armas')
  assert.deepEqual(bio.capitulos.map(({ titulo }) => titulo), [
    'Capítulo I. Un niño entre los secretos de palacio (1580–1600)',
    'Capítulo II. El nacimiento de una lengua afilada (1601–1612)',
    'Capítulo III. El escritor que entró en el juego del poder (1613–1621)',
    'Capítulo IV. Entre la gloria literaria y las contradicciones (1622–1638)',
    'Capítulo V. El silencio de San Marcos (1639–1643)',
    'Capítulo VI. La última palabra (1643–1645)',
  ])
  assert.deepEqual(bio.capitulos.map(({ parrafos }) => parrafos.length), [11, 18, 15, 16, 16, 20])
  assert.match(bio.capitulos[1].parrafos.join(' '), /\*Historia de la vida del Buscón\*|\*Sueños\*/)
  assert.ok(bio.capitulos[0].parrafos[0].startsWith('Madrid, 1580. España se encontraba...'.replace('...', '')))
  assert.equal(bio.capitulos[5].parrafos.at(-1), 'Porque algunas espadas conquistan territorios. Pero ciertas plumas conquistan siglos.')
  assert.deepEqual(bio.fuentes.map(({ url }) => new URL(url).pathname), [
    '/portales/francisco_de_quevedo/vida_y_obra/',
    '/portales/francisco_de_quevedo/cronologia/',
  ])
  const piezas = bloquesBiografia(bio)
  assert.equal(piezas[0].texto, bio.titulo)
  assert.equal(piezas.filter(({ tipo }) => tipo === 'titulo').length, 7)
  assert.equal(piezas.filter(({ tipo }) => tipo === 'cierre').length, 1)
  for (const espacio of [45, 85, 160, 1000]) {
    const paginas = paginarBloques(piezas, (pagina) => pagina.reduce((total, pieza) =>
      total + (pieza.fin ? pieza.fin - pieza.inicio : 8) + 4, 0) <= espacio)
    assert.ok(paginas.length > 1)
    assert.ok(paginas.every((pagina) => pagina.length))
    assert.deepEqual(piezas.map((bloque, indice) => paginas.flat()
      .filter((pieza) => pieza.indice === indice)
      .map((pieza) => pieza.fin
        ? bloque.texto.split(' ').slice(pieza.inicio, pieza.fin).join(' ')
        : bloque.texto)
      .join(['parrafo', 'cierre'].includes(bloque.tipo) ? ' ' : '')),
    piezas.map(({ texto }) => texto))
  }
})

test('la cursiva de un título largo continúa al cambiar de página sin interpretar HTML', () => {
  const texto = 'También escribió *Historia de la vida del Buscón*, protagonizada por Pablos.'
  const bloque = { tipo: 'parrafo', texto, cursivas: true }
  const documento = {
    createElement: (tag) => ({ tag, children: [], append(...hijos) { this.children.push(...hijos) }, set textContent(texto) { this.children = [{ texto }] } }),
    createTextNode: (texto) => ({ texto }),
  }
  const paginas = paginarBloques([bloque], ([...piezas]) =>
    piezas.reduce((suma, pieza) => suma + pieza.fin - pieza.inicio, 0) <= 3)
  const nodos = paginas.flat().map((pieza) => crearNodoBloque(bloque, pieza, documento))
  const caracteres = nodos.map((nodo) => nodo.children.map(({ texto, children }) =>
    texto ?? children.map(({ texto }) => texto).join('')).join('')).join(' ')
  assert.equal(caracteres, texto.replaceAll('*', ''))
  assert.deepEqual(nodos.flatMap((nodo) => nodo.children.filter(({ tag }) => tag === 'em').map(({ children }) => children[0].texto))
    .join(' '), 'Historia de la vida del Buscón')
  assert.equal(nodos.flatMap((nodo) => nodo.children).some(({ tag }) => tag === 'strong'), false)
  const noInterpretado = crearNodoBloque({ tipo: 'parrafo', texto: '*<script>alert(1)</script>*', cursivas: true },
    { indice: 0, inicio: 0, fin: 1 }, documento)
  assert.equal(noInterpretado.children[0].tag, 'em')
  assert.equal(noInterpretado.children[0].children[0].texto, '<script>alert(1)</script>')
})
