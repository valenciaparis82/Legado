// Las coordenadas de la imagen son la base común del mapa y de futuras capas.
// El estado se expresa en píxeles CSS del visor y en escala por píxel original.
export const ANCHO_MAPA = 3548
export const ALTO_MAPA = 1774
// Evita ampliar la copia WebP hasta hacer visibles sus artefactos de compresión.
export const ZOOM_MAXIMO = 2

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor))

export function escalaMinima(ancho, alto) {
  return Math.max(ancho / ANCHO_MAPA, alto / ALTO_MAPA) * 1.12
}

export function limitarVista(vista, ancho, alto) {
  const anchura = ANCHO_MAPA * vista.escala
  const altura = ALTO_MAPA * vista.escala
  return {
    escala: vista.escala,
    x: anchura <= ancho ? (ancho - anchura) / 2 : limitar(vista.x, ancho - anchura, 0),
    y: altura <= alto ? (alto - altura) / 2 : limitar(vista.y, alto - altura, 0),
  }
}

export function vistaInicial(ancho, alto) {
  const escala = escalaMinima(ancho, alto)
  // El borde oriental deja la Península visible; hacia la izquierda espera el Atlántico.
  return limitarVista({ escala, x: ancho - ANCHO_MAPA * escala, y: (alto - ALTO_MAPA * escala) / 2 }, ancho, alto)
}

export function desplazar(vista, dx, dy, ancho, alto) {
  return limitarVista({ ...vista, x: vista.x + dx, y: vista.y + dy }, ancho, alto)
}

export function acercar(vista, factor, anclaX, anclaY, ancho, alto) {
  const escala = limitar(vista.escala * factor, escalaMinima(ancho, alto), escalaMinima(ancho, alto) * ZOOM_MAXIMO)
  const proporcion = escala / vista.escala
  // El punto bajo el cursor/dedos mantiene sus coordenadas al cambiar la escala.
  return limitarVista({
    escala,
    x: anclaX - (anclaX - vista.x) * proporcion,
    y: anclaY - (anclaY - vista.y) * proporcion,
  }, ancho, alto)
}
