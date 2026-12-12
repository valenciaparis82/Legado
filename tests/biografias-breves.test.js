import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { biografiasBreves } from '../src/album/biografias-breves.js'
import { cartas } from '../src/coleccion/catalogo.js'

test('cada ficha breve contiene la historia completa en tres párrafos sin inventar una carta para Blas', () => {
  assert.deepEqual(Object.keys(biografiasBreves).sort(), ['boabdil', 'gran-capitan', 'isabel-i', 'quevedo'])
  for (const [id, biografia] of Object.entries(biografiasBreves)) {
    assert.ok(cartas.some((carta) => carta.id === id))
    assert.equal(biografia.parrafos.length, 3)
    const palabras = biografia.parrafos.join(' ').trim().split(/\s+/u).length
    assert.ok(palabras >= 150 && palabras <= 220, `${id}: ${palabras} palabras`)
    assert.ok(biografia.subtitulo.length > 10)
  }
  assert.equal(cartas.length, 5)
  assert.ok(!cartas.some((carta) => carta.id === 'blas-de-lezo'))
  assert.ok(!Object.hasOwn(biografiasBreves, 'colon'))
  assert.match(biografiasBreves['isabel-i'].parrafos.join(' '), /Juana.*Granada.*judíos.*población musulmana/s)
  assert.match(biografiasBreves.boabdil.parrafos.join(' '), /Boabdil.*Capitulaciones.*1492.*Suspiro del Moro/s)
  assert.doesNotMatch(biografiasBreves.boabdil.parrafos.join(' '), /Muhammad XI|Muhammad XII/)
  assert.match(biografiasBreves['gran-capitan'].parrafos.join(' '), /Granada.*Ceriñola y Garellano.*cuentas del Gran Capitán/s)
  assert.match(biografiasBreves.quevedo.parrafos.join(' '), /El Buscón.*Sueños.*San Marcos de León.*1645/s)
})

test('la interfaz no carga el archivo paginado; los textos originales se conservan para consulta', () => {
  const album = readFileSync(new URL('../src/album/album.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/album/album.css', import.meta.url), 'utf8')
  assert.doesNotMatch(album, /paginas\.js|biografia-isabel\.js|biografia-boabdil\.js|biografia-gran-capitan\.js|biografia-quevedo\.js|album-pagina-|album-biografia-medidor/)
  assert.doesNotMatch(css, /\.album-biografia-navegacion|\.album-pagina-estado|\.album-biografia-medidor/)
  assert.match(css, /\.album-biografia-breve\s*\{[^}]*overflow-y: auto;[^}]*overflow-x: hidden/)
  assert.match(css, /\.album-ficha-breve\s*\{[^}]*grid-template-rows: auto minmax\(0, 1fr\)/)
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?\.album-ficha-breve \{ height: auto; max-height: min\(38rem, calc\(100dvh - 2rem\)\)/)
  for (const nombre of ['isabel', 'boabdil', 'gran-capitan', 'quevedo']) {
    assert.match(readFileSync(new URL(`../src/album/biografia-${nombre}.js`, import.meta.url), 'utf8'), /fuentes:/)
  }
})

test('las cinco cartas muestran una única ficha, reverso y su estado de audiencia', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const ventanaAnterior = globalThis.window
  try {
    const { crearAlbum } = await vite.ssrLoadModule('/src/album/album.js')
    globalThis.window = { localStorage: {
      getItem: () => JSON.stringify(cartas.map((carta) => carta.id)),
      setItem() {},
    } }
    for (const [id, biografia] of Object.entries(biografiasBreves)) {
      const html = crearAlbum(id)
      assert.match(html, /class="album-cara album-anverso"/)
      assert.match(html, /class="album-cara album-reverso"/)
      assert.equal((html.match(/class="album-biografia-breve" role="region"/g) ?? []).length, 1)
      for (const parrafo of biografia.parrafos) assert.ok(html.includes(`<p>${parrafo}</p>`), `${id}: párrafo incompleto`)
      assert.doesNotMatch(html, /album-biografia-navegacion|album-pagina-anterior|album-pagina-siguiente|Preparando lectura/)
      assert.match(html, /class="audiencia-acceso"/)
    }
    const colon = crearAlbum('colon')
    assert.match(colon, /class="album-colon-lectura"/)
    assert.doesNotMatch(colon, /album-biografia-breve|album-biografia-navegacion/)
    assert.match(colon, /Solicitar audiencia<\/button>\s*<span>Próximamente<\/span>/)
  } finally {
    globalThis.window = ventanaAnterior
    await vite.close()
  }
})
