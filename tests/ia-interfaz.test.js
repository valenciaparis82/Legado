import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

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
  assert.match(album, /plantillaAudiencia\(carta\)/)
  assert.match(album, /iniciarBiografia\(raiz, biografias\[id\]\)/)
  assert.match(album, /carta\.classList\.toggle\('invertida'\)/)
  assert.match(main, /limpiarAlbum\(\)/)
})
