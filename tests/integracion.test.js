import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('el mismo estuche alimenta la recompensa pública y la página de pruebas', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearEstuche } = await vite.ssrLoadModule('/src/estuche/estuche.js')
    const publico = crearEstuche('isabel-i')
    const prueba = crearEstuche('isabel-i', true)
    assert.match(publico, /Ver en mi álbum/)
    assert.match(publico, /estuche-tapa-interior/)
    assert.match(publico, /estuche-carta-giro/)
    assert.doesNotMatch(publico, /Guardar en mi colección|Reiniciar|Cerrar estuche/)
    assert.match(prueba, /Guardar en mi colección/)
    assert.match(prueba, /Controles técnicos · solo modo de pruebas/)
    assert.match(prueba, /Reiniciar/)
    const css = readFileSync(new URL('../src/estuche/estuche.css', import.meta.url), 'utf8')
    assert.match(css, /rotateY\(-170deg\)/)
    assert.match(css, /1500ms cubic-bezier\(0\.42, 0, 0\.25, 1\)/)
    assert.match(css, /750ms ease-in-out/)
    const script = readFileSync(new URL('../src/estuche/estuche.js', import.meta.url), 'utf8')
    assert.match(script, /duration: 800, easing: 'cubic-bezier\(0\.22, 0\.65, 0\.25, 1\)'/)
    assert.match(script, /guardarCarta\(id\)/)
    const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
    assert.ok(main.indexOf("concluirYGuardar('isabel-i')") < main.indexOf("window.location.hash = '#/recompensa/isabel-i'"))
  } finally {
    await vite.close()
  }
})
