// El catálogo contiene datos comprobables sin DOM ni acceso a localStorage.

export const cartas = [
  {
    id: 'isabel-i',
    nombre: 'Isabel I de Castilla',
    rareza: 'Épica',
    categoria: 'Monarquía Hispánica',
    fechas: '1451 — 1504',
    cargo: 'Reina de Castilla',
    reinado: '1474 — 1504',
    descripcion: 'Junto a Fernando II de Aragón, impulsó una profunda transformación política de los reinos peninsulares y sentó las bases de la expansión atlántica castellana.',
    hitos: ['1492 · Conquista de Granada', '1492 · Primer viaje de Colón'],
  },
]

export const buscarCarta = (id) => cartas.find((carta) => carta.id === id)
