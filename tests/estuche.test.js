import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { crearSecuencia } from '../src/pruebas/estuche/secuencia.js'

function entorno() {
  const eventos = []
  let pendiente
  let espera
  const secuencia = crearSecuencia(
    (estado) => eventos.push(estado),
    (funcion, tiempo) => { pendiente = funcion; espera = tiempo; return 1 },
    () => { pendiente = null },
  )
  return { secuencia, eventos, ejecutarPausa: () => pendiente?.(), tiempo: () => espera }
}

test('apertura con pausa, giro de tapa y carta disponible al terminar', () => {
  const { secuencia, eventos, ejecutarPausa, tiempo } = entorno()
  assert.deepEqual(eventos.at(-1), { estado: 'cerrado', invertida: false, faseCarta: 'guardada' })
  assert.equal(secuencia.abrir(), true)
  assert.equal(tiempo(), 300)
  assert.equal(secuencia.abrir(), false)
  assert.equal(secuencia.presentarCarta(), false)
  ejecutarPausa()
  assert.equal(secuencia.estadoActual(), 'abriendo')
  assert.equal(secuencia.cerrar(), false)
  secuencia.completarGiro()
  assert.deepEqual(eventos.at(-1), { estado: 'abierto', invertida: false, faseCarta: 'guardada' })
})

test('primera pulsación presenta; luego alterna anverso y reverso sin acciones simultáneas', () => {
  const { secuencia, eventos } = entorno()
  secuencia.abrir(true)
  secuencia.completarGiro()
  assert.equal(secuencia.presentarCarta(), true)
  assert.equal(secuencia.faseCartaActual(), 'ampliando')
  assert.equal(secuencia.girarCarta(), false)
  assert.equal(secuencia.cerrar(), false)
  secuencia.completarPresentacion()
  assert.equal(secuencia.faseCartaActual(), 'ampliada')
  assert.equal(secuencia.girarCarta(), true)
  assert.equal(eventos.at(-1).invertida, true)
  assert.equal(secuencia.girarCarta(), false)
  secuencia.completarGiroCarta()
  assert.equal(secuencia.girarCarta(), true)
  assert.equal(eventos.at(-1).invertida, false)
  secuencia.completarGiroCarta()
  secuencia.girarCarta()
  secuencia.completarGiroCarta()
  assert.equal(secuencia.regresarCarta(), true)
  assert.equal(secuencia.cerrar(), false)
  secuencia.ponerAnverso()
  assert.equal(eventos.at(-1).invertida, false)
  secuencia.completarRegreso()
  assert.equal(secuencia.cerrar(), true)
  assert.deepEqual(eventos.at(-1), { estado: 'cerrando', invertida: false, faseCarta: 'guardada' })
  assert.equal(secuencia.abrir(), false)
  secuencia.completarGiro()
  assert.equal(secuencia.estadoActual(), 'cerrado')
  assert.equal(secuencia.abrir(true), true)
  secuencia.completarGiro()
  assert.equal(secuencia.presentarCarta(), true)
  secuencia.completarPresentacion()
  assert.equal(secuencia.regresarCarta(), true)
  secuencia.completarRegreso()
  assert.equal(secuencia.cerrar(), true)
  secuencia.completarGiro()
  assert.equal(secuencia.estadoActual(), 'cerrado')
})

test('reiniciar cancela la pausa y devuelve todos los estados al inicio', () => {
  const { secuencia, eventos, ejecutarPausa } = entorno()
  secuencia.abrir()
  secuencia.reiniciar()
  ejecutarPausa()
  assert.deepEqual(eventos.at(-1), { estado: 'cerrado', invertida: false, faseCarta: 'guardada' })
  secuencia.abrir(true)
  secuencia.completarGiro()
  secuencia.presentarCarta()
  secuencia.reiniciar()
  assert.equal(secuencia.completarPresentacion(), false)
  secuencia.abrir(true)
  secuencia.completarGiro()
  secuencia.presentarCarta()
  secuencia.completarPresentacion()
  secuencia.girarCarta()
  secuencia.reiniciar()
  assert.deepEqual(eventos.at(-1), { estado: 'cerrado', invertida: false, faseCarta: 'guardada' })
  assert.equal(secuencia.girarCarta(), false)
  assert.equal(secuencia.completarPresentacion(), false)
})

test('texto del reverso está en su cara 3D y el anverso permanece separado', () => {
  const html = readFileSync(new URL('../src/estuche/estuche.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/estuche/estuche.css', import.meta.url), 'utf8')
  const anverso = html.split('class="estuche-cara estuche-cara-frontal"')[1].split('class="estuche-cara estuche-cara-trasera"')[0]
  const reverso = html.split('class="estuche-cara estuche-cara-trasera"')[1].split('</button>')[0]
  assert.match(anverso, /imagenes.anverso/)
  assert.doesNotMatch(anverso, /carta-reverso-contenido/)
  assert.match(reverso, /imagenes.reverso/)
  for (const texto of [
    'carta.cargo', 'carta.reinado', 'carta.descripcion',
    'carta.hitos', 'carta.rareza',
  ]) assert.ok(reverso.includes(texto), `Falta en la cara trasera: ${texto}`)
  assert.match(css, /\.estuche-cara-trasera\s*\{\s*transform:\s*rotateY\(180deg\)/)
  assert.match(css, /\.carta-reverso-identidad\s*\{[\s\S]*?font-size:\s*5\.4cqw/)
  assert.match(html, /id="estuche-reverso-descripcion"[^>]*>\$\{carta.nombre\}\. \$\{carta.fechas\}/)
})
