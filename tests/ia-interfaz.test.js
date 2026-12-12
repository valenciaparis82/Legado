import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('las respuestas son texto, el diálogo tiene salida única y no altera el giro ni el lector', () => {
  const audiencia = readFileSync(new URL('../src/album/audiencia.js', import.meta.url), 'utf8')
  const album = readFileSync(new URL('../src/album/album.js', import.meta.url), 'utf8')
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(audiencia, /entrada\.textContent = mensaje\.texto/)
  assert.doesNotMatch(audiencia, /mensaje\.texto\s*[^;\n]*innerHTML|insertAdjacentHTML/)
  assert.match(audiencia, /dialogo\.showModal\(\)/)
  assert.match(audiencia, /dialogo\.addEventListener\('close'/)
  assert.match(audiencia, /abrir\.focus/)
  assert.match(audiencia, /sesion\.ocupado \|\| !sesion\.uuid/)
  assert.match(audiencia, /dialogo\.addEventListener\('cancel'/)
  assert.match(audiencia, /if \(sesion\.ocupado\) await sesion\.pendiente/)
  assert.match(audiencia, /if \(sesion !== sesionAnterior\)/)
  assert.match(audiencia, /const pendiente = sesionesAudiencia\.enviar\(carta\.id, texto\)\s+pintar\(\)\s+await pendiente/)
  assert.match(audiencia, /No se pudo identificar al personaje de forma inequívoca/)
  assert.match(album, /plantillaAudiencia\(carta\)/)
  assert.match(album, /biografiasBreves\[carta\.id\]\.parrafos/)
  assert.doesNotMatch(album, /iniciarBiografia|paginarBloques/)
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

test('las cuatro audiencias tienen una salida única fuera del historial y transparencia breve', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { plantillaAudiencia } = await vite.ssrLoadModule('/src/album/audiencia.js')
    for (const id of ['isabel-i', 'boabdil', 'gran-capitan', 'quevedo']) {
      const html = plantillaAudiencia({ id, nombre: id }, true)
      assert.equal((html.match(/class="audiencia-finalizar"/g) ?? []).length, 1)
      assert.doesNotMatch(html, /audiencia-ocultar|>Cerrar<\/button>|audiencia-aviso/)
      assert.match(html, /<header class="audiencia-cabecera">[\s\S]*?Finalizar audiencia<\/button>[\s\S]*?<\/header>\s*<p class="audiencia-transparencia">Personaje simulado mediante IA<\/p>/)
      assert.match(html, /class="audiencia-historial"[^>]*role="log"/)
      assert.match(html, /class="audiencia-formulario"[\s\S]*?textarea[\s\S]*?Enviar/)
    }
    const css = readFileSync(new URL('../src/album/album.css', import.meta.url), 'utf8')
    assert.match(css, /\.audiencia-historial\s*\{[^}]*flex: 1;[^}]*overflow-y: auto/)
    assert.match(css, /--audiencia-alto-visible, 100dvh/)
    assert.match(css, /safe-area-inset-bottom/)
    assert.match(css, /\.audiencia-dialogo\.teclado-visible \.audiencia-personaje \{ display: none; \}/)
  } finally { await vite.close() }
})

test('Finalizar y Escape cierran una vez, devuelven foco y esperan el turno antes de terminar', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const ventanaAnterior = globalThis.window
  const documentoAnterior = globalThis.document
  try {
    const { iniciarAudiencia } = await vite.ssrLoadModule('/src/album/audiencia.js')
    const { sesionesAudiencia } = await vite.ssrLoadModule('/src/ia/sesiones.js')
    const originales = { obtener: sesionesAudiencia.obtener, iniciar: sesionesAudiencia.iniciar, finalizar: sesionesAudiencia.finalizar }
    try {
      const sesion = { uuid: 'prueba', mensajes: [], borrador: '', ocupado: false, error: null, finalizada: false }
      let cierres = 0
      sesionesAudiencia.obtener = () => sesion
      sesionesAudiencia.iniciar = async () => sesion
      sesionesAudiencia.finalizar = async () => { cierres++; sesion.uuid = null; return sesion }
      const crear = () => ({
        eventos: {}, hidden: false, disabled: false, textContent: '', value: '', isConnected: true,
        setAttribute() {}, addEventListener(tipo, fn) { this.eventos[tipo] = fn },
        focus() { this.enfocado = true },
      })
      const abrir = crear()
      const historial = { ...crear(), replaceChildren() {}, append() {}, setAttribute() {}, scrollHeight: 0 }
      const elementos = Object.fromEntries([
        '.audiencia-historial', '.audiencia-estado', '#audiencia-pregunta',
        '[type="submit"]', '.audiencia-reintentar', '.audiencia-nueva',
        '.audiencia-finalizar', '.audiencia-formulario',
      ].map((selector) => [selector, crear()]))
      elementos['.audiencia-historial'] = historial
      const dialogo = {
        ...crear(), open: false, style: { setProperty() {} }, classList: { toggle() {} },
        querySelector(selector) { return elementos[selector] },
        showModal() { this.open = true },
        close() { this.open = false; this.eventos.close?.() },
      }
      const raiz = { querySelector: (selector) => selector === '.audiencia-abrir' ? abrir : dialogo }
      globalThis.window = { innerHeight: 800, visualViewport: {
        height: 800, offsetTop: 0, addEventListener() {}, removeEventListener() {},
      } }
      globalThis.document = { activeElement: null }
      const limpiar = iniciarAudiencia(raiz, { id: 'isabel-i' })
      await abrir.eventos.click()
      assert.equal(dialogo.open, true)
      assert.equal(elementos['.audiencia-finalizar'].enfocado, true)
      let resolver
      sesion.ocupado = true
      sesion.pendiente = new Promise((resolve) => { resolver = resolve })
      elementos['.audiencia-finalizar'].eventos.click()
      elementos['.audiencia-finalizar'].eventos.click()
      assert.equal(dialogo.open, false)
      assert.equal(abrir.enfocado, true)
      assert.equal(cierres, 0)
      resolver()
      await new Promise((resolve) => setImmediate(resolve))
      assert.equal(cierres, 1)
      sesion.ocupado = false
      sesion.uuid = 'segunda'
      await abrir.eventos.click()
      const evento = { preventDefault() { this.impedido = true } }
      dialogo.eventos.cancel(evento)
      assert.equal(evento.impedido, true)
      assert.equal(dialogo.open, false)
      await new Promise((resolve) => setImmediate(resolve))
      assert.equal(cierres, 2)
      limpiar()
    } finally { Object.assign(sesionesAudiencia, originales) }
  } finally {
    globalThis.window = ventanaAnterior
    globalThis.document = documentoAnterior
    await vite.close()
  }
})
