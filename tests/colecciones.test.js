import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import { colecciones, buscarColeccion } from '../src/colecciones/catalogo.js'
import { rarezas } from '../src/coleccion/rarezas.js'

test('cuatro colecciones temáticas con IDs de cartas compartidos, sin salas narrativas', () => {
  assert.equal(colecciones.length, 4)
  assert.deepEqual(colecciones.map(({ titulo }) => titulo), [
    'La Monarquía Hispánica', 'Grandes guerreros',
    'Mujeres que hicieron historia', 'Arte, ciencia y pensamiento',
  ])
  assert.ok(colecciones.every((coleccion) => !('salas' in coleccion)))
  assert.deepEqual(colecciones[0].cartas, ['isabel-i', 'boabdil', 'colon'])
  assert.deepEqual(colecciones[1].cartas, ['gran-capitan'])
  assert.deepEqual(colecciones[2].cartas, ['isabel-i'])
  assert.deepEqual(colecciones[3].cartas, ['quevedo'])
  assert.ok(colecciones.every(({ posiciones }) => posiciones === 8))
  assert.equal(buscarColeccion('desconocida'), undefined)
  assert.deepEqual(Object.keys(rarezas), ['MÍTICA', 'ÉPICA', 'LEGENDARIA'])
  const coleccionesCss = readFileSync(new URL('../src/colecciones/colecciones.css', import.meta.url), 'utf8')
  assert.match(coleccionesCss, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/)
  assert.match(coleccionesCss, /\.colecciones-ilustracion\s*\{[^}]*height: 17rem/)
  assert.match(coleccionesCss, /linear-gradient\(to bottom, #0b2232eb 0%, #0b223280 8%, transparent 19%\)/)
  assert.doesNotMatch(coleccionesCss, /filter: brightness|opacity: 0\./)
  assert.match(coleccionesCss, /\.colecciones-ilustracion img\s*\{[^}]*object-position: center top/)
  assert.match(coleccionesCss, /@media \(max-width: 760px\)[\s\S]*object-fit: contain/)
  assert.match(coleccionesCss, /@media \(max-width: 760px\)/)
  const css = readFileSync(new URL('../src/album/album.css', import.meta.url), 'utf8')
  assert.match(css, /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/)
  assert.match(css, /\.album-detalle-mitica/)
  assert.match(css, /\.album-pieza-mitica\s*\{\s*background: radial-gradient\([^;]+\);\s*\}/)
  assert.doesNotMatch(css.match(/\.album-pieza-mitica\s*\{[^}]+\}/)?.[0] ?? '', /#102638/)
})

test('cuatro portadas enlazan solo a álbumes; Cartagena se anuncia solo como sala', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearColecciones } = await vite.ssrLoadModule('/src/colecciones/colecciones.js')
    const html = crearColecciones()
    assert.match(html, /href="#\/colecciones" aria-current="page">Colecciones/)
    assert.match(html, /href="#\/salas">Salas/)
    assert.doesNotMatch(html.split('</header>')[1], /href="#\/salas"|href="#\/prologo\//)
    assert.doesNotMatch(html, /Blas de Lezo|Cartagena de Indias|colecciones-proximamente/)
    assert.match(html, /Boabdil figura por el contexto de Granada, no como monarca/)
    assert.equal((html.match(/class="colecciones-area"/g) ?? []).length, 4)
    assert.equal((html.match(/class="colecciones-ilustracion"/g) ?? []).length, 4)
    for (const { id } of colecciones) {
      assert.match(html, new RegExp(`href="#/colecciones/${id}"`))
      assert.match(html, new RegExp(`src="[^"]*${id}\\.webp"`))
    }
    assert.equal((html.match(/width="1672" height="941"/g) ?? []).length, 4)
    assert.doesNotMatch(html, /href="[^"]*blas|href="#\/prologo\/sala-03"|href="#\/album\?carta=/)
    const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
    assert.match(main, /crearNavegacion\('inicio'\)/)
    assert.match(main, /rutaColecciones \? crearColecciones\(\)/)
    assert.match(main, /coleccion \? crearAlbum\('', coleccion.id\)/)
  } finally {
    await vite.close()
  }
})
