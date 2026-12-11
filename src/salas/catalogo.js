// Los datos de las salas no dependen del DOM. Añadir una sala futura consiste
// en declarar aquí su identidad, estado inicial y destino cuando exista.
export const salas = [
  {
    id: 'sala-01',
    numero: 'SALA 01',
    titulo: 'Los Reyes Católicos',
    subtitulo: 'El nacimiento de una nueva época.',
    ruta: '#/prologo/sala-01',
    estadoInicial: 'descubierta',
    recompensaAlCompletar: 'isabel-i',
    imagen: 'reyes',
  },
  {
    id: 'sala-02',
    numero: 'SALA 02',
    titulo: 'La conquista de Granada',
    subtitulo: 'El final del reino nazarí.',
    ruta: '#/prologo/sala-02',
    estadoInicial: 'descubierta',
    recompensaAlCompletar: 'boabdil',
    imagen: 'granada',
  },
  {
    id: 'sala-03',
    numero: 'SALA 03',
    titulo: 'Colón',
    subtitulo: '1492',
    disponible: false,
  },
  {
    id: 'sala-04',
    numero: 'SALA 04',
    titulo: 'Cervantes',
    subtitulo: '1605',
    disponible: false,
  },
  {
    id: 'sala-05',
    numero: 'SALA 05',
    titulo: 'Cartagena de Indias',
    subtitulo: '1741',
    disponible: false,
  },
]

export const buscarSala = (id) => salas.find((sala) => sala.id === id)
