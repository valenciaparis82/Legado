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
  {
    id: 'boabdil',
    nombre: 'Boabdil',
    nombreHistorico: 'Muhammad XII',
    rareza: 'Épica',
    categoria: 'Reino nazarí de Granada',
    fechas: 'Siglo XV',
    cargo: 'Sultán del reino nazarí de Granada',
    reinado: 'Finales del siglo XV',
    descripcion: 'Boabdil, Muhammad XII, fue el último soberano del reino nazarí de Granada. En su nombre se acordó la entrega de la ciudad mediante las Capitulaciones de 1491.',
    hitos: ['1491 · Capitulaciones para la entrega de Granada'],
  },
  {
    id: 'colon',
    nombre: 'Cristóbal Colón',
    rareza: 'Épica',
    categoria: 'Monarquía Hispánica',
    fechas: 'Siglos XV–XVI',
    cargo: 'Navegante al servicio de los Reyes Católicos',
    descripcion: 'Dirigió la expedición que llegó a Guanahaní, una isla habitada de las Bahamas, el 12 de octubre de 1492. La identificación actual de la isla sigue debatida.',
    hitos: ['1492 · Llegada a Guanahaní'],
  },
  {
    id: 'gran-capitan',
    nombre: 'Gonzalo Fernández de Córdoba',
    nombreVisible: 'El Gran Capitán',
    rareza: 'Mítica',
    categoria: 'Grandes guerreros',
    fechas: '1453 — 1515',
    inicial: true,
  },
  {
    id: 'quevedo',
    nombre: 'Francisco de Quevedo',
    subtitulo: 'El ingenio del Siglo de Oro',
    rareza: 'Épica',
    categoria: 'Arte, ciencia y pensamiento',
    fechas: '1580 — 1645',
    inicial: true,
  },
]

export const buscarCarta = (id) => cartas.find((carta) => carta.id === id)
