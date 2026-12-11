import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { salas } from '../src/salas/catalogo.js'

test('dos salas disponibles y tres anuncios sin enlaces ni imágenes ficticias', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearExplorador } = await vite.ssrLoadModule('/src/salas/explorador.js')
    const datos = new Map()
    const almacen = { getItem: (clave) => datos.get(clave) ?? null }
    const explorador = crearExplorador(almacen)
    assert.equal((explorador.match(/class="explorador-sala"/g) ?? []).length, 2)
    assert.equal((explorador.match(/class="explorador-sala explorador-sala--preparacion"/g) ?? []).length, 3)
    assert.match(explorador, /<h1 id="titulo-explorador" tabindex="-1">Las salas de la historia<\/h1>/)
    assert.doesNotMatch(explorador, /Volver a recorridos|href="#\/recorridos(?:\/monarquia-hispanica)?"/)
    assert.match(explorador, /href="#\/salas" aria-current="page">Salas/)
    assert.equal((explorador.match(/aria-current="page"/g) ?? []).length, 1)
    for (const sala of salas.slice(0, 2)) {
      assert.ok(explorador.includes(`href="${sala.ruta}"`))
      assert.ok(explorador.includes(`class="explorador-sala-titulo">${sala.titulo}`))
    }
    assert.equal((explorador.match(/<img src="[^"]+" alt="" \/>/g) ?? []).length, 2)
    assert.equal((explorador.match(/>Próximamente<\/span>/g) ?? []).length, 3)
    for (const [titulo, anio] of [['Colón', '1492'], ['Cervantes', '1605'], ['Cartagena de Indias', '1741']]) {
      assert.match(explorador, new RegExp(`class="explorador-sala-titulo">${titulo}</span>[\\s\\S]*?class="explorador-sala-subtitulo">${anio}`))
    }
    assert.doesNotMatch(explorador, /href="#\/prologo\/sala-0[345]"|src="undefined"|href="undefined"/)
    assert.equal((explorador.match(/>Descubierta<\/span>/g) ?? []).length, 2)
    assert.equal((explorador.match(/>Completada<\/span>/g) ?? []).length, 0)
    datos.set('legado:coleccion:v1', '["isabel-i"]')
    const repetido = crearExplorador(almacen)
    assert.equal((repetido.match(/>Completada<\/span>/g) ?? []).length, 1)
    assert.equal((repetido.match(/>Descubierta<\/span>/g) ?? []).length, 1)
  } finally {
    await vite.close()
  }
})

test('Inicio conserva el prólogo y las tres rutas de salas muestran el mismo explorador', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(main, /href="#\/prologo\/sala-01">Comenzar mi viaje/)
  assert.match(main, /crearNavegacion\('inicio'\)/)
  assert.doesNotMatch(main, /acceso-recorridos|Recorridos históricos <span/)
  const estilo = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.doesNotMatch(estilo, /\.acceso-recorridos/)
  assert.match(main, /window\.location\.hash === '#\/salas'\s*\|\|\s*window\.location\.hash === '#\/recorridos'\s*\|\|\s*window\.location\.hash === '#\/recorridos\/monarquia-hispanica'/)
  assert.match(main, /rutaSalas \? crearExplorador\(\)/)
  assert.doesNotMatch(main, /crearRecorridos|rutaRecorridos/)
  assert.match(main, /if \(esSala\) limpiarSala = iniciarSala01/)
  assert.match(main, /if \(esSala02\) iniciarSala02/)
})

test('una única plantilla accesible contiene las cuatro pestañas y solo una activa', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearNavegacion } = await vite.ssrLoadModule('/src/navegacion.js')
    for (const activa of ['inicio', 'salas', 'explorar', 'album']) {
      const html = crearNavegacion(activa)
      assert.match(html, /<nav class="navegacion-principal" aria-label="Navegación principal">/)
      assert.deepEqual([...html.matchAll(/<li><a href="([^"]+)"[^>]*>([^<]+)<\/a><\/li>/g)]
        .map(([, ruta, texto]) => [ruta, texto]), [
        ['#/', 'Inicio'], ['#/salas', 'Salas'],
        ['#/colecciones', 'Colecciones'], ['#/album', 'Mi álbum'],
      ])
      assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1)
    }
    assert.match(crearNavegacion('salas'), /href="#\/salas" aria-current="page">Salas/)
  } finally {
    await vite.close()
  }
})
