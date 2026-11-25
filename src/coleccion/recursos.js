import anverso from '../../images/cartas/isabelCatolica/anverso.png'
import reverso from '../../images/cartas/isabelCatolica/reverso.png'
import anversoBoabdil from '../../images/cartas/boabdil/anverso.png'
import reversoBoabdil from '../../images/cartas/boabdil/reverso.png'

// Vite incorpora las imágenes al build y conserva los PNG originales intactos.
export const imagenesCartas = {
  'isabel-i': { anverso, reverso },
  boabdil: { anverso: anversoBoabdil, reverso: reversoBoabdil },
}
