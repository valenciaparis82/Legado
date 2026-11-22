// La recompensa se considera pendiente desde que comienza la ampliación.
// El reinicio técnico y el aviso de salida comparten la misma regla.
export function recompensaPendiente(guardada, faseCarta) {
  return !guardada && ['ampliando', 'ampliada', 'girando'].includes(faseCarta)
}
