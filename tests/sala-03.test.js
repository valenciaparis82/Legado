import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { createServer } from 'vite'
import {
  ANCHO_MAPA, ALTO_MAPA, escalaMinima, vistaInicial, desplazar, acercar, ZOOM_MAXIMO,
} from '../src/sala-03/navegacion-mapa.js'
import { etapas, estadoInicialEtapas } from '../src/sala-03/etapas.js'
import { posicionesMarcadores, posicionEnMapa } from '../src/sala-03/posiciones-marcadores.js'
import { crearReproduccionPartida, VELOCIDAD_VIDEO } from '../src/sala-03/reproduccion-partida.js'
import { crearReproduccionCanarias } from '../src/sala-03/reproduccion-canarias.js'
import { crearRutaCanarias, crearAnimacionCanarias, DURACION_NAVEGACION } from '../src/sala-03/navegacion-canarias.js'
import { crearRutaAtlantico, DURACION_ATLANTICO } from '../src/sala-03/navegacion-atlantico.js'
import { crearRutaGuanahani, DURACION_GUANAHANI } from '../src/sala-03/navegacion-guanahani.js'

function medioSimulado() {
  const eventos = new Map()
  return {
    hidden: true, paused: true, ended: false, currentTime: 0,
    classList: { add() {}, remove() {} },
    addEventListener(tipo, fn) { eventos.set(tipo, fn) },
    removeEventListener(tipo) { eventos.delete(tipo) },
    emitir(tipo, propiedades = {}) { eventos.get(tipo)?.({ key: '', preventDefault() {}, ...propiedades }) },
    play() { this.paused = false; this.reproducciones = (this.reproducciones ?? 0) + 1; return Promise.resolve() },
    pause() { this.paused = true },
    load() {},
    removeAttribute(atributo) { delete this[atributo] },
    eventos,
  }
}

test('Canarias: reproducción con sonido a velocidad normal, final único y repetición voluntaria', async () => {
  const video = medioSimulado()
  const capa = medioSimulado()
  const clases = new Set()
  capa.classList = { add: (nombre) => clases.add(nombre), remove: (nombre) => clases.delete(nombre) }
  const reproducir = medioSimulado()
  const saltar = medioSimulado()
  const aviso = medioSimulado()
  saltar.focus = () => {}
  let fichas = 0
  const reproductor = crearReproduccionCanarias({
    video, capa, reproducir, saltar, aviso, videoUrl: '/canarias.mp4',
    alCompletar: () => { fichas++ },
  })
  reproductor.iniciar()
  reproductor.iniciar()
  assert.equal(video.reproducciones, 1)
  assert.equal(video.src, '/canarias.mp4')
  assert.equal(video.muted, false)
  assert.equal(video.playbackRate, 1)
  assert.equal(capa.hidden, false)
  assert.ok(clases.has('sala-03-cine--visible'))
  video.emitir('ended')
  saltar.emitir('click')
  assert.equal(fichas, 1)
  assert.equal(capa.hidden, true)
  assert.equal(clases.has('sala-03-cine--visible'), false)
  reproductor.iniciar()
  assert.equal(video.reproducciones, 2)
  assert.ok(clases.has('sala-03-cine--visible'))
  saltar.emitir('click')
  video.emitir('ended')
  assert.equal(fichas, 2)
  reproductor.iniciar()
  reproductor.limpiar()
  assert.equal(fichas, 2)
  assert.equal(clases.has('sala-03-cine--visible'), false)
  assert.equal(video.eventos.size, 0)
  assert.equal(capa.eventos.size, 0)
})

test('Canarias: bloqueo de autoplay, reintento y error del vídeo nunca atrapan al visitante', async () => {
  const video = medioSimulado()
  const capa = medioSimulado()
  let visible = false
  capa.classList = {
    add: (nombre) => { if (nombre === 'sala-03-cine--visible') visible = true },
    remove: (nombre) => { if (nombre === 'sala-03-cine--visible') visible = false },
  }
  const reproducir = medioSimulado()
  const saltar = medioSimulado()
  const aviso = medioSimulado()
  reproducir.focus = () => { reproducir.enFoco = true }
  saltar.focus = () => {}
  let fichas = 0
  video.play = () => Promise.reject(new Error('Autoplay bloqueado'))
  const reproductor = crearReproduccionCanarias({
    video, capa, reproducir, saltar, aviso, videoUrl: '/canarias.mp4',
    alCompletar: () => { fichas++ },
  })
  reproductor.iniciar()
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(reproducir.hidden, false)
  assert.equal(reproducir.enFoco, true)
  assert.equal(aviso.hidden, false)
  assert.equal(visible, true)
  video.play = () => Promise.resolve()
  reproducir.emitir('click')
  assert.equal(reproducir.hidden, true)
  video.emitir('error')
  assert.equal(reproducir.hidden, false)
  capa.emitir('keydown', { key: 'Escape' })
  assert.equal(fichas, 1)
  assert.equal(capa.hidden, true)
  assert.equal(visible, false)
  reproductor.limpiar()
})

test('la voz no se adelanta: el vídeo no salta fotogramas mientras se reproduce', async () => {
  const video = medioSimulado(); const audio = medioSimulado()
  const capa = medioSimulado(); const saltar = medioSimulado()
  const reintentar = medioSimulado(); const aviso = medioSimulado()
  let avances = 0
  const reproductor = crearReproduccionPartida({
    video, audio, capa, saltar, reintentar, aviso,
    videoUrl: '/salida.mp4', audioUrl: '/voz.mp3', alCompletar: () => { avances++ },
  })
  assert.equal(video.src, undefined)
  reproductor.iniciar()
  reproductor.iniciar()
  assert.equal(video.reproducciones, 1)
  assert.equal(audio.reproducciones, 1)
  assert.equal(video.muted, true)
  assert.ok(Math.abs(VELOCIDAD_VIDEO - 0.837) < 0.001)
  assert.equal(video.playbackRate, VELOCIDAD_VIDEO)
  assert.ok(Math.abs(8 / video.playbackRate - 366 * 1152 / 44100) < 1e-10)
  video.currentTime = 3
  audio.currentTime = 2
  video.emitir('timeupdate')
  assert.equal(audio.currentTime, 2)
  assert.equal(video.currentTime, 3)
  video.currentTime = 1
  audio.emitir('timeupdate')
  assert.equal(video.currentTime, 1)
  assert.equal(audio.currentTime, 2)
  assert.equal(video.eventos.has('timeupdate'), false)
  assert.equal(audio.eventos.has('timeupdate'), false)
  video.paused = true
  video.emitir('pause')
  assert.equal(audio.paused, true)
  await Promise.resolve()
  await Promise.resolve()
  video.paused = false
  video.currentTime = 4
  video.emitir('play')
  assert.equal(audio.reproducciones, 2)
  assert.equal(audio.currentTime, 2)
  assert.equal(video.currentTime, 2 * VELOCIDAD_VIDEO)
  video.duration = 8
  video.currentTime = 8
  video.emitir('pause')
  assert.equal(audio.paused, false)
  video.ended = true
  video.emitir('ended')
  assert.equal(avances, 0)
  assert.equal(audio.paused, false)
  audio.ended = true
  audio.emitir('ended')
  assert.equal(avances, 1)
  assert.equal(audio.paused, true)
  assert.equal(video.src, undefined)
  saltar.emitir('click')
  assert.equal(avances, 1)
  video.playbackRate = 1
  video.ended = false
  audio.ended = false
  reproductor.iniciar()
  assert.equal(video.playbackRate, VELOCIDAD_VIDEO)
  audio.ended = true
  audio.emitir('ended')
  assert.equal(avances, 2)
  assert.equal(audio.paused, true)
  saltar.emitir('click')
  assert.equal(avances, 2)
  reproductor.iniciar()
  saltar.emitir('click')
  assert.equal(avances, 3)
  reproductor.limpiar()
  assert.equal(video.eventos.size, 0)
  assert.equal(audio.eventos.size, 0)
})

test('error de reproducción ofrece reintentar o saltar; salir no completa ni deja audio activo', async () => {
  const video = medioSimulado(); const audio = medioSimulado()
  const capa = medioSimulado(); const saltar = medioSimulado()
  const reintentar = medioSimulado(); const aviso = medioSimulado()
  let avances = 0
  video.play = () => Promise.reject(new Error('bloqueado'))
  const reproductor = crearReproduccionPartida({
    video, audio, capa, saltar, reintentar, aviso,
    videoUrl: '/salida.mp4', audioUrl: '/voz.mp3', alCompletar: () => { avances++ },
  })
  reproductor.iniciar()
  await new Promise((resolver) => setImmediate(resolver))
  assert.equal(aviso.hidden, false)
  assert.equal(reintentar.hidden, false)
  assert.equal(audio.paused, true)
  reintentar.emitir('click')
  capa.emitir('keydown', { key: 'Escape' })
  assert.equal(avances, 1)
  reproductor.iniciar()
  reproductor.limpiar()
  assert.equal(audio.paused, true)
  assert.equal(avances, 1)
})

test('solo Palos es visible; las cuatro posiciones son provisionales y normalizadas', () => {
  assert.deepEqual(etapas.map(({ id }) => id), ['palos', 'canarias', 'atlantico', 'guanahani'])
  assert.deepEqual(estadoInicialEtapas(), {
    palos: 'disponible', canarias: 'oculta', atlantico: 'oculta', guanahani: 'oculta',
  })
  for (const { id } of etapas) {
    const { x, y } = posicionesMarcadores[id]
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1)
  }
  const { x, y } = posicionEnMapa(posicionesMarcadores.palos, ANCHO_MAPA, ALTO_MAPA)
  const inicial = vistaInicial(850, 450)
  for (const vista of [
    inicial,
    desplazar(inicial, 90, 35, 850, 450),
    acercar(inicial, 1.5, 720, 140, 850, 450),
  ]) {
    const pixelPantalla = { x: vista.x + x * vista.escala, y: vista.y + y * vista.escala }
    assert.ok(Math.abs((pixelPantalla.x - vista.x) / vista.escala - x) < 1e-8)
    assert.ok(Math.abs((pixelPantalla.y - vista.y) / vista.escala - y) < 1e-8)
  }
})

test('la curva avanza siempre oeste-suroeste a velocidad casi constante', () => {
  const inicio = { x: 0.8216666666666667, y: 0.3416666666666666 }
  const ruta = crearRutaCanarias(inicio)
  const puntos = Array.from({ length: 15 }, (_, i) => ruta.enProgreso(i / 14))
  assert.equal(DURACION_NAVEGACION, 7000)
  assert.equal(puntos[0].x, 0)
  assert.equal(puntos[0].y, 0)
  assert.equal(puntos[14].x, ruta.fin.x - ruta.inicio.x)
  assert.equal(puntos[14].y, ruta.fin.y - ruta.inicio.y)
  const distancias = puntos.slice(1).map((p, i) => Math.hypot(p.x - puntos[i].x, p.y - puntos[i].y))
  const media = ruta.total / 14
  for (const distancia of distancias) assert.ok(Math.abs(distancia - media) / media < 0.03)
  for (let i = 1; i < puntos.length; i++) {
    assert.ok(puntos[i].x < puntos[i - 1].x)
    assert.ok(puntos[i].y > puntos[i - 1].y)
  }
  const directo = Math.hypot(ruta.fin.x - ruta.inicio.x, ruta.fin.y - ruta.inicio.y)
  assert.ok(ruta.total / directo < 1.05)
  assert.ok(puntos.every(({ giro }) => giro <= 0 && giro >= -12))
  assert.ok(ruta.fin.x < posicionesMarcadores.canarias.x * ANCHO_MAPA)
  assert.match(ruta.d, /^M .+ Q .+$/)
})

test('un reloj anima una vez; movimiento reducido concluye inmediatamente y limpiar cancela', () => {
  const ruta = crearRutaCanarias({ x: 0.8216666666666667, y: 0.3416666666666666 })
  const pendientes = new Map()
  let secuencia = 0; let llegadas = 0
  const dibujados = []
  const crear = (reducirMovimiento) => crearAnimacionCanarias({
    ruta, reducirMovimiento: () => reducirMovimiento,
    alDibujar: (punto, progreso) => dibujados.push({ punto, progreso }),
    alLlegar: () => { llegadas++ },
    solicitar: (fn) => { const id = ++secuencia; pendientes.set(id, fn); return id },
    cancelar: (id) => pendientes.delete(id),
  })
  const paso = (tiempo) => {
    assert.equal(pendientes.size, 1)
    const [id, fn] = pendientes.entries().next().value
    pendientes.delete(id)
    fn(tiempo)
  }
  const normal = crear(false)
  assert.equal(normal.iniciar(), true)
  assert.equal(normal.iniciar(), false)
  paso(100)
  paso(3600)
  assert.equal(dibujados.at(-1).progreso, 0.5)
  assert.equal(llegadas, 0)
  paso(7100)
  assert.equal(dibujados.at(-1).progreso, 1)
  assert.equal(normal.estado, 'llegada')
  assert.equal(pendientes.size, 0)
  assert.equal(normal.iniciar(), false)
  assert.equal(llegadas, 1)
  const reducido = crear(true)
  assert.equal(reducido.iniciar(), true)
  assert.equal(reducido.estado, 'llegada')
  assert.equal(llegadas, 2)
  assert.equal(pendientes.size, 0)
  const interrumpido = crear(false)
  interrumpido.iniciar()
  paso(100)
  interrumpido.limpiar()
  assert.equal(pendientes.size, 0)
  assert.equal(interrumpido.estado, 'cerrada')
  assert.equal(llegadas, 2)
})

test('el segundo reloj dura 8 s, evita dobles inicios y respeta movimiento reducido', () => {
  const primero = crearRutaCanarias({ x: 0.8216666666666667, y: 0.3416666666666666 })
  const ruta = crearRutaAtlantico(primero.fin)
  let pendiente
  let llegadas = 0
  const dibujados = []
  const crear = (reducir) => crearAnimacionCanarias({
    ruta, duracion: DURACION_ATLANTICO, reducirMovimiento: () => reducir,
    alDibujar: (punto, progreso) => dibujados.push({ punto, progreso }),
    alLlegar: () => { llegadas++ },
    solicitar: (fn) => { pendiente = fn; return 1 },
    cancelar: () => { pendiente = undefined },
  })
  const normal = crear(false)
  assert.equal(normal.iniciar(), true)
  assert.equal(normal.iniciar(), false)
  const inicio = pendiente; pendiente = undefined; inicio(100)
  const mitad = pendiente; pendiente = undefined; mitad(4100)
  assert.equal(normal.progreso, 0.5)
  assert.equal(llegadas, 0)
  const final = pendiente; pendiente = undefined; final(8100)
  assert.equal(normal.estado, 'llegada')
  assert.equal(llegadas, 1)
  assert.equal(normal.iniciar(), false)
  assert.equal(crear(true).iniciar(), true)
  assert.equal(llegadas, 2)
  const interrumpido = crear(false)
  interrumpido.reanudar(0.35)
  interrumpido.limpiar()
  assert.equal(pendiente, undefined)
  assert.equal(dibujados.at(-1).progreso, 0.35)
  const suavizado = crearAnimacionCanarias({
    ruta, duracion: DURACION_ATLANTICO, suavizarLlegada: true,
    reducirMovimiento: () => false,
    alDibujar: (_, visual) => dibujados.push({ progreso: visual }),
    alLlegar: () => { llegadas++ },
    solicitar: (fn) => { pendiente = fn; return 2 },
    cancelar: () => { pendiente = undefined },
  })
  suavizado.reanudar(0.95)
  assert.equal(suavizado.progreso, 0.95)
  assert.ok(dibujados.at(-1).progreso > 0.95)
  const antes = dibujados.at(-1).progreso
  const reanudacion = pendiente; pendiente = undefined; reanudacion(100)
  assert.ok(Math.abs(dibujados.at(-1).progreso - antes) < 1e-10)
  suavizado.limpiar()
})

// Reconstruye el canal alfa de los PNG originales sin librerías de imágenes.
// En PNG, cada fila puede usar un filtro que depende de su izquierda y/o de
// la fila anterior; contar solo el rectángulo del lienzo ignora los huecos.
function alfaPng(bytes) {
  const ancho = bytes.readUInt32BE(16)
  const alto = bytes.readUInt32BE(20)
  const fragmentos = []
  for (let indice = 8; indice < bytes.length;) {
    const longitud = bytes.readUInt32BE(indice)
    if (bytes.toString('ascii', indice + 4, indice + 8) === 'IDAT') {
      fragmentos.push(bytes.subarray(indice + 8, indice + 8 + longitud))
    }
    indice += longitud + 12
  }
  const datos = inflateSync(Buffer.concat(fragmentos))
  const alfa = new Uint8Array(ancho * alto)
  const paso = ancho * 4
  let anterior = new Uint8Array(paso)
  let offset = 0
  for (let y = 0; y < alto; y++) {
    const filtro = datos[offset++]
    const fila = Uint8Array.from(datos.subarray(offset, offset + paso))
    offset += paso
    for (let k = 0; k < paso; k++) {
      const izquierda = k >= 4 ? fila[k - 4] : 0
      const arriba = anterior[k]
      const diagonal = k >= 4 ? anterior[k - 4] : 0
      let predictor = 0
      if (filtro === 1) predictor = izquierda
      else if (filtro === 2) predictor = arriba
      else if (filtro === 3) predictor = Math.floor((izquierda + arriba) / 2)
      else if (filtro === 4) {
        const estimacion = izquierda + arriba - diagonal
        const a = Math.abs(estimacion - izquierda)
        const b = Math.abs(estimacion - arriba)
        const c = Math.abs(estimacion - diagonal)
        predictor = a <= b && a <= c ? izquierda : b <= c ? arriba : diagonal
      } else assert.equal(filtro, 0)
      fila[k] = (fila[k] + predictor) & 255
    }
    for (let x = 0; x < ancho; x++) alfa[y * ancho + x] = fila[x * 4 + 3]
    anterior = fila
  }
  return { ancho, alto, alfa }
}

// Muestreo de la silueta visible con la anchura y el giro que usa CSS; las
// coordenadas relativas al centro se pueden trasladar al ancla de cada barco.
function siluetaEnPantalla({ ancho, alto, alfa }, anchoCss, orientacion) {
  const altoCss = anchoCss * alto / ancho
  const radianes = -orientacion * Math.PI / 180
  const seno = Math.sin(radianes)
  const coseno = Math.cos(radianes)
  const puntos = []
  for (let y = -Math.ceil(altoCss / 2) - 5; y <= Math.ceil(altoCss / 2) + 5; y++) {
    for (let x = -Math.ceil(anchoCss / 2) - 5; x <= Math.ceil(anchoCss / 2) + 5; x++) {
      const imagenX = Math.round((x * coseno - y * seno + anchoCss / 2) * ancho / anchoCss)
      const imagenY = Math.round((x * seno + y * coseno + altoCss / 2) * alto / altoCss)
      if (imagenX >= 0 && imagenX < ancho && imagenY >= 0 && imagenY < alto
        && alfa[imagenY * ancho + imagenX] > 32) puntos.push([x, y])
    }
  }
  return puntos
}

test('la formación cerca de Palos separa siluetas visibles, no lienzos transparentes', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { flota } = await vite.ssrLoadModule('/src/sala-03/flota.js')
    assert.deepEqual(flota.map(({ id }) => id), ['santa-maria', 'pinta', 'nina'])
    for (const [indice, proporcion] of [1, 0.8, 0.68].entries()) {
      assert.ok(Math.abs(flota[indice].ancho / flota[0].ancho - proporcion) < 1e-10)
    }
    const dimensiones = [[1536, 1024], [1254, 1254], [1254, 1254]]
    const siluetas = []
    for (const [indice, barco] of flota.entries()) {
      const nombre = ['santa-maria', 'pinta', 'niña'][indice]
      const bytes = readFileSync(new URL(`../images/sala-03/barcos/${nombre}.png`, import.meta.url))
      assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
      assert.equal(bytes.readUInt32BE(16), dimensiones[indice][0])
      assert.equal(bytes.readUInt32BE(20), dimensiones[indice][1])
      assert.equal(bytes[25], 6) // RGBA: incluye canal de transparencia.
      assert.match(decodeURI(barco.imagen), new RegExp(`${nombre}\\.png`))
      assert.ok(barco.posicion.x < posicionesMarcadores.palos.x)
      assert.ok(barco.posicion.y > 0 && barco.posicion.y < 1)
      assert.equal(typeof barco.orientacion, 'number')
      const imagen = alfaPng(bytes)
      assert.ok(imagen.alfa.filter((valor) => valor > 16).length < imagen.ancho * imagen.alto / 2)
      siluetas.push(siluetaEnPantalla(imagen, barco.ancho, barco.orientacion))
    }
    const xs = flota.map(({ posicion }) => posicion.x)
    assert.ok(xs[0] < xs[1] && xs[0] < xs[2])
    assert.ok(Math.max(...xs) - Math.min(...xs) <= 0.07)
    for (const [anchoVisor, altoVisor] of [[850, 450], [720, 360]]) {
      for (const zoom of [1, ZOOM_MAXIMO]) {
        const escala = escalaMinima(anchoVisor, altoVisor) * zoom
        const centros = flota.map(({ posicion }) => [
          Math.round(posicion.x * ANCHO_MAPA * escala),
          Math.round(posicion.y * ALTO_MAPA * escala),
        ])
        for (let i = 0; i < flota.length; i++) {
          for (let j = i + 1; j < flota.length; j++) {
            const [dx, dy] = [centros[j][0] - centros[i][0], centros[j][1] - centros[i][1]]
            const pintados = new Set(siluetas[i].map(([x, y]) => `${x},${y}`))
            for (const [x, y] of siluetas[j]) {
              // Dos píxeles de margen en cada dirección entre casco, mástil y velas.
              for (let bordeY = -2; bordeY <= 2; bordeY++) {
                for (let bordeX = -2; bordeX <= 2; bordeX++) {
                  assert.ok(!pintados.has(`${x + dx + bordeX},${y + dy + bordeY}`),
                    `${flota[i].nombre} / ${flota[j].nombre}: ${anchoVisor}×${altoVisor}, zoom ${zoom}`)
                }
              }
            }
          }
          for (const id of ['palos', 'canarias']) {
            const { x, y } = posicionesMarcadores[id]
            const centroMarcador = [Math.round(x * ANCHO_MAPA * escala), Math.round(y * ALTO_MAPA * escala)]
            for (const [px, py] of siluetas[i]) {
              const dx = centros[i][0] + px - centroMarcador[0]
              const dy = centros[i][1] + py - centroMarcador[1]
              assert.ok(dx * dx + dy * dy >= 26 * 26, `${flota[i].nombre} tapa ${id}`)
            }
          }
        }
      }
    }
  } finally { await vite.close() }
})

test('la formación mantiene sus anclas relativas durante toda la curva y evita los marcadores', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { flota } = await vite.ssrLoadModule('/src/sala-03/flota.js')
    const centro = {
      x: flota.reduce((suma, barco) => suma + barco.posicion.x, 0) / 3,
      y: flota.reduce((suma, barco) => suma + barco.posicion.y, 0) / 3,
    }
    const ruta = crearRutaCanarias(centro)
    const imagenes = ['santa-maria', 'pinta', 'niña'].map((nombre) =>
      alfaPng(readFileSync(new URL(`../images/sala-03/barcos/${nombre}.png`, import.meta.url))))
    for (const [anchoVisor, altoVisor] of [[720, 360], [850, 450]]) {
      for (const zoom of [1, ZOOM_MAXIMO]) {
        const escala = escalaMinima(anchoVisor, altoVisor) * zoom
        for (let paso = 0; paso <= 28; paso++) {
          const avance = ruta.enProgreso(paso / 28)
          const centros = flota.map(({ posicion }) => [
            Math.round(posicion.x * ANCHO_MAPA * escala + avance.x * escala),
            Math.round(posicion.y * ALTO_MAPA * escala + avance.y * escala),
          ])
          const mascaras = flota.map(({ ancho, orientacion }, i) =>
            siluetaEnPantalla(imagenes[i], ancho, orientacion + avance.giro))
          for (let i = 0; i < 3; i++) {
            for (let j = i + 1; j < 3; j++) {
              const pintados = new Set(mascaras[i].map(([x, y]) => `${x + centros[i][0]},${y + centros[i][1]}`))
              for (const [x, y] of mascaras[j]) {
                for (let dy = -2; dy <= 2; dy++) {
                  for (let dx = -2; dx <= 2; dx++) {
                    assert.ok(!pintados.has(`${x + centros[j][0] + dx},${y + centros[j][1] + dy}`),
                      `Siluetas cruzadas en ${paso}/28, ${anchoVisor}×${altoVisor}, zoom ${zoom}`)
                  }
                }
              }
            }
            for (const id of ['palos', 'canarias']) {
              const marcador = posicionesMarcadores[id]
              const mx = Math.round(marcador.x * ANCHO_MAPA * escala)
              const my = Math.round(marcador.y * ALTO_MAPA * escala)
              for (const [x, y] of mascaras[i]) {
                const dx = centros[i][0] + x - mx
                const dy = centros[i][1] + y - my
                assert.ok(dx * dx + dy * dy >= 26 * 26,
                  `${flota[i].nombre} cubre ${id} en ${paso}/28`)
              }
            }
          }
        }
      }
    }
  } finally { await vite.close() }
})

test('el segundo tramo continúa el centro y rumbo de Canarias, con duración acorde a la distancia', () => {
  const inicio = crearRutaCanarias({ x: 0.8216666666666667, y: 0.3416666666666666 })
  const ruta = crearRutaAtlantico(inicio.fin)
  const puntos = Array.from({ length: 33 }, (_, i) => ruta.enProgreso(i / 32))
  assert.equal(DURACION_NAVEGACION, 7000)
  assert.equal(DURACION_ATLANTICO, 8000)
  assert.deepEqual(ruta.inicio, inicio.fin)
  assert.deepEqual(puntos[0], { x: 0, y: 0, giro: 0, distancia: 0 })
  assert.ok(Math.abs(puntos.at(-1).x - (ruta.fin.x - inicio.fin.x)) < 1e-8)
  assert.ok(Math.abs(puntos.at(-1).y - (ruta.fin.y - inicio.fin.y)) < 1e-8)
  assert.match(ruta.d, /^M .+ C .+$/)
  const previo = { x: inicio.fin.x - inicio.control.x, y: inicio.fin.y - inicio.control.y }
  const nuevo = { x: ruta.control1.x - ruta.inicio.x, y: ruta.control1.y - ruta.inicio.y }
  assert.ok(Math.abs(previo.x * nuevo.y - previo.y * nuevo.x) < 1e-8, 'las tangentes se alinean en la unión')
  const distancias = puntos.slice(1).map((p, i) => Math.hypot(p.x - puntos[i].x, p.y - puntos[i].y))
  assert.ok(distancias.every((d) => Math.abs(d - ruta.total / 32) / (ruta.total / 32) < 0.03))
  assert.ok(puntos.every((p, i) => i === 0 || p.x < puntos[i - 1].x))
  assert.ok(puntos.every(({ giro }) => Math.abs(giro) <= 15))
  assert.ok(Math.abs(ruta.total / 8 - inicio.total / 7) < 4)
  // El mapa se amplía al menos un 12 %: el centro queda a ~81 px en
  // 850×450 y el barco más próximo a ~49 px, sin tapar el marcador.
  const escala = escalaMinima(850, 450)
  assert.ok((ruta.fin.x - posicionesMarcadores.atlantico.x * ANCHO_MAPA) * escala < 85)
  assert.ok((ruta.fin.x + (0.79 - 0.8216666666666667) * ANCHO_MAPA
    - posicionesMarcadores.atlantico.x * ANCHO_MAPA) * escala < 50)
})

test('el segundo tramo conserva siluetas separadas y sigue el corredor marítimo de la carta', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { flota } = await vite.ssrLoadModule('/src/sala-03/flota.js')
    const centro = {
      x: flota.reduce((suma, barco) => suma + barco.posicion.x, 0) / 3,
      y: flota.reduce((suma, barco) => suma + barco.posicion.y, 0) / 3,
    }
    const primerTramo = crearRutaCanarias(centro)
    const ruta = crearRutaAtlantico(primerTramo.fin)
    const finalCanarias = primerTramo.enProgreso(1)
    const imagenes = ['santa-maria', 'pinta', 'niña'].map((nombre) =>
      alfaPng(readFileSync(new URL(`../images/sala-03/barcos/${nombre}.png`, import.meta.url))))
    for (const [anchoVisor, altoVisor] of [[720, 360], [850, 450]]) {
      for (const zoom of [1, ZOOM_MAXIMO]) {
        const escala = escalaMinima(anchoVisor, altoVisor) * zoom
        for (let paso = 0; paso <= 32; paso++) {
          const avance = ruta.enProgreso(paso / 32)
          const centros = flota.map(({ posicion }) => [
            Math.round((posicion.x * ANCHO_MAPA + finalCanarias.x + avance.x) * escala),
            Math.round((posicion.y * ALTO_MAPA + finalCanarias.y + avance.y) * escala),
          ])
          const mascaras = flota.map(({ ancho, orientacion }, i) =>
            siluetaEnPantalla(imagenes[i], ancho, orientacion + finalCanarias.giro + avance.giro))
          for (let i = 0; i < 3; i++) {
            const x = centros[i][0] / (ANCHO_MAPA * escala)
            const y = centros[i][1] / (ALTO_MAPA * escala)
            // Corredor abierto identificado en la carta: quedan al oeste de
            // Canarias, al este de los ornamentos y al norte de las Antillas.
            assert.ok(x > 0.54 && x < 0.77 && y > 0.38 && y < 0.55,
              `${flota[i].nombre} sale del corredor marítimo en ${paso}/32`)
            for (let j = i + 1; j < 3; j++) {
              const pintados = new Set(mascaras[i].map(([px, py]) => `${px + centros[i][0]},${py + centros[i][1]}`))
              for (const [px, py] of mascaras[j]) {
                for (let dy = -2; dy <= 2; dy++) {
                  for (let dx = -2; dx <= 2; dx++) {
                    assert.ok(!pintados.has(`${px + centros[j][0] + dx},${py + centros[j][1] + dy}`),
                      `Siluetas cruzadas en ${paso}/32, ${anchoVisor}×${altoVisor}, zoom ${zoom}`)
                  }
                }
              }
            }
            const mx = Math.round(posicionesMarcadores.atlantico.x * ANCHO_MAPA * escala)
            const my = Math.round(posicionesMarcadores.atlantico.y * ALTO_MAPA * escala)
            for (const [px, py] of mascaras[i]) {
              const dx = centros[i][0] + px - mx
              const dy = centros[i][1] + py - my
              assert.ok(dx * dx + dy * dy >= 26 * 26, `${flota[i].nombre} cubre el marcador atlántico en ${paso}/32`)
            }
          }
        }
      }
    }
  } finally { await vite.close() }
})

test('Guanahaní: unión exacta, rumbo suave, avance uniforme y duración proporcional', () => {
  const primero = crearRutaCanarias({ x: 0.8216666666666667, y: 0.3416666666666666 })
  const segundo = crearRutaAtlantico(primero.fin)
  const tercero = crearRutaGuanahani(segundo.fin)
  const puntos = Array.from({ length: 65 }, (_, i) => tercero.enProgreso(i / 64))
  assert.deepEqual(tercero.inicio, segundo.fin)
  assert.deepEqual(puntos[0], { x: 0, y: 0, giro: 0, distancia: 0 })
  assert.equal(tercero.fin.x / ANCHO_MAPA, 0.255)
  assert.equal(tercero.fin.y / ALTO_MAPA, 0.405)
  assert.equal(DURACION_GUANAHANI, 20_000)
  assert.ok(Math.abs(tercero.total - 1195.5) < 2)
  assert.ok(Math.abs(tercero.total / 20 - segundo.total / 8) < 2)
  const previo = { x: segundo.fin.x - segundo.control2.x, y: segundo.fin.y - segundo.control2.y }
  const siguiente = { x: tercero.control1.x - tercero.inicio.x, y: tercero.control1.y - tercero.inicio.y }
  assert.ok(Math.abs(previo.x * siguiente.y - previo.y * siguiente.x) < 1e-8)
  assert.ok(previo.x * siguiente.x + previo.y * siguiente.y > 0)
  assert.ok(puntos.every((p, i) => i === 0 || p.x < puntos[i - 1].x))
  assert.ok(puntos.every((p, i) => i === 0 || Math.abs(p.giro - puntos[i - 1].giro) < 1))
  assert.ok(puntos.every((p) => Math.abs(p.giro) <= 12))
  assert.ok(Math.abs(puntos.at(-1).x - (tercero.fin.x - tercero.inicio.x)) < 1e-8)
  assert.ok(Math.abs(puntos.at(-1).y - (tercero.fin.y - tercero.inicio.y)) < 1e-8)
  const pasos = puntos.slice(1).map((p, i) => Math.hypot(p.x - puntos[i].x, p.y - puntos[i].y))
  assert.ok(pasos.every((d) => Math.abs(d - tercero.total / 64) / (tercero.total / 64) < 0.04))
})

test('Guanahaní: las tres siluetas mantienen formación sobre mar y no cubren el destino', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { flota } = await vite.ssrLoadModule('/src/sala-03/flota.js')
    const centro = {
      x: flota.reduce((suma, barco) => suma + barco.posicion.x, 0) / 3,
      y: flota.reduce((suma, barco) => suma + barco.posicion.y, 0) / 3,
    }
    const primero = crearRutaCanarias(centro)
    const segundo = crearRutaAtlantico(primero.fin)
    const tercero = crearRutaGuanahani(segundo.fin)
    const previo = primero.enProgreso(1)
    const anterior = segundo.enProgreso(1)
    const imagenes = ['santa-maria', 'pinta', 'niña'].map((nombre) =>
      alfaPng(readFileSync(new URL(`../images/sala-03/barcos/${nombre}.png`, import.meta.url))))
    for (const [anchoVisor, altoVisor] of [[720, 360], [850, 450]]) {
      for (const zoom of [1, ZOOM_MAXIMO]) {
        const escala = escalaMinima(anchoVisor, altoVisor) * zoom
        for (let paso = 0; paso <= 32; paso++) {
          const avance = tercero.enProgreso(paso / 32)
          const centros = flota.map(({ posicion }) => [
            Math.round((posicion.x * ANCHO_MAPA + previo.x + anterior.x + avance.x) * escala),
            Math.round((posicion.y * ALTO_MAPA + previo.y + anterior.y + avance.y) * escala),
          ])
          const mascaras = flota.map(({ ancho, orientacion }, i) =>
            siluetaEnPantalla(imagenes[i], ancho,
              orientacion + previo.giro + anterior.giro + avance.giro))
          for (let i = 0; i < 3; i++) {
            const x = centros[i][0] / (ANCHO_MAPA * escala)
            const y = centros[i][1] / (ALTO_MAPA * escala)
            // Corredor conservador del Atlántico occidental, al norte de
            // las Antillas; no sustituye la revisión visual de costas.
            assert.ok(x > 0.21 && x < 0.63 && y > 0.34 && y < 0.53,
              `${flota[i].nombre} sale del corredor en ${paso}/32`)
            for (let j = i + 1; j < 3; j++) {
              const pintados = new Set(mascaras[i].map(([px, py]) => `${px + centros[i][0]},${py + centros[i][1]}`))
              for (const [px, py] of mascaras[j]) {
                for (let dy = -2; dy <= 2; dy++) {
                  for (let dx = -2; dx <= 2; dx++) {
                    assert.ok(!pintados.has(`${px + centros[j][0] + dx},${py + centros[j][1] + dy}`),
                      `Siluetas superpuestas en ${paso}/32, ${anchoVisor}×${altoVisor}, zoom ${zoom}`)
                  }
                }
              }
            }
            if (paso === 32) {
              const mx = Math.round(posicionesMarcadores.guanahani.x * ANCHO_MAPA * escala)
              const my = Math.round(posicionesMarcadores.guanahani.y * ALTO_MAPA * escala)
              for (const [px, py] of mascaras[i]) {
                const dx = centros[i][0] + px - mx
                const dy = centros[i][1] + py - my
                assert.ok(dx * dx + dy * dy >= 26 * 26, `${flota[i].nombre} tapa Guanahaní`)
              }
            }
          }
        }
      }
    }
  } finally { await vite.close() }
})

test('la vista inicial muestra el este, limita el arrastre y mantiene proporciones', () => {
  for (const [ancho, alto] of [[1200, 640], [750, 360], [390, 650]]) {
    const inicial = vistaInicial(ancho, alto)
    assert.equal(inicial.escala, escalaMinima(ancho, alto))
    assert.ok(inicial.x <= 0)
    assert.ok(inicial.x + ANCHO_MAPA * inicial.escala >= ancho)
    const oeste = desplazar(inicial, 100000, 100000, ancho, alto)
    assert.equal(oeste.x, 0)
    assert.ok(oeste.y <= 0 || ALTO_MAPA * oeste.escala <= alto)
    const este = desplazar(oeste, -100000, -100000, ancho, alto)
    assert.equal(este.x, ancho - ANCHO_MAPA * inicial.escala)
  }
})

test('el zoom mantiene el punto bajo el cursor y nunca excede sus límites', () => {
  assert.equal(ZOOM_MAXIMO, 2)
  const ancho = 1000; const alto = 550
  const inicial = vistaInicial(ancho, alto)
  const x = 760; const y = 260
  const originalX = (x - inicial.x) / inicial.escala
  const ampliada = acercar(inicial, 1.25, x, y, ancho, alto)
  assert.ok(Math.abs((x - ampliada.x) / ampliada.escala - originalX) < 1e-8)
  assert.equal(acercar(ampliada, 100, x, y, ancho, alto).escala, inicial.escala * ZOOM_MAXIMO)
  assert.equal(acercar(ampliada, 0.00001, x, y, ancho, alto).escala, inicial.escala)
  assert.ok(ampliada.x <= 0 && ampliada.x >= ancho - ANCHO_MAPA * ampliada.escala)
})

test('la sala ofrece regreso, llegada audiovisual y recompensa sin alterar el mapa', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearSala03 } = await vite.ssrLoadModule('/src/sala-03/sala-03.js')
    const html = crearSala03()
    assert.match(html, /Rumbo a lo desconocido/)
    assert.match(html, /Etapa 01 — Preparativos de la expedición/)
    assert.match(html, /Gira tu dispositivo para comenzar la travesía/)
    assert.match(html, /Recreación retrospectiva: la representación de América no refleja los conocimientos de Colón en 1492/)
    assert.match(html, /carta-nautica-atlantico-1492.webp/)
    assert.match(html, /class="sala-03-capa"/)
    assert.match(html, /class="sala-03-flota"[^>]*aria-hidden="true"><\/div>/)
    assert.doesNotMatch(html, /data-barco=|barcos\/(?:santa-maria|pinta|niña)\.png/)
    assert.equal((html.match(/class="sala-03-marcador"/g) ?? []).length, 1)
    assert.match(html, /data-etapa="palos"/)
    assert.doesNotMatch(html, /data-etapa="canarias"|data-etapa="atlantico"|data-etapa="guanahani"/)
    assert.doesNotMatch(html, /data-etapa="atlantico"|data-etapa="guanahani"/)
    assert.match(html, /id="sala-03-ficha"[^>]*hidden/)
    assert.match(html, /Conocer la expedición/)
    assert.match(html, /class="sala-03-zarpar">Zarpar/)
    assert.match(html, /class="sala-03-repetir" hidden/)
    assert.match(html, /class="sala-03-rumbo" hidden>Poner rumbo a Canarias/)
    assert.match(html, /class="sala-03-rastro"[^>]*viewBox="0 0 3548 1774"/)
    assert.match(html, /sala-03-rastro-revelar[^>]*stroke-dashoffset="1"/)
    assert.match(html, /id="sala-03-mascara-atlantico"/)
    assert.match(html, /sala-03-rastro-atlantico-revelar[^>]*stroke-dashoffset="1"/)
    assert.match(html, /id="sala-03-mascara-guanahani"/)
    assert.match(html, /sala-03-rastro-guanahani-revelar[^>]*stroke-dashoffset="1"/)
    assert.equal((html.match(/class="sala-03-rastro-trazo"/g) ?? []).length, 3)
    assert.match(html, /class="sala-03-adentrarse" hidden>Adentrarse en el Atlántico/)
    assert.match(html, /class="sala-03-rumbo-guanahani" hidden>Poner rumbo a Guanahaní/)
    assert.match(html, /sala-03-respuesta-estado" role="status"[^>]*><\/p>\s*<button type="button" class="sala-03-continuar" hidden>Continuar travesía/)
    assert.match(html, /Pon a prueba lo aprendido/)
    assert.doesNotMatch(html, /class="sala-03-cine-procedencia"/)
    assert.match(html, /sala-03-guanahani-reproducir" hidden>Ver la llegada a Guanahaní/)
    assert.match(html, /sala-03-atlantico-contenido" hidden>[\s\S]*Guanahaní por sus habitantes/)
    assert.match(html, /<legend>Decisión del navegante<\/legend>/)
    assert.match(html, /data-decision="a"[^>]*>A\. Aprovechar los vientos alisios/)
    assert.match(html, /sala-03-decision-estado" role="status" aria-live="polite"><\/p>\s*<button type="button" class="sala-03-continuar-guanahani" hidden>Continuar hacia Guanahaní/)
    assert.match(html, /sala-03-cine-atlantico" role="dialog" aria-modal="true"[^>]*hidden inert>/)
    assert.match(html, /sala-03-atlantico-reproducir" hidden>Reproducir travesía del Atlántico/)
    assert.match(html, /sala-03-atlantico-saltar">Saltar vídeo y ver la ficha/)
    assert.match(html, /class="sala-03-cine"[^>]*hidden/)
    assert.match(html, /<video playsinline muted preload="none"/)
    assert.doesNotMatch(html, /<video[^>]+src=|<audio[^>]+src=/)
    assert.match(html, /class="sala-03-acercar"/)
    assert.match(html, /class="sala-03-alejar"/)
    assert.match(html, /class="sala-03-restablecer"/)
    assert.match(html, /href="#\/salas">Volver al explorador de salas/)
    assert.match(html, /class="sala-03-reiniciar"[^>]*>.*Reiniciar travesía/)
    assert.match(html, /class="sala-03-pantalla-completa"[^>]*aria-pressed="false"/)
    assert.match(html, /class="sala-03-informacion"[^>]*hidden/)
  } finally { await vite.close() }
  const css = readFileSync(new URL('../src/sala-03/sala-03.css', import.meta.url), 'utf8')
  assert.match(css, /\(orientation: portrait\) and \(hover: none\) and \(pointer: coarse\) and \(max-width: 760px\)/)
  assert.match(css, /touch-action: none/)
  assert.match(css, /touch-action: manipulation/)
  assert.match(css, /scale\(var\(--escala-inversa/)
  assert.match(css, /\.sala-03-flota \{[^}]*pointer-events: none/)
  assert.match(css, /\.sala-03-rastro \{[^}]*pointer-events: none/)
  assert.match(css, /\.sala-03-plano \.sala-03-barco \{[^}]*pointer-events: none/)
  assert.match(css, /\.sala-03-ficha \{[^}]*max-height: calc\(100% - 1rem\);[^}]*overflow: auto/)
  assert.match(css, /\.sala-03-ficha\.sala-03-ficha--aprendizaje \{[^}]*left: 50%;[^}]*max-height: calc\(100% - 1rem\)/)
  assert.match(css, /\.sala-03-marco--aprendizaje::before \{[^}]*background: #020b15a8/)
  assert.match(css, /\.sala-03-ficha :is\([^)]*\.sala-03-continuar[^)]*\) \{[^}]*width: 100%/)
  assert.match(css, /@media \(max-height: 480px\) and \(orientation: landscape\) \{[^}]*\.sala-03-ficha \{[^}]*width:/)
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 480px\) and \(hover: none\) and \(pointer: coarse\)/)
  assert.match(css, /\.sala-03-principal \{ display: grid; grid-template-rows: minmax\(0, 1fr\); padding: 0/)
  assert.match(css, /\.sala-03-experiencia \{ position: relative; grid-template-rows: minmax\(0, 1fr\)/)
  assert.match(css, /\.sala-03-pie \{[^}]*position: absolute;[^}]*pointer-events: none/)
  assert.match(css, /\.en-sala-03 #app:fullscreen \{[^}]*height: 100%/)
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(main, /window\.location\.hash === '#\/prologo\/sala-03'/)
  assert.match(main, /limpiarSala = iniciarSala03\(app, abrirRecompensaColon\)/)
  assert.match(main, /guardarAlDescubrir: idRecompensa === 'colon'/)
})

test('arrastre, rueda, pinza, botones y cambio de tamaño actualizan el mapa y se limpian al salir', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const anterior = globalThis.ResizeObserver
  const anteriorRaf = globalThis.requestAnimationFrame
  const anteriorCancelar = globalThis.cancelAnimationFrame
  const fotogramas = new Map()
  let idFotograma = 0
  globalThis.requestAnimationFrame = (fn) => {
    const id = ++idFotograma
    fotogramas.set(id, fn)
    return id
  }
  globalThis.cancelAnimationFrame = (id) => fotogramas.delete(id)
  let observador
  globalThis.ResizeObserver = class {
    constructor(callback) { this.callback = callback; observador = this }
    observe() { this.callback() }
    disconnect() { this.desconectado = true }
  }
  try {
    const { iniciarSala03 } = await vite.ssrLoadModule('/src/sala-03/sala-03.js')
    function elemento() {
      const eventos = new Map()
      return {
        style: { setProperty(clave, valor) { this[clave] = valor } },
        classList: { add() {}, remove() {} },
        setAttribute(clave, valor) { this[clave] = valor },
        removeAttribute(clave) { delete this[clave] },
        focus() { this.enFoco = true },
        addEventListener(tipo, fn) { eventos.set(tipo, fn) },
        removeEventListener(tipo) { eventos.delete(tipo) },
        emitir(tipo, propiedades = {}) {
          eventos.get(tipo)?.({ preventDefault() {}, ...propiedades })
        },
        eventos,
      }
    }
    const visor = { ...elemento(), clientWidth: 850, clientHeight: 450,
      getBoundingClientRect: () => ({ left: 0, top: 0 }), setPointerCapture() {} }
    const plano = elemento()
    const escalaActual = () => Number(plano.style.transform.match(/scale\(([^)]+)\)/)?.[1])
    const acercarBoton = elemento()
    const alejarBoton = elemento()
    const restablecerBoton = elemento()
    const marcador = { ...elemento(), dataset: { etapa: 'palos' } }
    const ficha = { ...elemento(), hidden: true }
    const cerrarFicha = elemento()
    const estadoFicha = elemento()
    const expedicion = elemento()
    const embarcaciones = { ...elemento(), hidden: true }
    const cine = { ...elemento(), hidden: true }
    const video = { ...elemento(), play() { return Promise.resolve() }, pause() {}, load() {}, removeAttribute() {} }
    const audio = { ...elemento(), play() { return Promise.resolve() }, pause() {}, load() {}, removeAttribute() {} }
    const saltar = elemento()
    const reintentar = { ...elemento(), hidden: true }
    const aviso = { ...elemento(), hidden: true }
    const zarpar = elemento()
    const repetir = { ...elemento(), hidden: true }
    const rumbo = { ...elemento(), hidden: true }
    const instruccion = elemento()
    const revelarRastro = elemento()
    const capa = elemento()
    const flotaVisual = elemento()
    const barcos = ['santa-maria', 'pinta', 'nina'].map(() => elemento())
    let flotasInsertadas = 0
    flotaVisual.querySelectorAll = () => flotasInsertadas ? barcos : []
    flotaVisual.insertAdjacentHTML = (_, html) => {
      flotasInsertadas++
      for (const id of ['santa-maria', 'pinta', 'nina']) assert.match(html, new RegExp(`data-barco="${id}"`))
      assert.equal((html.match(/class="sala-03-barco"/g) ?? []).length, 3)
      assert.match(html, /src="[^"]*santa-maria\.png"/)
      assert.match(html, /src="[^"]*pinta\.png"/)
      assert.match(html, /src="[^"]*ni%C3%B1a\.png"/)
    }
    flotaVisual.removeAttribute = (atributo) => { assert.equal(atributo, 'aria-hidden'); flotaVisual.visible = true }
    const canarias = { ...elemento(), dataset: { etapa: 'canarias' } }
    const opciones = ['a', 'b', 'c'].map((respuesta) => ({ ...elemento(), dataset: { respuesta } }))
    const pregunta = elemento()
    pregunta.querySelectorAll = () => opciones
    const tituloFicha = elemento()
    let inserciones = 0
    capa.insertAdjacentHTML = (_, html) => {
      inserciones++
      assert.match(html, /data-etapa="canarias"/)
      assert.doesNotMatch(html, /data-etapa="atlantico"|data-etapa="guanahani"/)
    }
    capa.querySelector = () => canarias
    const nodos = {
      '.sala-03-visor': visor, '.sala-03-plano': plano, '.sala-03-acercar': acercarBoton,
      '.sala-03-alejar': alejarBoton, '.sala-03-restablecer': restablecerBoton,
      '.sala-03-marcador': marcador, '.sala-03-flota': flotaVisual, '.sala-03-ficha': ficha,
      '.sala-03-ficha-cerrar': cerrarFicha, '.sala-03-ficha-estado': estadoFicha,
      '.sala-03-ficha-numero': elemento(),
      '.sala-03-expedicion': expedicion, '#sala-03-embarcaciones': embarcaciones,
      '.sala-03-capa': capa, '#sala-03-ficha-titulo': tituloFicha,
      '.sala-03-ficha-fecha': elemento(), '.sala-03-ficha-relato': elemento(),
      '.sala-03-zarpar': zarpar, '.sala-03-repetir': repetir, '.sala-03-rumbo': rumbo,
      '#sala-03-instruccion': instruccion, '.sala-03-rastro-revelar': revelarRastro, '.sala-03-cine': cine,
      '.sala-03-cine video': video, '.sala-03-cine audio': audio,
      '.sala-03-cine-saltar': saltar, '.sala-03-cine-reintentar': reintentar,
      '.sala-03-cine-aviso': aviso,
      '.sala-03-adentrarse': { ...elemento(), hidden: true },
      '.sala-03-rumbo-guanahani': { ...elemento(), hidden: true },
      '.sala-03-rastro-atlantico-revelar': elemento(),
      '.sala-03-rastro-guanahani-revelar': elemento(),
      '.sala-03-cine-canarias': { ...elemento(), hidden: true },
      '.sala-03-cine-canarias video': { ...video },
      '.sala-03-canarias-reproducir': elemento(),
      '.sala-03-canarias-saltar': elemento(),
      '.sala-03-canarias-aviso': elemento(),
      '.sala-03-canarias-contenido': { ...elemento(), hidden: true },
      '.sala-03-canarias-repetir': elemento(),
      '.sala-03-pregunta': pregunta, '.sala-03-respuesta-estado': elemento(),
      '.sala-03-continuar': { ...elemento(), hidden: true },
      '.sala-03-cine-atlantico': { ...elemento(), hidden: true },
      '.sala-03-cine-atlantico video': { ...video },
      '.sala-03-atlantico-reproducir': elemento(),
      '.sala-03-atlantico-saltar': elemento(),
      '.sala-03-atlantico-aviso': elemento(),
      '.sala-03-atlantico-contenido': { ...elemento(), hidden: true },
      '.sala-03-atlantico-repetir': elemento(),
      '.sala-03-decision': { ...pregunta },
      '.sala-03-decision-estado': elemento(),
       '.sala-03-continuar-guanahani': { ...elemento(), hidden: true },
       '.sala-03-marco': elemento(), '.sala-03-controles': elemento(),
       '.sala-03-aprendizaje-titulo': { ...elemento(), hidden: true },
        '.sala-03-reiniciar': elemento(),
        '.sala-03-reinicio-error': { ...elemento(), hidden: true },
        '.sala-03-pantalla-completa': elemento(),
        '.sala-03-informacion-boton': elemento(),
        '.sala-03-informacion': { ...elemento(), hidden: true },
        '.sala-03-informacion-cerrar': elemento(),
        '.sala-03-pantalla-estado': { ...elemento(), hidden: true },
       '.sala-03-cine-guanahani': { ...elemento(), hidden: true },
       '.sala-03-cine-guanahani video': { ...video },
       '.sala-03-guanahani-reproducir': elemento(),
       '.sala-03-guanahani-saltar': elemento(),
       '.sala-03-guanahani-aviso': elemento(),
       '.sala-03-guanahani-contenido': { ...elemento(), hidden: true },
       '.sala-03-guanahani-repetir': elemento(),
       '.sala-03-guanahani-recompensa': elemento(),
       '.sala-03-guanahani-album': elemento(),
       '.sala-03-guanahani-estado': elemento(),
    }
    const limpiar = iniciarSala03({ querySelector: (selector) => nodos[selector] })
    rumbo.emitir('click')
    assert.equal(fotogramas.size, 0)
    const inicio = plano.style.transform
    assert.equal(flotasInsertadas, 0)
    assert.equal(flotaVisual.visible, undefined)
    assert.match(inicio, /translate\(.+px, .+px\) scale\(.+\)/)
    assert.ok(marcador.style['--escala-inversa'] > 0)
    // Tocar el marcador no inicia captura/arrastre del visor; tocar el mapa sí.
    let detenido = false
    marcador.emitir('pointerdown', { stopPropagation() { detenido = true } })
    assert.equal(detenido, true)
    marcador.emitir('click')
    assert.equal(ficha.hidden, false)
    assert.equal(marcador['aria-expanded'], 'true')
    assert.equal(cerrarFicha.enFoco, true)
    visor.emitir('keydown', { target: marcador, key: 'Home' })
    assert.equal(plano.style.transform, inicio)
    expedicion.emitir('click')
    assert.equal(embarcaciones.hidden, false)
    assert.equal(expedicion['aria-expanded'], 'true')
    ficha.emitir('keydown', { key: 'Escape' })
    assert.equal(ficha.hidden, true)
    assert.equal(marcador.enFoco, true)
    assert.equal(embarcaciones.hidden, true)
    marcador.dataset.etapa = 'canarias'
    marcador.emitir('click')
    assert.equal(ficha.hidden, true)
    marcador.dataset.etapa = 'palos'
    visor.emitir('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 450, clientY: 200 })
    visor.emitir('pointermove', { pointerId: 1, clientX: 550, clientY: 200 })
    assert.notEqual(plano.style.transform, inicio)
    visor.emitir('pointerup', { pointerId: 1 })
    acercarBoton.emitir('click')
    const ampliada = plano.style.transform
    assert.notEqual(ampliada, inicio)
    assert.ok(Math.abs(marcador.style['--escala-inversa'] * escalaActual() - 1) < 1e-10)
    visor.emitir('wheel', { clientX: 450, clientY: 200, deltaY: -120 })
    assert.notEqual(plano.style.transform, ampliada)
    visor.emitir('pointerdown', { pointerId: 2, pointerType: 'touch', clientX: 320, clientY: 200 })
    visor.emitir('pointerdown', { pointerId: 3, pointerType: 'touch', clientX: 420, clientY: 200 })
    const antesPinza = plano.style.transform
    visor.emitir('pointermove', { pointerId: 3, clientX: 450, clientY: 200 })
    assert.notEqual(plano.style.transform, antesPinza)
    // Los tres métodos de entrada comparten el mismo límite, también tras
    // gestos repetidos o un movimiento de pinza exagerado.
    for (let intento = 0; intento < 12; intento++) acercarBoton.emitir('click')
    const limite = escalaMinima(850, 450) * ZOOM_MAXIMO
    assert.ok(Math.abs(escalaActual() - limite) < 1e-10)
    assert.equal(acercarBoton.disabled, true)
    visor.emitir('wheel', { clientX: 450, clientY: 200, deltaY: -10000 })
    assert.ok(Math.abs(escalaActual() - limite) < 1e-10)
    visor.emitir('pointermove', { pointerId: 3, clientX: 2000, clientY: 200 })
    assert.ok(Math.abs(escalaActual() - limite) < 1e-10)
    visor.emitir('pointerup', { pointerId: 2 })
    visor.emitir('pointerup', { pointerId: 3 })
    visor.clientWidth = 720
    observador.callback()
    assert.ok(escalaActual() <= escalaMinima(720, 450) * ZOOM_MAXIMO + 1e-10)
    alejarBoton.emitir('click')
    assert.ok(escalaActual() < escalaMinima(720, 450) * ZOOM_MAXIMO)
    restablecerBoton.emitir('click')
    assert.equal(plano.style.transform, `translate(${vistaInicial(720, 450).x}px, ${vistaInicial(720, 450).y}px) scale(${vistaInicial(720, 450).escala})`)
    marcador.emitir('click')
    zarpar.emitir('click')
    assert.equal(ficha.hidden, true)
    assert.equal(saltar.enFoco, true)
    assert.equal(flotasInsertadas, 0)
    saltar.emitir('click')
    assert.equal(inserciones, 1)
    assert.equal(flotasInsertadas, 1)
    assert.equal(flotaVisual.visible, true)
    for (const barco of barcos) assert.ok(Math.abs(barco.style['--escala-inversa'] * escalaActual() - 1) < 1e-10)
    const anchoEnPantalla = barcos[0].style['--escala-inversa'] * escalaActual() * 44
    acercarBoton.emitir('click')
    assert.ok(Math.abs(barcos[0].style['--escala-inversa'] * escalaActual() * 44 - anchoEnPantalla) < 1e-10)
    visor.emitir('pointerdown', { pointerId: 4, pointerType: 'mouse', button: 0, clientX: 450, clientY: 200 })
    visor.emitir('pointermove', { pointerId: 4, clientX: 480, clientY: 200 })
    visor.emitir('pointerup', { pointerId: 4 })
    assert.equal(flotasInsertadas, 1)
    assert.equal(canarias.enFoco, true)
    assert.match(instruccion.textContent, /Canarias/)
    assert.ok(canarias.style['--escala-inversa'] > 0)
    canarias.emitir('click')
    assert.equal(tituloFicha.textContent, 'Canarias, la última escala')
    assert.equal(zarpar.hidden, true)
    assert.equal(rumbo.hidden, false)
    assert.match(nodos['.sala-03-ficha-relato'].textContent, /reparar y aprovisionar/)
    cerrarFicha.emitir('click')
    marcador.emitir('click')
    assert.equal(repetir.hidden, false)
    repetir.emitir('click')
    saltar.emitir('click')
    assert.equal(inserciones, 1)
    assert.equal(flotasInsertadas, 1)
    assert.equal(marcador.enFoco, true)
    marcador.emitir('click')
    repetir.emitir('click')
    assert.equal(flotasInsertadas, 1)
    audio.emitir('ended')
    assert.equal(flotasInsertadas, 1)
    assert.equal(inserciones, 1)
    // Los callbacks de aparición del cine ya no afectan a la navegación.
    fotogramas.clear()
    canarias.emitir('click')
    assert.equal(rumbo.hidden, false)
    rumbo.emitir('click')
    assert.equal(ficha.hidden, true)
    assert.equal(visor.enFoco, true)
    assert.equal(fotogramas.size, 1)
    assert.equal(revelarRastro['stroke-dashoffset'], '1')
    rumbo.emitir('click')
    assert.equal(fotogramas.size, 1)
    const paso = (tiempo) => {
      const [id, fn] = fotogramas.entries().next().value
      fotogramas.delete(id)
      fn(tiempo)
    }
    paso(100)
    paso(3600)
    assert.equal(revelarRastro['stroke-dashoffset'], '0.5')
    const movimientos = barcos.map(({ style }) => [style['--avance-x'], style['--avance-y']])
    assert.ok(movimientos.every(([x, y]) => x === movimientos[0][0] && y === movimientos[0][1]))
    const transformMapa = plano.style.transform
    acercarBoton.emitir('click')
    assert.notEqual(plano.style.transform, transformMapa)
    assert.equal(barcos[0].style['--avance-x'], movimientos[0][0])
    visor.emitir('pointerdown', { pointerId: 7, pointerType: 'mouse', button: 0, clientX: 450, clientY: 200 })
    visor.emitir('pointermove', { pointerId: 7, clientX: 480, clientY: 200 })
    visor.emitir('pointerup', { pointerId: 7 })
    assert.equal(fotogramas.size, 1)
    paso(7100)
    assert.equal(fotogramas.size, 0)
    assert.equal(revelarRastro['stroke-dashoffset'], '0')
    assert.equal(nodos['.sala-03-cine-canarias'].hidden, false)
    nodos['.sala-03-canarias-saltar'].emitir('click')
    canarias.emitir('click')
    assert.equal(estadoFicha.textContent, 'Llegada completada')
    assert.equal(rumbo.hidden, true)
    rumbo.emitir('click')
    assert.equal(fotogramas.size, 0)
    cerrarFicha.emitir('click')
    limpiar()
    assert.equal(observador.desconectado, true)
    assert.equal(visor.eventos.size, 0)
    assert.equal(marcador.eventos.size, 0)
    assert.equal(canarias.eventos.size, 0)
    assert.equal(ficha.eventos.size, 0)
  } finally {
    globalThis.ResizeObserver = anterior
    globalThis.requestAnimationFrame = anteriorRaf
    globalThis.cancelAnimationFrame = anteriorCancelar
    await vite.close()
  }
})

test('salir y reentrar recupera navegación o llegada sin reiniciar la partida', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const anteriores = {
    observador: globalThis.ResizeObserver,
    raf: globalThis.requestAnimationFrame,
    cancelar: globalThis.cancelAnimationFrame,
    almacen: globalThis.sessionStorage,
    medios: globalThis.matchMedia,
    ventana: globalThis.window,
    documento: globalThis.document,
  }
  const datos = new Map()
  let escrituras = 0
  let reinicios = 0
  const pendientes = new Map()
  let siguienteId = 0
  globalThis.sessionStorage = {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => { escrituras++; datos.set(clave, valor) },
  }
  globalThis.requestAnimationFrame = (fn) => {
    const id = ++siguienteId; pendientes.set(id, fn); return id
  }
  globalThis.cancelAnimationFrame = (id) => pendientes.delete(id)
  globalThis.ResizeObserver = class { constructor(fn) { this.fn = fn } observe() { this.fn() } disconnect() {} }
  const eventosDocumento = new Map()
  globalThis.document = {
    fullscreenElement: null,
    addEventListener(tipo, fn) { eventosDocumento.set(tipo, fn) },
    removeEventListener(tipo) { eventosDocumento.delete(tipo) },
    emitir(tipo) { eventosDocumento.get(tipo)?.() },
    exitFullscreen() { this.fullscreenElement = null; this.emitir('fullscreenchange'); return Promise.resolve() },
  }
  try {
    const { iniciarSala03 } = await vite.ssrLoadModule('/src/sala-03/sala-03.js')
    function elemento() {
      const eventos = new Map()
      return {
        hidden: false,
        style: { setProperty(clave, valor) { this[clave] = valor } },
        classList: { add() {}, remove() {} },
        addEventListener(tipo, fn) { eventos.set(tipo, fn) },
        removeEventListener(tipo) { eventos.delete(tipo) },
        emitir(tipo, propiedades = {}) { eventos.get(tipo)?.({ preventDefault() {}, ...propiedades }) },
        setAttribute(clave, valor) { this[clave] = valor },
        removeAttribute(clave) { delete this[clave] },
        focus() { this.enFoco = true },
      }
    }
    let aperturas = 0
    function entrar({ bloquearAtlantico = false, bloquearGuanahani = false } = {}) {
      const nodos = {}
      for (const selector of [
         '.sala-03-visor', '.sala-03-plano', '.sala-03-capa', '.sala-03-flota',
         '.sala-03-marco', '.sala-03-controles', '.sala-03-aprendizaje-titulo',
          '.sala-03-reiniciar', '.sala-03-reinicio-error',
          '.sala-03-pantalla-completa', '.sala-03-informacion-boton',
          '.sala-03-informacion', '.sala-03-informacion-cerrar', '.sala-03-pantalla-estado',
        '.sala-03-acercar', '.sala-03-alejar', '.sala-03-restablecer',
        '.sala-03-marcador', '.sala-03-ficha', '.sala-03-ficha-cerrar',
        '.sala-03-ficha-estado', '.sala-03-ficha-numero', '.sala-03-expedicion',
        '#sala-03-embarcaciones', '#sala-03-ficha-titulo', '.sala-03-ficha-fecha',
        '.sala-03-ficha-relato', '.sala-03-zarpar', '.sala-03-repetir',
        '.sala-03-rumbo', '.sala-03-adentrarse', '.sala-03-rumbo-guanahani', '#sala-03-instruccion',
        '.sala-03-rastro-revelar', '.sala-03-rastro-atlantico-revelar',
        '.sala-03-rastro-guanahani-revelar',
        '.sala-03-cine', '.sala-03-cine video', '.sala-03-cine audio',
        '.sala-03-cine-saltar', '.sala-03-cine-reintentar', '.sala-03-cine-aviso',
        '.sala-03-cine-canarias', '.sala-03-cine-canarias video',
        '.sala-03-canarias-reproducir', '.sala-03-canarias-saltar', '.sala-03-canarias-aviso',
        '.sala-03-canarias-contenido', '.sala-03-canarias-repetir',
        '.sala-03-pregunta', '.sala-03-respuesta-estado', '.sala-03-continuar',
        '.sala-03-cine-atlantico', '.sala-03-cine-atlantico video',
        '.sala-03-atlantico-reproducir', '.sala-03-atlantico-saltar', '.sala-03-atlantico-aviso',
        '.sala-03-atlantico-contenido', '.sala-03-atlantico-repetir',
         '.sala-03-decision', '.sala-03-decision-estado', '.sala-03-continuar-guanahani',
         '.sala-03-cine-guanahani', '.sala-03-cine-guanahani video',
         '.sala-03-guanahani-reproducir', '.sala-03-guanahani-saltar', '.sala-03-guanahani-aviso',
         '.sala-03-guanahani-contenido', '.sala-03-guanahani-repetir',
         '.sala-03-guanahani-recompensa', '.sala-03-guanahani-album', '.sala-03-guanahani-estado',
      ]) nodos[selector] = elemento()
      nodos['.sala-03-visor'].clientWidth = 850
      nodos['.sala-03-visor'].clientHeight = 450
      nodos['.sala-03-marcador'].dataset = { etapa: 'palos' }
      nodos['.sala-03-ficha'].hidden = true
      nodos['.sala-03-reinicio-error'].hidden = true
      nodos['.sala-03-informacion'].hidden = true
      nodos['.sala-03-pantalla-estado'].hidden = true
      nodos['.sala-03-cine-reintentar'].hidden = true
      nodos['.sala-03-cine-canarias'].hidden = true
      nodos['.sala-03-cine-atlantico'].hidden = true
      nodos['.sala-03-adentrarse'].hidden = true
      nodos['.sala-03-rumbo-guanahani'].hidden = true
      nodos['.sala-03-canarias-contenido'].hidden = true
      nodos['.sala-03-continuar'].hidden = true
      nodos['.sala-03-atlantico-contenido'].hidden = true
      nodos['.sala-03-continuar-guanahani'].hidden = true
      nodos['.sala-03-continuar'].scrollIntoView = (opciones) => {
        nodos['.sala-03-continuar'].scrollSolicitado = opciones
      }
      const opciones = ['a', 'b', 'c'].map((respuesta) => {
        const boton = { ...elemento(), dataset: { respuesta } }
        boton.closest = () => boton
        return boton
      })
      nodos['.sala-03-pregunta'].querySelectorAll = () => opciones
      const decisiones = ['a', 'b', 'c'].map((respuesta) => {
        const boton = { ...elemento(), dataset: { decision: respuesta } }
        boton.closest = () => boton
        return boton
      })
      nodos['.sala-03-decision'].querySelectorAll = () => decisiones
      nodos['.sala-03-continuar-guanahani'].scrollIntoView = (opciones) => {
        nodos['.sala-03-continuar-guanahani'].scrollSolicitado = opciones
      }
      const canarias = { ...elemento(), dataset: { etapa: 'canarias' } }
      const atlantico = { ...elemento(), dataset: { etapa: 'atlantico' } }
      const guanahani = { ...elemento(), dataset: { etapa: 'guanahani' } }
      let flotaInsertada = false
      const barcos = [elemento(), elemento(), elemento()]
      nodos['.sala-03-flota'].querySelectorAll = () => flotaInsertada ? barcos : []
      nodos['.sala-03-flota'].insertAdjacentHTML = () => { flotaInsertada = true }
      const marcadoresInsertados = []
      nodos['.sala-03-capa'].insertAdjacentHTML = (_, html) => { marcadoresInsertados.push(html) }
      nodos['.sala-03-capa'].querySelector = (selector) => selector.includes('guanahani')
        ? guanahani : selector.includes('atlantico') ? atlantico : canarias
      for (const selector of [
        '.sala-03-cine video', '.sala-03-cine audio',
         '.sala-03-cine-canarias video', '.sala-03-cine-atlantico video', '.sala-03-cine-guanahani video',
      ]) {
        Object.assign(nodos[selector], {
          play() { return Promise.resolve() }, pause() {}, load() {},
        })
      }
      if (bloquearAtlantico) {
        nodos['.sala-03-cine-atlantico video'].play = () => Promise.reject(new Error('autoplay bloqueado'))
      }
      if (bloquearGuanahani) {
        nodos['.sala-03-cine-guanahani video'].play = () => Promise.reject(new Error('autoplay bloqueado'))
      }
       const contenedor = {
         querySelector: (selector) => nodos[selector],
         requestFullscreen() {
           globalThis.document.fullscreenElement = this
           globalThis.document.emitir('fullscreenchange')
           return Promise.resolve()
         },
       }
       return { nodos, canarias, atlantico, guanahani, opciones, decisiones, barcos, marcadoresInsertados, contenedor,
         salir: iniciarSala03(contenedor, () => { aperturas++ }, () => { reinicios++ }) }
    }
    const paso = (tiempo) => {
      assert.equal(pendientes.size, 1)
      const [id, fn] = pendientes.entries().next().value
      pendientes.delete(id)
      fn(tiempo)
    }
    const primero = entrar()
    primero.nodos['.sala-03-informacion-boton'].emitir('click')
    assert.equal(primero.nodos['.sala-03-informacion'].hidden, false)
    primero.nodos['.sala-03-informacion'].emitir('keydown', { key: 'Escape' })
    assert.equal(primero.nodos['.sala-03-informacion'].hidden, true)
    primero.nodos['.sala-03-pantalla-completa'].emitir('click')
    await Promise.resolve()
    assert.equal(globalThis.document.fullscreenElement, primero.contenedor)
    assert.equal(primero.nodos['.sala-03-pantalla-completa']['aria-pressed'], 'true')
    // Cambiar la anchura del visor no altera las coordenadas internas del plano.
    primero.nodos['.sala-03-visor'].clientWidth = 915
    globalThis.document.emitir('fullscreenchange')
    assert.match(primero.nodos['.sala-03-plano'].style.transform, /scale\(/)
    primero.nodos['.sala-03-pantalla-completa'].emitir('click')
    await Promise.resolve()
    assert.equal(globalThis.document.fullscreenElement, null)
    assert.equal(primero.nodos['.sala-03-pantalla-completa']['aria-pressed'], 'false')
    const solicitarPantalla = primero.contenedor.requestFullscreen
    primero.contenedor.requestFullscreen = undefined
    primero.nodos['.sala-03-pantalla-completa'].emitir('click')
    await Promise.resolve()
    assert.equal(primero.nodos['.sala-03-pantalla-estado'].hidden, false)
    primero.contenedor.requestFullscreen = () => Promise.reject(new Error('API denegada'))
    primero.nodos['.sala-03-pantalla-completa'].emitir('click')
    await Promise.resolve()
    await Promise.resolve()
    assert.match(primero.nodos['.sala-03-pantalla-estado'].textContent, /no ha permitido/)
    primero.contenedor.requestFullscreen = solicitarPantalla
    primero.nodos['.sala-03-pantalla-completa'].emitir('click')
    await Promise.resolve()
    globalThis.document.exitFullscreen() // Escape del navegador, sin pulsar el botón.
    assert.equal(primero.nodos['.sala-03-pantalla-completa']['aria-pressed'], 'false')
    primero.nodos['.sala-03-visor'].clientWidth = 850
    primero.nodos['.sala-03-marcador'].emitir('click')
    primero.nodos['.sala-03-zarpar'].emitir('click')
    primero.nodos['.sala-03-cine-saltar'].emitir('click')
    pendientes.clear() // RAF de aparición del cine ya terminado.
    primero.canarias.emitir('click')
    primero.nodos['.sala-03-rumbo'].emitir('click')
    paso(100)
    paso(3600)
    primero.salir()
    assert.equal(pendientes.size, 0)
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).progreso, 0.5)
    const segundo = entrar() // Antes fallaba por usar el manejador del marcador sin inicializar.
    assert.equal(segundo.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0.5')
    segundo.canarias.emitir('click')
    assert.equal(segundo.nodos['.sala-03-ficha-estado'].textContent, 'En ruta')
    assert.equal(segundo.nodos['.sala-03-rumbo'].hidden, true)
    paso(200)
    paso(3700)
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).navegacion, 'llegada')
    assert.equal(segundo.nodos['.sala-03-cine-canarias'].hidden, false)
    segundo.nodos['.sala-03-canarias-saltar'].emitir('click')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).videoVisto, true)
    assert.equal(segundo.nodos['.sala-03-ficha'].hidden, false)
    assert.equal(segundo.nodos['.sala-03-ficha'].role, 'dialog')
    assert.equal(segundo.nodos['.sala-03-ficha']['aria-modal'], 'true')
    assert.equal(segundo.nodos['.sala-03-aprendizaje-titulo'].hidden, false)
    assert.equal(segundo.nodos['.sala-03-aprendizaje-titulo'].enFoco, true)
    assert.equal(segundo.nodos['.sala-03-visor'].inert, true)
    const documentoAnterior = globalThis.document
    globalThis.document = { activeElement: segundo.nodos['.sala-03-aprendizaje-titulo'] }
    let tabImpedido = false
    segundo.nodos['.sala-03-ficha'].emitir('keydown', {
      key: 'Tab', shiftKey: true, preventDefault() { tabImpedido = true },
    })
    assert.equal(tabImpedido, false) // Retroceder desde el título alcanza el cierre.
    globalThis.document.activeElement = segundo.nodos['.sala-03-ficha-cerrar']
    segundo.nodos['.sala-03-ficha'].emitir('keydown', {
      key: 'Tab', shiftKey: true, preventDefault() { tabImpedido = true },
    })
    assert.equal(tabImpedido, true)
    assert.equal(segundo.opciones[2].enFoco, true)
    globalThis.document = documentoAnterior
    segundo.nodos['.sala-03-ficha'].emitir('keydown', { key: 'Escape' })
    assert.equal(segundo.nodos['.sala-03-ficha'].hidden, true)
    assert.equal(segundo.nodos['.sala-03-visor'].inert, false)
    segundo.canarias.emitir('click')
    assert.equal(segundo.nodos['.sala-03-ficha'].role, 'dialog')
    segundo.nodos['.sala-03-pregunta'].emitir('click', { target: segundo.opciones[0] })
    assert.equal(segundo.atlantico['aria-expanded'], undefined)
    assert.equal(segundo.nodos['.sala-03-continuar'].hidden, true)
    segundo.nodos['.sala-03-pregunta'].emitir('click', { target: segundo.opciones[1] })
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).aprendizaje, true)
    assert.ok(segundo.atlantico.style['--escala-inversa'] > 0)
    const continuar = segundo.nodos['.sala-03-continuar']
    assert.equal(continuar.hidden, false)
    assert.match(segundo.nodos['.sala-03-respuesta-estado'].textContent, /reparar y preparar/)
    assert.equal(continuar.scrollSolicitado.block, 'nearest')
    assert.equal(continuar.enFoco, true)
    for (let i = 0; i < 3; i++) segundo.nodos['.sala-03-acercar'].emitir('click')
    for (let i = 0; i < 8; i++) {
      segundo.nodos['.sala-03-visor'].emitir('keydown', {
        target: segundo.nodos['.sala-03-visor'], key: 'ArrowRight',
      })
    }
    const inicioVista = segundo.nodos['.sala-03-plano'].style.transform
    const [, xAntes, , escalaAntes] = inicioVista.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/)
    assert.ok(Number(xAntes) + 0.51 * ANCHO_MAPA * Number(escalaAntes) < 26)
    const trasAcierto = escrituras
    segundo.nodos['.sala-03-pregunta'].emitir('click', { target: segundo.opciones[1] })
    assert.equal(escrituras, trasAcierto)
    assert.equal(segundo.nodos['.sala-03-plano'].style.transform, inicioVista)
    continuar.emitir('click') // Activación nativa: Enter/Espacio sobre un botón enfocado.
    assert.equal(segundo.nodos['.sala-03-ficha'].hidden, true)
    assert.equal(segundo.nodos['.sala-03-visor'].inert, false)
    assert.equal(segundo.nodos['.sala-03-visor'].enFoco, true)
    assert.equal(pendientes.size, 0)
    const vistaAlContinuar = segundo.nodos['.sala-03-plano'].style.transform
    assert.notEqual(vistaAlContinuar, inicioVista)
    const [, xMapa, yMapa, escala] = vistaAlContinuar.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/)
    const xAtlantico = Number(xMapa) + 0.51 * ANCHO_MAPA * Number(escala)
    const yAtlantico = Number(yMapa) + 0.45 * ALTO_MAPA * Number(escala)
    assert.ok(xAtlantico >= 26 && xAtlantico <= 850 - 26)
    assert.ok(yAtlantico >= 26 && yAtlantico <= 450 - 26)
    assert.equal(segundo.atlantico['aria-expanded'], undefined) // No inicia la siguiente etapa.
    segundo.canarias.emitir('click')
    assert.equal(continuar.hidden, false)
    assert.equal(continuar.enFoco, true)
    continuar.emitir('click')
    assert.equal(segundo.nodos['.sala-03-plano'].style.transform, vistaAlContinuar)
    segundo.salir()
    const tercero = entrar()
    assert.equal(tercero.nodos['.sala-03-cine-canarias'].hidden, true)
    assert.equal(tercero.nodos['.sala-03-ficha'].role, 'dialog')
    assert.equal(tercero.nodos['.sala-03-visor'].inert, true)
    assert.equal(tercero.nodos['.sala-03-continuar'].enFoco, true)
    assert.equal(tercero.nodos['.sala-03-continuar'].hidden, false)
    tercero.canarias.emitir('click')
    assert.equal(tercero.nodos['.sala-03-ficha-estado'].textContent, 'Llegada completada')
    assert.equal(tercero.nodos['.sala-03-continuar'].hidden, false)
    tercero.nodos['.sala-03-visor'].clientWidth = 720
    tercero.nodos['.sala-03-visor'].clientHeight = 360
    tercero.nodos['.sala-03-continuar'].emitir('click')
    const vistaMovil = tercero.nodos['.sala-03-plano'].style.transform
    const [, xMovil, yMovil, escalaMovil] = vistaMovil.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/)
    assert.ok(Number(xMovil) + 0.51 * ANCHO_MAPA * Number(escalaMovil) <= 720 - 26)
    assert.ok(Number(yMovil) + 0.45 * ALTO_MAPA * Number(escalaMovil) <= 360 - 26)
    assert.equal(tercero.nodos['.sala-03-visor'].enFoco, true)
    tercero.canarias.emitir('click')
    assert.equal(tercero.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(tercero.opciones.every(({ disabled }) => disabled), true)
    tercero.atlantico.emitir('click')
    assert.equal(tercero.nodos['#sala-03-ficha-titulo'].textContent, 'La inmensidad del Atlántico')
    assert.equal(tercero.nodos['.sala-03-rumbo'].hidden, true)
    tercero.canarias.emitir('click')
    tercero.nodos['.sala-03-canarias-repetir'].emitir('click')
    assert.equal(tercero.nodos['.sala-03-cine-canarias'].hidden, false)
    tercero.nodos['.sala-03-cine-canarias video'].emitir('ended')
    assert.equal(tercero.nodos['#sala-03-ficha-titulo'].textContent, 'Canarias, la última escala')
    tercero.atlantico.emitir('click')
    assert.equal(tercero.nodos['.sala-03-adentrarse'].hidden, false)
    tercero.nodos['.sala-03-adentrarse'].emitir('click')
    assert.equal(tercero.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(tercero.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '1')
    tercero.nodos['.sala-03-adentrarse'].emitir('click')
    assert.equal(pendientes.size, 1)
    paso(100)
    paso(4100)
    assert.equal(tercero.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0.5')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).atlantico, 'navegando')
    tercero.salir()
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).progresoAtlantico, 0.5)
    const cuarto = entrar({ bloquearAtlantico: true })
    assert.equal(cuarto.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(cuarto.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0.5')
    assert.equal(cuarto.nodos['.sala-03-cine-canarias'].hidden, true)
    paso(200)
    paso(4200)
    assert.equal(cuarto.nodos['.sala-03-cine-atlantico'].hidden, false)
    assert.match(cuarto.nodos['.sala-03-cine-atlantico video'].src, /LEGADO_Atlantico_1492\.mp4/)
    assert.equal(cuarto.nodos['.sala-03-cine-atlantico video'].muted, false)
    assert.equal(cuarto.nodos['.sala-03-cine-atlantico video'].playbackRate, 1)
    assert.equal(cuarto.nodos['.sala-03-atlantico-saltar'].enFoco, true)
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(cuarto.nodos['.sala-03-atlantico-aviso'].hidden, false)
    assert.equal(cuarto.nodos['.sala-03-atlantico-reproducir'].hidden, false)
    cuarto.nodos['.sala-03-cine-atlantico video'].play = () => Promise.resolve()
    cuarto.nodos['.sala-03-atlantico-reproducir'].emitir('click')
    assert.equal(cuarto.nodos['.sala-03-atlantico-aviso'].hidden, true)
    assert.equal(cuarto.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).atlantico, 'llegada')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).videoAtlanticoVisto, false)
    cuarto.salir()
    const quinto = entrar()
    assert.equal(quinto.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(quinto.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.equal(quinto.nodos['.sala-03-cine-canarias'].hidden, true)
    assert.equal(quinto.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(pendientes.size, 0)
    quinto.atlantico.emitir('click')
    assert.equal(quinto.nodos['#sala-03-ficha-titulo'].textContent, 'En medio del Atlántico')
    assert.equal(quinto.nodos['.sala-03-adentrarse'].hidden, true)
    assert.equal(quinto.nodos['.sala-03-atlantico-contenido'].hidden, false)
    assert.equal(quinto.nodos['.sala-03-ficha'].role, 'dialog')
    assert.equal(quinto.nodos['.sala-03-aprendizaje-titulo'].enFoco, true)
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].hidden, true)
    assert.equal(quinto.guanahani['aria-expanded'], undefined)
    quinto.nodos['.sala-03-decision'].emitir('click', { target: quinto.decisiones[1] })
    assert.match(quinto.nodos['.sala-03-decision-estado'].textContent, /contra él/)
    quinto.nodos['.sala-03-decision'].emitir('click', { target: quinto.decisiones[2] })
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).decisionAtlantico, false)
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].hidden, true)
    quinto.nodos['.sala-03-decision'].emitir('click', { target: quinto.decisiones[0] })
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).decisionAtlantico, true)
    assert.match(quinto.nodos['.sala-03-decision-estado'].textContent, /alisios/)
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].hidden, false)
    assert.equal(quinto.marcadoresInsertados.filter((html) => html.includes('data-etapa="guanahani"')).length, 1)
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].scrollSolicitado.block, 'nearest')
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].enFoco, true)
    assert.equal(quinto.decisiones.every(({ disabled }) => disabled), true)
    const trasDecision = escrituras
    quinto.nodos['.sala-03-decision'].emitir('click', { target: quinto.decisiones[0] })
    assert.equal(escrituras, trasDecision)
    assert.equal(quinto.marcadoresInsertados.filter((html) => html.includes('data-etapa="guanahani"')).length, 1)
    quinto.nodos['.sala-03-visor'].clientWidth = 720
    quinto.nodos['.sala-03-visor'].clientHeight = 360
    quinto.nodos['.sala-03-continuar-guanahani'].emitir('click')
    assert.equal(quinto.nodos['.sala-03-ficha'].hidden, true)
    assert.equal(quinto.nodos['.sala-03-visor'].enFoco, true)
    const vistaGuanahani = quinto.nodos['.sala-03-plano'].style.transform
    const [, gx, gy, ge] = vistaGuanahani.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/)
    assert.ok(Number(gx) + 0.16 * ANCHO_MAPA * Number(ge) >= 26)
    assert.ok(Number(gx) + 0.16 * ANCHO_MAPA * Number(ge) <= 720 - 26)
    assert.ok(Number(gy) + 0.53 * ALTO_MAPA * Number(ge) >= 26)
    assert.ok(Number(gy) + 0.53 * ALTO_MAPA * Number(ge) <= 360 - 26)
    assert.equal(quinto.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(pendientes.size, 0)
    quinto.atlantico.emitir('click')
    assert.equal(quinto.nodos['.sala-03-continuar-guanahani'].hidden, false)
    quinto.nodos['.sala-03-atlantico-repetir'].emitir('click')
    assert.equal(quinto.nodos['.sala-03-cine-atlantico'].hidden, false)
    quinto.nodos['.sala-03-atlantico-saltar'].emitir('click')
    assert.equal(quinto.nodos['#sala-03-ficha-titulo'].textContent, 'En medio del Atlántico')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).videoAtlanticoVisto, true)
    quinto.salir()
    const sexto = entrar()
    assert.equal(sexto.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(sexto.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.ok(sexto.guanahani.style['--escala-inversa'] > 0)
    sexto.atlantico.emitir('click')
    assert.equal(sexto.nodos['.sala-03-continuar-guanahani'].hidden, false)
    sexto.nodos['.sala-03-atlantico-repetir'].emitir('click')
    sexto.nodos['.sala-03-cine-atlantico video'].emitir('ended')
    sexto.nodos['.sala-03-cine-atlantico video'].emitir('ended')
    assert.equal(sexto.nodos['.sala-03-cine-atlantico'].hidden, true)
    const videoTravesia = sexto.nodos['.sala-03-cine-atlantico video']
    videoTravesia.play = () => Promise.reject(new Error('autoplay bloqueado'))
    sexto.nodos['.sala-03-atlantico-repetir'].emitir('click')
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(sexto.nodos['.sala-03-atlantico-aviso'].hidden, false)
    assert.equal(sexto.nodos['.sala-03-atlantico-reproducir'].hidden, false)
    assert.equal(sexto.nodos['.sala-03-atlantico-reproducir'].enFoco, true)
    videoTravesia.play = () => Promise.resolve()
    sexto.nodos['.sala-03-atlantico-reproducir'].emitir('click')
    assert.equal(sexto.nodos['.sala-03-atlantico-aviso'].hidden, true)
    videoTravesia.emitir('error')
    assert.equal(sexto.nodos['.sala-03-atlantico-aviso'].hidden, false)
    sexto.nodos['.sala-03-atlantico-saltar'].emitir('click')
    assert.equal(sexto.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(sexto.nodos['#sala-03-ficha-titulo'].enFoco, true)
    sexto.guanahani.emitir('pointerdown', { stopPropagation() { sexto.guanahani.punteroDetenido = true } })
    assert.equal(sexto.guanahani.punteroDetenido, true)
    sexto.guanahani.emitir('click')
    assert.equal(sexto.nodos['#sala-03-ficha-titulo'].textContent, 'Guanahaní')
    assert.equal(sexto.nodos['.sala-03-rumbo-guanahani'].hidden, false)
    assert.equal(sexto.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], undefined)
    assert.equal(pendientes.size, 0) // Consultar el marcador no inicia el recorrido.
    const finalSegundo = sexto.barcos.map(({ style }) => ({
      x: style['--avance-x'], y: style['--avance-y'], giro: style['--orientacion'],
    }))
    sexto.nodos['.sala-03-rumbo-guanahani'].emitir('click')
    assert.equal(sexto.nodos['.sala-03-ficha'].hidden, true)
    assert.equal(sexto.nodos['.sala-03-visor'].enFoco, true)
    assert.equal(sexto.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(sexto.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.equal(sexto.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '1')
    for (const [i, barco] of sexto.barcos.entries()) {
      assert.equal(barco.style['--avance-x'], finalSegundo[i].x)
      assert.equal(barco.style['--avance-y'], finalSegundo[i].y)
      assert.equal(barco.style['--orientacion'], finalSegundo[i].giro)
    }
    sexto.nodos['.sala-03-rumbo-guanahani'].emitir('click')
    assert.equal(pendientes.size, 1)
    paso(100)
    paso(10100)
    assert.equal(sexto.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '0.5')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).guanahani, 'navegando')
    sexto.salir()
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).progresoGuanahani, 0.5)
    assert.equal(pendientes.size, 0)
    const septimo = entrar({ bloquearGuanahani: true })
    assert.equal(septimo.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(septimo.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.equal(septimo.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '0.5')
    assert.equal(septimo.marcadoresInsertados.filter((html) => html.includes('data-etapa="guanahani"')).length, 1)
    septimo.guanahani.emitir('click')
    assert.equal(septimo.nodos['.sala-03-ficha-estado'].textContent, 'En ruta')
    assert.equal(septimo.nodos['.sala-03-rumbo-guanahani'].hidden, true)
    paso(200)
    paso(10200)
    assert.equal(septimo.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '0')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).guanahani, 'llegada')
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).progresoGuanahani, 1)
    assert.equal(septimo.nodos['.sala-03-cine-guanahani'].hidden, false)
    assert.equal(septimo.nodos['.sala-03-cine-guanahani video'].playbackRate, 1)
    assert.equal(septimo.nodos['.sala-03-cine-guanahani video'].muted, false)
    assert.equal(aperturas, 0)
    await Promise.resolve()
    assert.equal(septimo.nodos['.sala-03-guanahani-reproducir'].hidden, false)
    assert.equal(septimo.nodos['.sala-03-guanahani-aviso'].hidden, false)
    septimo.nodos['.sala-03-guanahani-saltar'].emitir('click')
    assert.equal(septimo.nodos['.sala-03-ficha'].hidden, true)
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).videoGuanahaniVisto, true)
    assert.equal(septimo.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(aperturas, 1)
    septimo.nodos['.sala-03-guanahani-saltar'].emitir('click')
    assert.equal(aperturas, 1)
    assert.equal(pendientes.size, 0)
    septimo.salir()
    const octavo = entrar()
    assert.equal(octavo.nodos['.sala-03-rastro-revelar']['stroke-dashoffset'], '0')
    assert.equal(octavo.nodos['.sala-03-rastro-atlantico-revelar']['stroke-dashoffset'], '0')
    assert.equal(octavo.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '0')
    assert.equal(octavo.nodos['.sala-03-cine-atlantico'].hidden, true)
    assert.equal(octavo.marcadoresInsertados.filter((html) => html.includes('data-etapa="guanahani"')).length, 1)
    assert.equal(pendientes.size, 0)
    octavo.guanahani.emitir('click')
    assert.equal(octavo.nodos['#sala-03-ficha-titulo'].textContent, 'Guanahaní, 12 de octubre de 1492')
    assert.equal(octavo.nodos['.sala-03-guanahani-recompensa'].hidden, false)
    globalThis.window = { localStorage: { getItem: () => '["colon"]' } }
    octavo.nodos['.sala-03-guanahani-repetir'].emitir('click')
    assert.equal(octavo.nodos['.sala-03-cine-guanahani'].hidden, false)
    octavo.nodos['.sala-03-guanahani-saltar'].emitir('click')
    assert.equal(aperturas, 1)
    assert.equal(octavo.nodos['.sala-03-ficha'].hidden, false)
    assert.equal(octavo.nodos['.sala-03-rumbo-guanahani'].hidden, true)
    octavo.salir()
    const estadoReducido = JSON.parse(datos.get('legado:sala-03:canarias'))
    datos.set('legado:sala-03:canarias', JSON.stringify({
      ...estadoReducido, guanahani: 'pendiente', progresoGuanahani: 0, videoGuanahaniVisto: false,
    }))
    globalThis.window = anteriores.ventana
    globalThis.document = anteriores.documento
    globalThis.matchMedia = () => ({ matches: true })
    const noveno = entrar()
    assert.equal(noveno.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], undefined)
    noveno.guanahani.emitir('click')
    noveno.nodos['.sala-03-rumbo-guanahani'].emitir('click')
    assert.equal(noveno.nodos['.sala-03-rastro-guanahani-revelar']['stroke-dashoffset'], '0')
    assert.equal(noveno.nodos['.sala-03-cine-guanahani'].hidden, false)
    noveno.nodos['.sala-03-cine-guanahani video'].emitir('ended')
    assert.equal(aperturas, 2)
    noveno.nodos['.sala-03-cine-guanahani video'].emitir('ended')
    assert.equal(aperturas, 2)
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).guanahani, 'llegada')
    assert.equal(pendientes.size, 0)
    noveno.salir()
    // Reiniciar tras haber obtenido la carta no la borra ni fuerza la llegada.
    globalThis.window = { localStorage: { getItem: () => '["colon"]' } }
    const repeticion = entrar()
    repeticion.nodos['.sala-03-reiniciar'].emitir('click')
    assert.equal(reinicios, 1)
    assert.deepEqual(JSON.parse(datos.get('legado:sala-03:canarias')), { reinicioVoluntario: true })
    repeticion.salir()
    assert.deepEqual(JSON.parse(datos.get('legado:sala-03:canarias')), { reinicioVoluntario: true })
    const desdePalos = entrar()
    assert.equal(desdePalos.marcadoresInsertados.length, 0)
    assert.equal(desdePalos.nodos['.sala-03-reinicio-error'].hidden, true)
    desdePalos.nodos['.sala-03-marcador'].emitir('click')
    assert.equal(desdePalos.nodos['.sala-03-zarpar'].hidden, false)
    desdePalos.salir()
    assert.equal(JSON.parse(datos.get('legado:sala-03:canarias')).reinicioVoluntario, true)
  } finally {
    globalThis.ResizeObserver = anteriores.observador
    globalThis.requestAnimationFrame = anteriores.raf
    globalThis.cancelAnimationFrame = anteriores.cancelar
    globalThis.sessionStorage = anteriores.almacen
    globalThis.matchMedia = anteriores.medios
    globalThis.window = anteriores.ventana
    await vite.close()
  }
})
