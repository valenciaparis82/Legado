// Las colecciones son perspectivas sobre las mismas cartas y salas;
// una referencia compartida nunca crea una segunda recompensa.
export const colecciones = [
  {
    id: 'monarquia-hispanica',
    titulo: 'La Monarquía Hispánica',
    descripcion: 'Personajes y protagonistas de la historia de la Monarquía Hispánica. Boabdil figura por el contexto de Granada, no como monarca de esta.',
    salas: ['sala-01', 'sala-02'],
    cartas: ['isabel-i', 'boabdil'],
    posiciones: 8,
  },
  {
    id: 'grandes-guerreros',
    titulo: 'Grandes guerreros',
    descripcion: 'Comandantes, estrategas y protagonistas militares.',
    cartas: ['gran-capitan'],
    posiciones: 8,
  },
  {
    id: 'mujeres-historia',
    titulo: 'Mujeres que hicieron historia',
    descripcion: 'Mujeres que desempeñaron papeles importantes en la historia.',
    cartas: ['isabel-i'],
    posiciones: 8,
  },
  {
    id: 'arte-ciencia-pensamiento',
    titulo: 'Arte, ciencia y pensamiento',
    descripcion: 'Un espacio por descubrir para escritores, artistas, científicos, navegantes, inventores y pensadores.',
    cartas: ['quevedo'],
    posiciones: 8,
  },
]

export const buscarColeccion = (id) => colecciones.find((coleccion) => coleccion.id === id)

export const vistaPreviaBlas = {
  titulo: 'Cartagena de Indias, 1741',
  protagonista: 'Blas de Lezo',
  estado: 'Próximamente',
}
