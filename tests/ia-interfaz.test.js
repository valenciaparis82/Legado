import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('las respuestas son texto, el diálogo tiene cierre y no altera el giro ni el lector', () => {
  const audiencia = readFileSync(new URL('../src/album/audiencia.js', import.meta.url), 'utf8')
  const album = readFileSync(new URL('../src/album/album.js', import.meta.url), 'utf8')
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(audiencia, /entrada\.textContent = mensaje\.texto/)
  assert.doesNotMatch(audiencia, /mensaje\.texto\s*[^;\n]*innerHTML|insertAdjacentHTML/)
  assert.match(audiencia, /dialogo\.showModal\(\)/)
  assert.match(audiencia, /dialogo\.addEventListener\('close'/)
  assert.match(audiencia, /abrir\.focus/)
  assert.match(audiencia, /sesion\.ocupado \|\| !sesion\.uuid/)
  assert.match(audiencia, /if \(sesion !== sesionAnterior\)/)
  assert.match(audiencia, /const pendiente = sesionesAudiencia\.enviar\(carta\.id, texto\)\s+pintar\(\)\s+await pendiente/)
  assert.match(audiencia, /No se pudo identificar al personaje de forma inequívoca/)
  assert.match(album, /plantillaAudiencia\(carta\)/)
  assert.match(album, /iniciarBiografia\(raiz, biografias\[id\]\)/)
  assert.match(album, /carta\.classList\.toggle\('invertida'\)/)
  assert.match(main, /limpiarAlbum\(\)/)
})

test('la ficha pública sin API anuncia el futuro sin botón ni diálogo', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { plantillaAudiencia, iniciarAudiencia } = await vite.ssrLoadModule('/src/album/audiencia.js')
    for (const [id, nombre] of [
      ['isabel-i', 'Isabel I de Castilla'],
      ['boabdil', 'Boabdil'],
      ['gran-capitan', 'Gonzalo Fernández de Córdoba'],
      ['quevedo', 'Francisco de Quevedo'],
    ]) {
      const html = plantillaAudiencia({ id, nombre }, false)
      assert.match(html, /La audiencia histórica estará disponible próximamente/)
      assert.doesNotMatch(html, /<button|<dialog|<form|Reintentar conexión/)
    }
    const disponible = plantillaAudiencia({ id: 'quevedo', nombre: 'Francisco de Quevedo' }, true)
    assert.match(disponible, /Conversar con Quevedo|<dialog/)
    assert.match(plantillaAudiencia({ id: 'quevedo', nombre: 'Francisco de Quevedo' }), /Conversar con Quevedo/)
    let consultas = 0
    const limpiar = iniciarAudiencia({ querySelector: () => { consultas++; return null } }, { id: 'isabel-i' })
    limpiar()
    assert.equal(consultas, 1)
  } finally {
    await vite.close()
  }
})
