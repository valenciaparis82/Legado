// Las respuestas son interpretaciones del acuerdo, no decisiones que cambien la historia.
export const situacionesConsejo = [
  {
    tema: 'LA FE DE GRANADA',
    contexto: 'Un representante de la comunidad musulmana pregunta qué ocurrirá con sus mezquitas y sus prácticas religiosas.',
    opciones: [
      'Deberán abandonar inmediatamente su religión.',
      'El acuerdo contempla garantías para conservar su religión y sus mezquitas.',
      'El documento no establece ninguna condición religiosa.',
    ],
    correcta: 1,
    explicacion: 'Las Capitulaciones reconocían inicialmente garantías religiosas, aunque su cumplimiento cambiaría en los años posteriores.',
  },
  {
    tema: 'LAS CASAS Y LAS TIERRAS',
    contexto: 'Una familia granadina teme perder su vivienda y sus propiedades tras la entrega de la ciudad.',
    opciones: [
      'El acuerdo contempla la protección de sus personas y propiedades.',
      'Todos los bienes pasarán automáticamente a los vencedores.',
      'Los habitantes deberán abandonar Granada sin excepción.',
    ],
    correcta: 0,
    explicacion: 'El acuerdo incluía garantías para la seguridad personal y la conservación de determinados bienes y propiedades.',
  },
  {
    tema: 'LAS PROMESAS DEL FUTURO',
    contexto: 'Un consejero advierte que las garantías firmadas podrían no mantenerse para siempre.',
    opciones: [
      'La firma garantizó que nunca habría cambios posteriores.',
      'Las garantías se cumplieron sin conflictos durante siglos.',
      'Las condiciones pactadas fueron alteradas por las políticas posteriores.',
    ],
    correcta: 2,
    explicacion: 'Las promesas de 1491 deben distinguirse de los acontecimientos posteriores, incluidas las políticas de conversión religiosa.',
  },
]

// Solo se conserva el número de situaciones resueltas en orden. No hay puntuación
// ni acceso a la siguiente mientras la respuesta de la actual no sea correcta.
export function leerProgresoConsejo(valor) {
  const numero = Number(valor)
  return Number.isInteger(numero) && numero >= 0 && numero <= situacionesConsejo.length ? numero : 0
}

export function evaluarConsejo(indice, opcion) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= situacionesConsejo.length) return false
  return opcion === situacionesConsejo[indice].correcta
}

// Nunca basta abrir el consejo, llegar al final del audio por búsqueda o
// entrar directamente en la ruta de la recompensa para habilitar la acción.
export function puedeReclamarConsejo({ visible, acreditada, resueltas, escuchaGuardada, progresoGuardado }) {
  // Si el navegador deniega sessionStorage, las variables en memoria siguen
  // probando lo sucedido en esta visita; tras recargar ya no se reconstruyen.
  const sinSesion = escuchaGuardada === null && progresoGuardado === null
  return visible && acreditada && resueltas === situacionesConsejo.length &&
    (sinSesion || (escuchaGuardada === 'acreditada' &&
      leerProgresoConsejo(progresoGuardado) === situacionesConsejo.length))
}
