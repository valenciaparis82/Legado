import santaMaria from '../../images/sala-03/barcos/santa-maria.png'
import pinta from '../../images/sala-03/barcos/pinta.png'
import nina from '../../images/sala-03/barcos/niña.png'

// Fracciones sobre la ilustración, NO coordenadas geográficas. Cada ancla,
// orientación y tamaño podrá ajustarse por separado en una fase posterior.
// Anchuras de pantalla provisionales: 100 %, 80 % y 68 % de la misma base.
export const flota = [
  { id: 'santa-maria', nombre: 'Santa María', imagen: santaMaria, posicion: { x: 0.79, y: 0.345 }, ancho: 44, orientacion: -5 },
  { id: 'pinta', nombre: 'Pinta', imagen: pinta, posicion: { x: 0.84, y: 0.295 }, ancho: 44 * 0.8, orientacion: -5 },
  { id: 'nina', nombre: 'Niña', imagen: nina, posicion: { x: 0.835, y: 0.385 }, ancho: 44 * 0.68, orientacion: -5 },
]
