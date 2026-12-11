import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { iniciarSala01 } from '../src/prologo/interacciones.js'
import { guion } from '../src/prologo/guion.js'
import { territorios } from '../src/prologo/territorios.js'
import { leerVtt, momentoEn, subtituloEn } from '../src/prologo/sincronizacion.js'

const pistas = leerVtt(readFileSync(new URL('../audio/prologo/escena-01/prologo-01-narracion-es.vtt', import.meta.url), 'utf8'))

function elemento(dataset = {}) {
  const clases = new Set()
  return {
    dataset, textContent: '', hidden: false, disabled: false, value: '', max: '',
    atributos: {}, eventos: {},
    classList: {
      add: (nombre) => clases.add(nombre),
      remove: (nombre) => clases.delete(nombre),
      contains: (nombre) => clases.has(nombre),
    },
    setAttribute(nombre, valor) { this.atributos[nombre] = valor },
    removeAttribute(nombre) { delete this.atributos[nombre] },
    addEventListener(nombre, funcion) { this.eventos[nombre] = funcion },
    emitir(nombre) { this.eventos[nombre]?.() },
    click() { this.emitir('click') },
  }
}

function salaDePrueba(alCompletar) {
  const botones = territorios.map((territorio) => elemento({ territorio: territorio.id }))
  const audio = {
    ...elemento(), paused: true, ended: false, muted: false, currentTime: 0, duration: 62,
    async play() { this.paused = false; this.ended = false; this.emitir('play') },
    pause() { this.paused = true; this.emitir('pause') },
  }
  const elementos = Object.fromEntries([
    '#ficha-nombre', '.sala-ficha-situacion', '.sala-ficha-explicacion',
    '.sala-ficha-relacion', '.sala-ficha-fuente', '.sala-control-subtitulos',
    '#subtitulos-sala', '.sala-subtitulo-actual', '.sala-reproducir',
    '.sala-repetir', '.sala-silencio', '.sala-progreso', '.sala-tiempo-actual',
    '.sala-tiempo-total', '.sala-estado', '.sala-galeria', '.sala-escenario',
    '.sala-concluir', '.sala-aviso-cierre', '.sala-01', '.sala-album-fin',
    '.sala-continuar-fin', '.sala-concluir-error',
  ].map((selector) => [selector, elemento()]))
  elementos['.sala-concluir'].disabled = true
  elementos['.sala-aviso-cierre'].hidden = true
  elementos['.sala-album-fin'].hidden = true
  elementos['.sala-continuar-fin'].hidden = true
  elementos['.sala-concluir-error'].hidden = true
  elementos['.sala-medio'] = audio
  const contenedor = {
    querySelector: (selector) => elementos[selector],
    querySelectorAll: () => botones,
  }
  iniciarSala01(contenedor, pistas, alCompletar)
  return { botones, elementos, audio }
}

test('la leyenda presenta cinco territorios distintos con fuentes', () => {
  assert.equal(territorios.length, 5)
  assert.equal(new Set(territorios.map(({ id }) => id)).size, 5)
  territorios.forEach(({ nombre, situacion, explicacion, relacion, fuente }) => {
    assert.ok(nombre && situacion && explicacion && relacion)
    assert.match(fuente, /^https:\/\//)
  })
})

test('VTT usa los inicios facilitados y los cinco momentos consultan el tiempo del audio', () => {
  assert.equal(pistas.length, guion.length)
  assert.deepEqual(pistas.map((pista) => pista.inicio), [0, 7, 9, 11, 15, 19, 27, 32, 38, 46, 49, 53, 58])
  assert.equal(pistas.at(-1).fin, 62)
  pistas.forEach((pista, indice) => {
    assert.equal(pista.texto, guion[indice])
    assert.ok(pista.fin > pista.inicio)
    if (indice) assert.equal(pista.inicio, pistas[indice - 1].fin)
  })
  assert.equal(momentoEn(pistas, 0).id, 'mapa')
  assert.equal(momentoEn(pistas, 8).id, 'retrato')
  assert.equal(momentoEn(pistas, 25).id, 'union')
  assert.equal(momentoEn(pistas, 46).id, 'expectacion')
  assert.equal(momentoEn(pistas, 49).id, 'cierre')
  assert.equal(subtituloEn(pistas, 46), guion[9])
})

test('cada selección cambia la ficha, pausa sin perder progreso y permite continuar', async () => {
  const { botones, elementos, audio } = salaDePrueba()
  elementos['.sala-reproducir'].click()
  await Promise.resolve()
  assert.equal(audio.paused, false)
  audio.currentTime = 33
  audio.emitir('timeupdate')
  const momentoAntesDePausa = elementos['.sala-galeria'].dataset.momento
  botones.forEach((boton, indice) => {
    if (indice) audio.play()
    boton.click()
    assert.equal(audio.paused, true)
    assert.equal(audio.currentTime, 33)
    assert.equal(elementos['.sala-galeria'].dataset.momento, momentoAntesDePausa)
    assert.equal(elementos['.sala-escenario'].dataset.visita, 'activa')
    assert.equal(elementos['#ficha-nombre'].textContent, territorios[indice].nombre)
    assert.equal(elementos['.sala-ficha-fuente'].href, territorios[indice].fuente)
    assert.equal(botones.filter((item) => item.atributos['aria-pressed'] === 'true').length, 1)
  })
  assert.equal(elementos['.sala-reproducir'].textContent, 'Continuar visita')
  elementos['.sala-reproducir'].click()
  await Promise.resolve()
  assert.equal(audio.currentTime, 33)
  assert.equal(audio.paused, false)
})

test('pausa, silencio, búsqueda, final y repetición mantienen los estados', async () => {
  const { elementos, audio } = salaDePrueba()
  const boton = elementos['.sala-reproducir']
  assert.equal(elementos['.sala-estado'].textContent, 'Sin iniciar')
  assert.equal(elementos['.sala-escenario'].dataset.visita, 'inactiva')
  audio.emitir('loadedmetadata')
  assert.equal(elementos['.sala-progreso'].disabled, false)
  boton.click()
  await Promise.resolve()
  assert.equal(elementos['.sala-estado'].textContent, 'Reproduciendo')
  boton.click()
  assert.equal(elementos['.sala-estado'].textContent, 'Pausado')
  elementos['.sala-silencio'].click()
  assert.equal(audio.muted, true)
  elementos['.sala-progreso'].value = '46'
  elementos['.sala-progreso'].emitir('input')
  assert.equal(audio.currentTime, 46)
  assert.equal(elementos['.sala-galeria'].dataset.momento, 'expectacion')
  assert.equal(elementos['.sala-escenario'].classList.contains('sin-transicion'), false)
  assert.equal(elementos['.sala-escenario'].dataset.visita, 'activa')
  assert.equal(elementos['.sala-subtitulo-actual'].textContent, guion[9])
  audio.currentTime = audio.duration
  audio.ended = true
  audio.pause()
  audio.emitir('ended')
  assert.equal(elementos['.sala-estado'].textContent, 'Visita finalizada')
  assert.equal(elementos['.sala-escenario'].dataset.visita, 'inactiva')
  assert.equal(elementos['.sala-galeria'].dataset.momento, 'equilibrio')
  boton.click()
  await Promise.resolve()
  assert.equal(audio.currentTime, 0)
  assert.equal(audio.paused, false)
  assert.equal(elementos['.sala-escenario'].dataset.visita, 'activa')
})

test('buscar antes de iniciar ilumina el punto elegido sin arrancar audio', () => {
  const { elementos, audio } = salaDePrueba()
  audio.emitir('loadedmetadata')
  elementos['.sala-progreso'].value = '8'
  elementos['.sala-progreso'].emitir('input')
  assert.equal(audio.paused, true)
  assert.equal(elementos['.sala-estado'].textContent, 'Sin iniciar')
  assert.equal(elementos['.sala-galeria'].dataset.momento, 'retrato')
  assert.equal(elementos['.sala-escenario'].dataset.visita, 'activa')
})

test('los subtítulos se ocultan sin alterar la transcripción', () => {
  const { elementos } = salaDePrueba()
  const control = elementos['.sala-control-subtitulos']
  const subtitulos = elementos['#subtitulos-sala']
  control.click()
  assert.equal(subtitulos.hidden, true)
  assert.equal(control.atributos['aria-expanded'], 'false')
  control.click()
  assert.equal(subtitulos.hidden, false)
  assert.equal(control.atributos['aria-expanded'], 'true')
  assert.ok(guion.length > 0)
})

test('concluir solo tras escuchar, deja explorar y se ejecuta una sola vez', async () => {
  let cierres = 0
  const { audio, elementos, botones } = salaDePrueba(() => { cierres += 1 })
  const concluir = elementos['.sala-concluir']
  assert.equal(concluir.disabled, true)
  assert.equal(elementos['.sala-aviso-cierre'].hidden, true)
  concluir.click()
  assert.equal(cierres, 0)
  elementos['.sala-reproducir'].click()
  await Promise.resolve()
  for (let segundo = 1; segundo <= 62; segundo++) {
    audio.currentTime = segundo
    audio.emitir('timeupdate')
  }
  audio.ended = true
  audio.emitir('ended')
  assert.equal(concluir.disabled, false)
  assert.equal(elementos['.sala-aviso-cierre'].hidden, false)
  assert.equal(elementos['.sala-aviso-cierre'].classList.contains('visible'), true)
  assert.equal(elementos['.sala-01'].classList.contains('aviso-activo'), true)
  botones[2].click()
  assert.equal(elementos['#ficha-nombre'].textContent, territorios[2].nombre)
  concluir.click()
  concluir.click()
  assert.equal(cierres, 1)
  assert.equal(concluir.hidden, true)
})

test('buscar el final no habilita concluir', async () => {
  const { audio, elementos } = salaDePrueba(() => { throw Error('No debe concluir') })
  elementos['.sala-reproducir'].click()
  await Promise.resolve()
  audio.currentTime = 10
  audio.emitir('timeupdate')
  elementos['.sala-progreso'].value = '62'
  elementos['.sala-progreso'].emitir('input')
  audio.emitir('seeked')
  audio.ended = true
  audio.emitir('ended')
  assert.equal(elementos['.sala-concluir'].disabled, true)
  assert.equal(elementos['.sala-aviso-cierre'].hidden, true)
})

test('el aviso contiene un único botón y deja un error de guardado visible', async () => {
  const html = readFileSync(new URL('../src/prologo/escena-01.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/prologo/escena-01.css', import.meta.url), 'utf8')
  assert.equal((html.match(/class="sala-concluir"/g) ?? []).length, 1)
  assert.match(html, /Tu viaje acaba de comenzar/)
  assert.match(html, /Sigue explorando o concluye el prólogo para descubrir tu primer legado/)
  assert.match(html, /class="sala-continuar-fin" href="#\/prologo\/sala-02"/)
  assert.match(css, /position: fixed/)
  assert.match(css, /env\(safe-area-inset-bottom\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /sala-aviso-cierre\[hidden\] \{ display: none; \}/)
  let errores = 0
  const { audio, elementos } = salaDePrueba(() => {
    errores += 1
    elementos['.sala-concluir-error'].hidden = false
    return false
  })
  elementos['.sala-reproducir'].click()
  await Promise.resolve()
  for (let segundo = 1; segundo <= 62; segundo++) {
    audio.currentTime = segundo
    audio.emitir('timeupdate')
  }
  audio.ended = true
  audio.emitir('ended')
  elementos['.sala-concluir'].click()
  elementos['.sala-concluir'].click()
  assert.equal(errores, 2)
  assert.equal(elementos['.sala-concluir'].disabled, false)
  assert.equal(elementos['.sala-aviso-cierre'].hidden, false)
  assert.equal(elementos['.sala-concluir-error'].hidden, false)
})

test('Sala 01 conserva el guion y la exploración bajo secciones plegables sin avisos de producción', () => {
  const escena = readFileSync(new URL('../src/prologo/escena-01.js', import.meta.url), 'utf8')
  assert.match(escena, /<details class="sala-exploracion">[\s\S]*?<summary>Explorar los territorios de 1479<\/summary>/)
  assert.match(escena, /<details class="sala-narracion">[\s\S]*?<summary>Leer la transcripción completa<\/summary>/)
  assert.match(escena, /<div class="sala-texto">\$\{contenido\}<\/div>/)
  assert.match(escena, /territorios\.map/)
  assert.match(escena, /no retrato documental|no es un retrato documental/)
  assert.match(escena, /fronteras no verificadas/)
  assert.doesNotMatch(escena, /procedencia visual por confirmar|Audiodescripción: pista pendiente|class="sala-nota"/)
})
