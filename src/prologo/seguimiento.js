// Un segundo se considera escuchado solo si el audio avanza mientras reproduce,
// sin saltos de la barra. Las pausas y la exploración no borran lo ya escuchado.
export function crearSeguimientoNarracion() {
  const segundos = new Set()
  let anterior = null
  let finalNatural = false

  return {
    muestra(posicion, duracion, reproduciendo) {
      if (!Number.isFinite(posicion) || !Number.isFinite(duracion) || duracion <= 0) return
      if (reproduciendo && anterior !== null) {
        const avance = posicion - anterior
        if (avance > 0 && avance <= 2) {
          for (let segundo = Math.floor(anterior); segundo < Math.floor(posicion); segundo++) {
            if (segundo >= 0 && segundo < Math.floor(duracion)) segundos.add(segundo)
          }
        }
      }
      anterior = posicion
    },
    salto() { anterior = null },
    finalizar(duracion) {
      // `ended` por sí solo no acredita la visita; exige al menos 90 % escuchado.
      finalNatural = Number.isFinite(duracion) && duracion > 0 &&
        segundos.size >= Math.floor(duracion * 0.9)
      return finalNatural
    },
    completada: () => finalNatural,
  }
}
