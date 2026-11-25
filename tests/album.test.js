import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test('el álbum directo y la selección respetan el desbloqueo sin iniciar estuche', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearAlbum } = await vite.ssrLoadModule('/src/album/album.js')
    const { guardarCarta } = await vite.ssrLoadModule('/src/coleccion/coleccion.js')
    const datos = new Map()
    globalThis.window = {
      localStorage: {
        getItem: (clave) => datos.get(clave) ?? null,
        setItem: (clave, valor) => { datos.set(clave, valor) },
      },
    }
    const bloqueado = crearAlbum('isabel-i')
    assert.match(bloqueado, /Isabel I de Castilla, bloqueada/)
    assert.match(bloqueado, /Boabdil, bloqueada/)
    assert.doesNotMatch(crearAlbum('boabdil'), /class="album-detalle"/)
    assert.match(bloqueado, /<header class="album-cabecera">[\s\S]*?<h1 tabindex="-1">Mi álbum<\/h1>[\s\S]*?0 cartas descubiertas[\s\S]*?<\/header>/)
    assert.doesNotMatch(bloqueado, /Galería de personajes/)
    assert.doesNotMatch(bloqueado, /class="album-detalle"/)
    assert.doesNotMatch(bloqueado, /estuche-escena/)
    assert.match(bloqueado, /0 cartas descubiertas/)
    assert.equal((bloqueado.match(/Espacio reservado, por descubrir/g) ?? []).length, 2)
    assert.equal((bloqueado.match(/class="album-hueco"/g) ?? []).length, 2)
    assert.equal((bloqueado.match(/class="album-hueco album-reserva"/g) ?? []).length, 2)
    guardarCarta('isabel-i', window.localStorage)
    const libre = crearAlbum('isabel-i')
    assert.match(libre, /class="album-detalle"/)
    assert.match(libre, /ISABEL I · 1451–1504 · REINA DE CASTILLA/)
    assert.doesNotMatch(libre, /El gabinete de la historia|class="album-cabecera"|Isabel, la mujer que cambió el destino de Castilla/)
    assert.match(libre, /class="album-biografia-lectura"/)
    assert.match(libre, /Página[s]? de la biografía|Páginas de la biografía/)
    assert.match(libre, /class="album-pagina-anterior"[^>]*>Anterior/)
    assert.match(libre, /class="album-pagina-siguiente"[^>]*>Siguiente/)
    assert.match(libre, /1492 · Primer viaje de Colón/)
    assert.match(libre, /href="#\/album".*Volver al álbum/)
    assert.equal((libre.match(/<h1\b/g) ?? []).length, 1)
    assert.match(libre, /class="album-carta-giro"/)
    assert.doesNotMatch(libre, /class="album-lista"/)
    assert.match(crearAlbum(), /href="#\/album\?carta=isabel-i"/)
    assert.match(crearAlbum(), /1 carta descubierta/)
    assert.equal((crearAlbum().match(/class="album-hueco"/g) ?? []).length, 2)
    guardarCarta('boabdil', window.localStorage)
    const boabdil = crearAlbum('boabdil')
    assert.match(boabdil, /BOABDIL · MUHAMMAD XII/)
    assert.match(boabdil, /Boabdil · Muhammad XII · Reino nazarí de Granada/)
    assert.match(boabdil, /data-id="boabdil"/)
    assert.match(boabdil, /class="album-carta-giro"/)
    assert.match(boabdil, /class="album-biografia-lectura"/)
    assert.match(crearAlbum(), /href="#\/album\?carta=boabdil"/)
    assert.match(crearAlbum(), /2 cartas descubiertas/)
    assert.match(crearAlbum('isabel-i'), /ISABEL I · 1451–1504/)
    assert.doesNotMatch(crearAlbum('desconocida'), /class="album-detalle"/)
  } finally {
    delete globalThis.window
    await vite.close()
  }
})
