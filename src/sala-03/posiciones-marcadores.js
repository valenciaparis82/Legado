// Coordenadas provisionales sobre ESTA ilustración, no latitud/longitud.
// x e y son fracciones de sus 3548 × 1774 píxeles: 0 = borde izquierdo/superior.
// Ajustarlas tras comparar la imagen en navegador, sin alterar el visor ni el zoom.
export const posicionesMarcadores = {
  palos: { x: 0.91, y: 0.298 },
  canarias: { x: 0.802, y: 0.52 },
  atlantico: { x: 0.51, y: 0.45 },
  guanahani: { x: 0.16, y: 0.53 },
}

export function posicionEnMapa(posicion, ancho, alto) {
  return { x: posicion.x * ancho, y: posicion.y * alto }
}
