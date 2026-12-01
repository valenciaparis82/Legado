import anverso from '../../images/cartas/isabelCatolica/anverso.png'
import reverso from '../../images/cartas/isabelCatolica/reverso.png'
import anversoBoabdil from '../../images/cartas/boabdil/anverso.png'
import reversoBoabdil from '../../images/cartas/boabdil/reverso.png'
import anversoGranCapitan from '../../images/cartas/gran-capitan/anverso.png'
import reversoGranCapitan from '../../images/cartas/gran-capitan/reverso.png'
import anversoQuevedo from '../../images/cartas/quevedo/anverso.png'
import reversoQuevedo from '../../images/cartas/quevedo/reverso.png'

// Vite incorpora las imágenes al build y conserva los PNG originales intactos.
export const imagenesCartas = {
  'isabel-i': { anverso, reverso },
  boabdil: { anverso: anversoBoabdil, reverso: reversoBoabdil },
  'gran-capitan': { anverso: anversoGranCapitan, reverso: reversoGranCapitan },
  quevedo: { anverso: anversoQuevedo, reverso: reversoQuevedo },
}
