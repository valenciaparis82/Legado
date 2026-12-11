// Contenido histórico separado de su representación y de la posición en el mapa.
// Las etapas futuras solo se desbloquean cuando se acredita el aprendizaje.
export const etapas = [
  {
    id: 'palos',
    nombre: 'Palos de la Frontera',
    fecha: '3 de agosto de 1492',
    relato: 'La expedición de Cristóbal Colón partió de Palos de la Frontera con tres embarcaciones. Esta primera etapa sitúa el inicio del viaje, antes de la navegación oceánica.',
    embarcaciones: ['Santa María', 'Pinta', 'Niña'],
  },
  {
    id: 'canarias',
    nombre: 'Canarias, la última escala',
    fecha: 'Agosto–septiembre de 1492',
    relato: 'La escala en Canarias permitió reparar y aprovisionar las embarcaciones antes del cruce del Atlántico. La expedición partió hacia el oeste desde La Gomera el 6 de septiembre.',
  },
  {
    id: 'atlantico',
    nombre: 'La travesía del Atlántico',
    fecha: 'Septiembre–octubre de 1492',
    relato: 'Durante la navegación se observaron aves y vegetación flotante. La tripulación afrontó la incertidumbre antes de divisar tierra.',
  },
  {
    id: 'guanahani',
    nombre: 'Guanahaní',
    fecha: '12 de octubre de 1492',
    relato: 'La expedición llegó a una isla habitada en el ámbito de las Bahamas y se encontró con habitantes indígenas del Caribe. La identificación actual de la isla sigue debatida.',
  },
]

export function estadoInicialEtapas() {
  // El estado de consulta no es un desbloqueo narrativo ni persiste entre visitas.
  return Object.fromEntries(etapas.map(({ id }, indice) => [id, indice === 0 ? 'disponible' : 'oculta']))
}
