import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { leerVtt, momentoEn, subtituloEn } from '../src/prologo/sincronizacion.js'
import { momentosSala02 } from '../src/prologo/momentos-sala-02.js'
import { iniciarReproductor } from '../src/prologo/reproductor.js'
import { situacionesConsejo, leerProgresoConsejo, evaluarConsejo, puedeReclamarConsejo } from '../src/prologo/consejo-sala-02.js'

const vtt = readFileSync(new URL('../audio/sala-02/conquista-granada.vtt', import.meta.url), 'utf8')
const pistas = leerVtt(vtt)

function elemento(dataset = {}) {
  const clases = new Set()
  return {
    dataset, hidden: false, disabled: false, textContent: '', value: '', eventos: {}, atributos: {},
    classList: {
      add(nombre) { clases.add(nombre) },
      remove(nombre) { clases.delete(nombre) },
      contains(nombre) { return clases.has(nombre) },
    },
    setAttribute(nombre, valor) { this.atributos[nombre] = valor },
    addEventListener(nombre, accion) { this.eventos[nombre] = accion },
    emitir(nombre) { this.eventos[nombre]?.() },
  }
}

function reproductorDePrueba({ alCompletar = () => {}, opciones = {} } = {}) {
  const hitos = [31, 32, 33].map((inicio) => elemento({ hitoInicio: String(inicio) }))
  hitos.forEach((hito) => { hito.hidden = true })
  const galeria = elemento({ momento: 'mapa' })
  galeria.querySelectorAll = () => hitos
  galeria.style = { setProperty(nombre, valor) { this[nombre] = valor } }
  const audio = {
    ...elemento(), currentTime: 0, duration: 108.747755, paused: true, ended: false,
    async play() { this.currentTime = this.ended ? 0 : this.currentTime; this.ended = false; this.paused = false; this.emitir('play') },
    pause() { this.paused = true; this.emitir('pause') },
  }
  const elementos = Object.fromEntries([
    '.sala-reproducir', '.sala-repetir', '.sala-silencio', '.sala-progreso',
    '.sala-tiempo-actual', '.sala-tiempo-total', '.sala-estado', '#subtitulos-sala',
    '.sala-subtitulo-actual', '.sala-control-subtitulos', '.sala-02-escenario',
    '.sala-escena-descripcion',
  ].map((selector) => [selector, elemento()]))
  elementos['.sala-medio'] = audio
  elementos['.sala-02-galeria'] = galeria
  elementos['#subtitulos-sala'].classList.add('sala-02-subtitulos')
  iniciarReproductor({ querySelector: (selector) => elementos[selector] }, pistas, alCompletar, momentosSala02, opciones)
  return { elementos, audio, galeria, hitos }
}

test('el VTT de Sala 02 conserva los 21 subtítulos y cubre la narración aportada', () => {
  assert.equal(pistas.length, 21)
  assert.equal(pistas[0].inicio, 0)
  assert.ok(Math.abs(pistas.at(-1).fin - 108.46) < 0.000001)
  assert.match(pistas[0].texto, /^Durante siglos/)
  assert.match(pistas.at(-1).texto, /su capítulo más difícil\.$/)
  pistas.forEach((pista, indice) => {
    assert.ok(pista.fin > pista.inicio)
    if (indice) assert.ok(pista.inicio >= pistas[indice - 1].fin)
  })
})

test('los cambios visuales usan segundos explícitos y Granada comienza exactamente a los 16 segundos', () => {
  assert.deepEqual(momentosSala02.map(({ inicio, id }) => [inicio, id]), [
    [0, 'mapa'],
    [16, 'granada'],
    [27.43, 'fortalezas'],
    [31, 'fortalezas'],
    [32, 'fortalezas'],
    [33, 'fortalezas'],
    [38.2, 'boabdil'],
    [50.26, 'capitulaciones'],
    [66.42, 'rendicion'],
    [77.65, 'capitulaciones'],
  ])
  assert.equal(momentoEn(pistas, 15.999, momentosSala02).id, 'mapa')
  assert.equal(momentoEn(pistas, 16, momentosSala02).id, 'granada')
  assert.equal(momentoEn(pistas, 30.999, momentosSala02).id, 'fortalezas')
  assert.equal(momentoEn(pistas, 31, momentosSala02).etiqueta, 'Málaga — 1487')
  assert.equal(momentoEn(pistas, 32, momentosSala02).etiqueta, 'Baza — 1489')
  assert.equal(momentoEn(pistas, 33, momentosSala02).etiqueta, 'Almería — 1489')
  assert.equal(momentoEn(pistas, 38.2, momentosSala02).id, 'boabdil')
  assert.equal(momentoEn(pistas, 66.42, momentosSala02).id, 'rendicion')
  assert.equal(momentoEn(pistas, 77.65, momentosSala02).id, 'capitulaciones')
})

test('las pausas entre pistas no se sustituyen por texto de relleno', () => {
  assert.equal(subtituloEn(pistas, 7), '')
  assert.equal(subtituloEn(pistas, 7.67), pistas[1].texto)
  const reproductor = readFileSync(new URL('../src/prologo/reproductor.js', import.meta.url), 'utf8')
  assert.doesNotMatch(reproductor, /Sin texto en este tramo|Los subtítulos aparecerán/)
})

test('búsqueda, repetición y subtítulos mantienen los hitos sincronizados sin mover el contenedor', async () => {
  const { elementos, audio, galeria, hitos } = reproductorDePrueba()
  const progreso = elementos['.sala-progreso']
  const subtitulos = elementos['#subtitulos-sala']
  const texto = elementos['.sala-subtitulo-actual']
  const buscar = (segundos) => {
    progreso.value = String(segundos)
    progreso.emitir('input')
    assert.equal(audio.currentTime, segundos)
  }
  assert.deepEqual(hitos.map((hito) => hito.hidden), [true, true, true])
  buscar(15.999)
  assert.equal(galeria.dataset.momento, 'mapa')
  buscar(16)
  assert.equal(galeria.dataset.momento, 'granada')
  buscar(27.43)
  assert.equal(galeria.dataset.momento, 'fortalezas')
  buscar(30.999)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [true, true, true])
  buscar(31)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [false, true, true])
  buscar(32)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [false, false, true])
  buscar(33)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [false, false, false])
  buscar(31.5)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [false, true, true])
  buscar(0)
  assert.deepEqual(hitos.map((hito) => hito.hidden), [true, true, true])
  assert.equal(galeria.dataset.momento, 'mapa')
  buscar(7)
  assert.equal(texto.textContent, '')
  elementos['.sala-control-subtitulos'].emitir('click')
  assert.equal(texto.hidden, true)
  assert.equal(subtitulos.hidden, false)
  elementos['.sala-control-subtitulos'].emitir('click')
  assert.equal(texto.hidden, false)
  buscar(33)
  await audio.play()
  audio.currentTime = audio.duration
  audio.ended = true
  audio.pause()
  audio.emitir('ended')
  assert.deepEqual(hitos.map((hito) => hito.hidden), [true, true, true])
  elementos['.sala-repetir'].emitir('click')
  await Promise.resolve()
  assert.equal(audio.currentTime, 0)
  assert.equal(galeria.dataset.momento, 'mapa')
  assert.deepEqual(hitos.map((hito) => hito.hidden), [true, true, true])
})

test('el pergamino persiste al terminar y un salto al final no habilita el examen', async () => {
  let examenVisible = false
  const { elementos, audio, galeria } = reproductorDePrueba({
    alCompletar: () => { examenVisible = true },
    opciones: {
      mantenerMomentoFinal: true,
      alActualizar: ({ finalizado }) => { if (!finalizado) examenVisible = false },
    },
  })
  const progreso = elementos['.sala-progreso']
  progreso.value = String(audio.duration)
  progreso.emitir('input')
  audio.ended = true
  audio.emitir('ended')
  assert.equal(galeria.dataset.momento, 'capitulaciones')
  assert.equal(elementos['.sala-subtitulo-actual'].textContent, '')
  assert.equal(examenVisible, false)

  elementos['.sala-repetir'].emitir('click')
  await Promise.resolve()
  assert.equal(galeria.dataset.momento, 'mapa')
  assert.equal(examenVisible, false)
  // Se contabiliza el avance natural, nunca un salto de la barra.
  for (let segundo = 1; segundo <= 108; segundo++) {
    audio.currentTime = segundo
    audio.emitir('timeupdate')
  }
  audio.currentTime = audio.duration
  audio.ended = true
  audio.pause()
  audio.emitir('ended')
  assert.equal(galeria.dataset.momento, 'capitulaciones')
  assert.equal(examenVisible, true)

  // En un elemento <audio> real, buscar hacia atrás sale del estado ended.
  audio.ended = false
  progreso.value = '66.42'
  progreso.emitir('input')
  assert.equal(galeria.dataset.momento, 'rendicion')
  assert.equal(examenVisible, false)
  audio.currentTime = 77.65
  audio.ended = false
  audio.emitir('seeked')
  assert.equal(galeria.dataset.momento, 'capitulaciones')
  assert.equal(examenVisible, false)
  audio.currentTime = audio.duration
  audio.ended = true
  audio.emitir('ended')
  assert.equal(examenVisible, true)
})

test('el escenario importa los cinco recursos y CSS mantiene un lienzo aislado con dimensiones explícitas', () => {
  const escena = readFileSync(new URL('../src/prologo/escena-02.js', import.meta.url), 'utf8')
  const reproductor = readFileSync(new URL('../src/prologo/reproductor.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/prologo/escena-02.css', import.meta.url), 'utf8')
  for (const recurso of [
    'mapa-granada.png',
    'granada-1491.png',
    'boabdil-escena.png',
    'capitulaciones.png',
    'rendicion-granada.png',
  ]) assert.match(escena, new RegExp(recurso.replace('.', '\\.')))
  assert.match(escena, /class="sala-02-escenario"/)
  assert.match(escena, /class="sala-02-galeria" data-momento="mapa"/)
  assert.match(escena, /data-hito-inicio="31"[\s\S]*?Málaga/)
  assert.match(escena, /data-hito-inicio="32"[\s\S]*?Baza/)
  assert.match(escena, /data-hito-inicio="33"[\s\S]*?Almería/)
  assert.doesNotMatch(escena, /class="sala-escenario sala-02-escenario"/)
  assert.match(reproductor, /querySelector\('\.sala-02-galeria'\)/)
  assert.match(reproductor, /--sala-02-instante/)
  assert.match(reproductor, /dataset\.reproduccion/)
  assert.match(reproductor, /subtitulos\.classList\.contains\('sala-02-subtitulos'\)/)
  assert.match(reproductor, /subtitulo\.hidden = !subtitulo\.hidden/)
  assert.match(escena, /mantenerMomentoFinal:\s*true/)
  assert.match(escena, /class="sala-02-examinar"[^>]*hidden/)
  assert.match(escena, /<dialog class="sala-02-introduccion"[^>]*aria-labelledby=/)
  assert.match(escena, /introduccion\.showModal\(\)/)
  assert.match(escena, /introduccion\.close\(\)/)
  assert.match(css, /\.sala-02-examinar\[hidden\]\s*\{\s*display:\s*none;\s*\}/)
  assert.match(css, /\.sala-02-escenario\s*\{[\s\S]*?position:\s*relative[\s\S]*?height:\s*100%/)
  assert.match(css, /\.sala-02-galeria\s*\{[\s\S]*?position:\s*absolute[\s\S]*?inset:\s*var\(--sala-02-marco\)/)
  assert.match(css, /\.sala-02-contenido\s*\{[\s\S]*?grid-template-rows:\s*auto minmax\(0, 1fr\) var\(--sala-02-subtitulos-alto\) auto/)
  assert.match(css, /\.sala-02-contenido\s*\{[\s\S]*?align-self:\s*stretch[\s\S]*?margin:\s*0\s+auto/)
  assert.doesNotMatch(css, /\.sala-02-contenido\s*\{[\s\S]*?margin:\s*auto/)
  assert.match(css, /--sala-02-subtitulos-alto:\s*clamp/)
  assert.match(css, /\.sala-02-subtitulos\s*\{[\s\S]*?block-size:\s*100%[\s\S]*?overflow:\s*hidden/)
  assert.match(css, /\.sala-02-hito\[hidden\]\s*\{\s*display:\s*none;\s*\}/)
  assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length)
  assert.match(css, /@keyframes sala-02-mapa/)
  assert.match(css, /@keyframes sala-02-granada/)
  assert.match(css, /@keyframes sala-02-boabdil/)
  assert.match(css, /@keyframes sala-02-capitulaciones/)
  assert.match(css, /@keyframes sala-02-rendicion/)
  assert.match(css, /prefers-reduced-motion: reduce/)
})

test('el pergamino presenta las dos apariciones sin controles, y conserva la síntesis y la invitación exactas', () => {
  const escena = readFileSync(new URL('../src/prologo/escena-02.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/prologo/escena-02.css', import.meta.url), 'utf8')
  assert.match(css, /\[data-momento='capitulaciones'\] \.sala-02-documento/)
  assert.match(escena, /REAL DE LA VEGA DE GRANADA<br \/>25 DE NOVIEMBRE DE 1491/)
  assert.match(escena, /Un acuerdo para la entrega de Granada que establecía condiciones para sus habitantes, sus bienes, su religión y sus costumbres\./)
  assert.match(escena, /Recreación divulgativa del documento histórico\./)
  assert.match(escena, /La rendición fue firmada\. Pero ¿qué se prometió realmente a sus habitantes\?/)
  assert.match(escena, /invitacion\.hidden = !visible/)
  assert.match(escena, /acreditada = true[\s\S]*?escribirSesion\(CLAVE_ESCUCHA, 'acreditada'\)/)
  assert.match(css, /\.sala-02-invitacion\[hidden\] \{ display: none; \}/)
  assert.match(css, /pointer-events: none/)
})

test('el diálogo reutilizado ofrece tres páginas, paginación acotada, cierre y foco', () => {
  const escena = readFileSync(new URL('../src/prologo/escena-02.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/prologo/escena-02.css', import.meta.url), 'utf8')
  assert.equal((escena.match(/<dialog /g) ?? []).length, 1)
  assert.equal((escena.match(/<section class="sala-02-pagina"/g) ?? []).length, 3)
  for (const texto of [
    'La libertad religiosa',
    'La protección de las personas y sus propiedades',
    'Una forma de vida bajo un nuevo poder',
    'Estas condiciones formaban parte del acuerdo de entrega de la ciudad. Sin embargo, su cumplimiento cambiaría profundamente en los años posteriores.',
    'La rendición debía evitar un asalto final a la ciudad y establecer las condiciones de su incorporación al dominio de los Reyes Católicos.',
    'La convivencia prometida en el acuerdo entraría posteriormente en conflicto con las políticas de conversión religiosa y los cambios impuestos por las nuevas autoridades.',
  ]) assert.ok(escena.includes(texto))
  assert.match(escena, /anterior\.disabled = indice === 0/)
  assert.match(escena, /siguiente\.disabled = indice === paginas\.length - 1/)
  assert.match(escena, /paginas\[indice\]\.querySelector\('h3'\)\.focus/)
  assert.match(escena, /introduccion\.addEventListener\('close'/)
  assert.match(css, /\.sala-02-pagina\[hidden\] \{ display: none; \}/)
})

test('el consejo conserva las tres situaciones aprobadas y solo admite el acierto de cada una', () => {
  assert.deepEqual(situacionesConsejo.map(({ tema, correcta }) => [tema, correcta]), [
    ['LA FE DE GRANADA', 1], ['LAS CASAS Y LAS TIERRAS', 0], ['LAS PROMESAS DEL FUTURO', 2],
  ])
  assert.equal(situacionesConsejo[0].contexto, 'Un representante de la comunidad musulmana pregunta qué ocurrirá con sus mezquitas y sus prácticas religiosas.')
  assert.equal(situacionesConsejo[1].opciones[0], 'El acuerdo contempla la protección de sus personas y propiedades.')
  assert.equal(situacionesConsejo[2].explicacion, 'Las promesas de 1491 deben distinguirse de los acontecimientos posteriores, incluidas las políticas de conversión religiosa.')
  for (const [indice, situacion] of situacionesConsejo.entries()) {
    assert.equal(situacion.opciones.length, 3)
    for (let opcion = 0; opcion < 3; opcion++) {
      assert.equal(evaluarConsejo(indice, opcion), opcion === situacion.correcta)
    }
  }
  assert.equal(evaluarConsejo(3, 0), false)
  assert.equal(evaluarConsejo(-1, 1), false)
})

test('solo se recupera progreso válido y el acceso del consejo depende del cierre escuchado', () => {
  for (let numero = 0; numero <= 3; numero++) assert.equal(leerProgresoConsejo(String(numero)), numero)
  for (const corrupto of ['-1', '4', '1.5', 'malformado', '{}']) assert.equal(leerProgresoConsejo(corrupto), 0)
  const escena = readFileSync(new URL('../src/prologo/escena-02.js', import.meta.url), 'utf8')
  assert.match(escena, /const CLAVE_ESCUCHA = 'legado:sala-02-escucha:v1'/)
  assert.match(escena, /const CLAVE_CONSEJO = 'legado:sala-02-consejo:v1'/)
  assert.match(escena, /if \(!acreditada \|\| examinar\.hidden && !consejoVisible\) return/)
  assert.match(escena, /if \(paginaActual !== 2 \|\| !acreditada\) return/)
  assert.match(escena, /if \(!consejoVisible \|\| !acreditada\) return/)
  assert.match(escena, /seguimiento acredita escucha efectiva/)
  assert.match(escena, /escribirSesion\(CLAVE_CONSEJO, String\(resueltas\)\)/)
  assert.match(escena, /resueltas = 0[\s\S]*?escribirSesion\(CLAVE_CONSEJO, '0'\)/)
  assert.match(escena, /origenDocumento === 'consejo' && consejoVisible/)
  assert.doesNotMatch(escena, /legado:coleccion:v1|legado:salas:v1|concluirYGuardar/)
})

test('la reclamación exige escucha, tres aciertos y la vista final, no un simple salto o URL', () => {
  const completo = { visible: true, acreditada: true, resueltas: 3,
    escuchaGuardada: 'acreditada', progresoGuardado: '3' }
  assert.equal(puedeReclamarConsejo(completo), true)
  for (const cambio of [
    { visible: false }, { acreditada: false }, { resueltas: 2 },
    { escuchaGuardada: null }, { progresoGuardado: '2' }, { progresoGuardado: '4' },
  ]) assert.equal(puedeReclamarConsejo({ ...completo, ...cambio }), false)
  assert.equal(puedeReclamarConsejo({ ...completo, escuchaGuardada: null, progresoGuardado: null }), true)
  assert.equal(puedeReclamarConsejo({ ...completo, acreditada: false, escuchaGuardada: null, progresoGuardado: null }), false)
  const escena = readFileSync(new URL('../src/prologo/escena-02.js', import.meta.url), 'utf8')
  assert.match(escena, /puedeReclamarConsejo\(\{/)
  assert.match(escena, /if \(alReclamar\(\)\) return/)
  assert.match(escena, /Reclamar mi legado/)
  assert.match(escena, /obtenerDesbloqueadas\(\)\.includes\('boabdil'\)/)
})
