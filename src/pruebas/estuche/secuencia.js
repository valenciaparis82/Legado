// La lógica de estados no conoce el DOM: puede comprobarse sin navegador.
export function crearSecuencia(notificar, retrasar = setTimeout, cancelar = clearTimeout) {
  let estado = 'cerrado'
  let invertida = false
  let faseCarta = 'guardada'
  let espera = null

  function informar() { notificar({ estado, invertida, faseCarta }) }

  function abrir(sinEspera = false) {
    if (estado !== 'cerrado') return false
    estado = sinEspera ? 'abriendo' : 'espera'
    informar()
    if (!sinEspera) {
      espera = retrasar(() => {
        espera = null
        if (estado !== 'espera') return
        estado = 'abriendo'
        informar()
      }, 300)
    }
    return true
  }

  function cerrar() {
    if (estado !== 'abierto' || faseCarta !== 'guardada') return false
    invertida = false
    estado = 'cerrando'
    informar()
    return true
  }

  function completarGiro() {
    if (estado !== 'abriendo' && estado !== 'cerrando') return false
    estado = estado === 'abriendo' ? 'abierto' : 'cerrado'
    informar()
    return true
  }

  function presentarCarta() {
    if (estado !== 'abierto' || faseCarta !== 'guardada') return false
    faseCarta = 'ampliando'
    informar()
    return true
  }

  function completarPresentacion() {
    if (faseCarta !== 'ampliando') return false
    faseCarta = 'ampliada'
    informar()
    return true
  }

  function girarCarta() {
    if (estado !== 'abierto' || faseCarta !== 'ampliada') return false
    invertida = !invertida
    faseCarta = 'girando'
    informar()
    return true
  }

  function completarGiroCarta() {
    if (faseCarta !== 'girando') return false
    faseCarta = 'ampliada'
    informar()
    return true
  }

  function regresarCarta() {
    if (estado !== 'abierto' || faseCarta !== 'ampliada') return false
    faseCarta = 'regresando'
    informar()
    return true
  }

  function ponerAnverso() {
    if (faseCarta !== 'regresando') return false
    invertida = false
    informar()
    return true
  }

  function completarRegreso() {
    if (faseCarta !== 'regresando') return false
    faseCarta = 'guardada'
    informar()
    return true
  }

  function reiniciar() {
    if (espera !== null) cancelar(espera)
    espera = null
    estado = 'cerrado'
    invertida = false
    faseCarta = 'guardada'
    informar()
  }

  informar()
  return {
    abrir, cerrar, completarGiro, presentarCarta, completarPresentacion,
    girarCarta, completarGiroCarta, regresarCarta, ponerAnverso, completarRegreso,
    reiniciar, estadoActual: () => estado, faseCartaActual: () => faseCarta,
  }
}
