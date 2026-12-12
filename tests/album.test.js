import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

test('el álbum directo y la selección respetan el desbloqueo sin iniciar estuche', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { crearAlbum } = await vite.ssrLoadModule('/src/album/album.js')
    const { plantillaAudiencia } = await vite.ssrLoadModule('/src/album/audiencia.js')
    const { guardarCarta } = await vite.ssrLoadModule('/src/coleccion/coleccion.js')
    const datos = new Map()
    globalThis.window = {
      localStorage: {
        getItem: (clave) => datos.get(clave) ?? null,
        setItem: (clave, valor) => { datos.set(clave, valor) },
      },
    }
    const bloqueado = crearAlbum('isabel-i')
    assert.match(bloqueado, /href="#\/album" aria-current="page">Mi álbum/)
    assert.match(bloqueado, /Isabel I de Castilla, bloqueada/)
    assert.match(bloqueado, /Boabdil, bloqueada/)
    assert.doesNotMatch(crearAlbum('boabdil'), /class="album-detalle"/)
    assert.match(bloqueado, /<header class="album-cabecera">[\s\S]*?<h1 tabindex="-1">Mi álbum<\/h1>[\s\S]*?2 cartas descubiertas[\s\S]*?<\/header>/)
    assert.doesNotMatch(bloqueado, /Galería de personajes/)
    assert.doesNotMatch(bloqueado, /class="album-detalle"/)
    assert.doesNotMatch(bloqueado, /audiencia-abrir|audiencia-dialogo/)
    assert.doesNotMatch(bloqueado, /estuche-escena/)
    assert.match(bloqueado, /2 cartas descubiertas/)
    assert.match(bloqueado, /href="#\/album\?carta=gran-capitan"/)
    assert.match(bloqueado, /href="#\/album\?carta=quevedo"/)
    assert.equal((bloqueado.match(/Espacio reservado, por descubrir/g) ?? []).length, 7)
    assert.equal((bloqueado.match(/class="album-hueco"/g) ?? []).length, 5)
    assert.equal((bloqueado.match(/class="album-hueco album-reserva"/g) ?? []).length, 7)
    const monarquia = crearAlbum('', 'monarquia-hispanica')
    assert.match(monarquia, /href="#\/colecciones" aria-current="page">Colecciones/)
    assert.match(monarquia, /La Monarquía Hispánica/)
    assert.match(monarquia, /0 de 8 posiciones disponibles/)
    assert.equal((monarquia.match(/class="album-hueco"/g) ?? []).length, 3)
    assert.equal((monarquia.match(/class="album-hueco album-reserva"/g) ?? []).length, 5)
    assert.match(monarquia, /Cristóbal Colón, bloqueada/)
    assert.doesNotMatch(crearAlbum('colon'), /class="album-detalle"/)
    assert.doesNotMatch(monarquia, /href="#\/album\?carta=isabel-i/)
    const guerreros = crearAlbum('', 'grandes-guerreros')
    assert.match(guerreros, /1 de 8 posiciones disponibles/)
    assert.match(guerreros, /href="#\/album\?carta=gran-capitan&amp;desde=grandes-guerreros"/)
    assert.equal((guerreros.match(/class="album-hueco album-reserva"/g) ?? []).length, 7)
    const mujeres = crearAlbum('', 'mujeres-historia')
    assert.match(mujeres, /0 de 8 posiciones disponibles/)
    assert.match(mujeres, /Isabel I de Castilla, bloqueada/)
    const arte = crearAlbum('', 'arte-ciencia-pensamiento')
    assert.match(arte, /1 de 8 posiciones disponibles/)
    assert.equal((arte.match(/class="album-hueco album-reserva"/g) ?? []).length, 7)
    assert.match(arte, /href="#\/album\?carta=quevedo&amp;desde=arte-ciencia-pensamiento"/)
    assert.doesNotMatch(arte, /href="#\/album\?carta=isabel-i/)
    assert.match(crearAlbum('gran-capitan', 'grandes-guerreros'), /href="#\/colecciones\/grandes-guerreros"/)
    assert.match(crearAlbum('gran-capitan', 'grandes-guerreros'), /href="#\/colecciones" aria-current="page">Colecciones/)
    assert.match(crearAlbum('gran-capitan', 'mujeres-historia'), /href="#\/album".*Volver al álbum/)
    assert.match(crearAlbum('gran-capitan', 'mujeres-historia'), /href="#\/album" aria-current="page">Mi álbum/)
    assert.match(crearAlbum('gran-capitan', 'desconocida'), /href="#\/album".*Volver al álbum/)
    assert.doesNotMatch(crearAlbum('isabel-i', 'mujeres-historia'), /class="album-detalle"/)
    guardarCarta('isabel-i', window.localStorage)
    const libre = crearAlbum('isabel-i')
    assert.match(libre, /class="album-detalle album-detalle-breve"/)
    assert.match(libre, /ISABEL I · 1451–1504 · REINA DE CASTILLA/)
    assert.doesNotMatch(libre, /El gabinete de la historia|class="album-cabecera"|Isabel, la mujer que cambió el destino de Castilla/)
    assert.match(libre, /class="album-biografia-breve" role="region" aria-label="Biografía de Isabel I de Castilla" tabindex="0"/)
    assert.doesNotMatch(libre, /album-biografia-navegacion|album-pagina-|album-biografia-medidor/)
    assert.match(libre, /1492 · Primer viaje de Colón/)
    assert.match(libre, /href="#\/album".*Volver al álbum/)
    assert.equal((libre.match(/<h1\b/g) ?? []).length, 1)
    assert.match(libre, /class="album-carta-giro"/)
    assert.match(libre, /Conversar con Isabel/)
    assert.match(libre, /<dialog class="audiencia-dialogo"/)
    assert.match(libre, /isabelCatolica|anverso-/)
    assert.match(libre, /Personaje simulado mediante IA/)
    assert.doesNotMatch(libre, /Conversación con una recreación histórica mediante inteligencia artificial/)
    assert.match(libre, /aria-labelledby="audiencia-titulo"/)
    assert.match(libre, /Carta de Isabel I de Castilla; recreación artística/)
    assert.match(libre, /audiencia-finalizar/)
    assert.doesNotMatch(libre, /class="album-lista"/)
    assert.match(crearAlbum(), /href="#\/album\?carta=isabel-i"/)
    assert.match(crearAlbum(), /3 cartas descubiertas/)
    assert.match(crearAlbum('', 'mujeres-historia'), /1 de 8 posiciones disponibles/)
    assert.match(crearAlbum('', 'monarquia-hispanica'), /1 de 8 posiciones disponibles/)
    assert.match(crearAlbum('isabel-i', 'mujeres-historia'), /href="#\/colecciones\/mujeres-historia"/)
    assert.equal((crearAlbum().match(/class="album-hueco"/g) ?? []).length, 5)
    guardarCarta('boabdil', window.localStorage)
    const boabdil = crearAlbum('boabdil')
    assert.match(boabdil, /BOABDIL · MUHAMMAD XII/)
    assert.match(boabdil, /Boabdil · Muhammad XII · Reino nazarí de Granada/)
    assert.match(boabdil, /data-id="boabdil"/)
    assert.match(boabdil, /class="album-carta-giro"/)
    assert.match(boabdil, /class="album-biografia-breve"/)
    assert.match(boabdil, /Conversar con Boabdil/)
    assert.match(boabdil, /Carta de Boabdil; recreación artística/)
    assert.match(crearAlbum(), /href="#\/album\?carta=boabdil"/)
    assert.match(crearAlbum(), /4 cartas descubiertas/)
    assert.match(crearAlbum('', 'monarquia-hispanica'), /2 de 8 posiciones disponibles/)
    assert.match(crearAlbum('', 'grandes-guerreros'), /1 de 8 posiciones disponibles/)
    assert.match(crearAlbum('boabdil', 'monarquia-hispanica'), /href="#\/colecciones\/monarquia-hispanica"/)
    assert.match(crearAlbum('isabel-i'), /ISABEL I · 1451–1504/)
    assert.doesNotMatch(crearAlbum('desconocida'), /class="album-detalle"/)
    assert.doesNotMatch(crearAlbum('desconocida'), /audiencia-dialogo/)
    const mitica = crearAlbum('gran-capitan')
    assert.match(mitica, /EL GRAN CAPITÁN · 1453–1515 · MÍTICA/)
    assert.match(mitica, /class="album-biografia-breve"/)
    assert.match(mitica, /class="album-reverso-texto album-reverso-gran-capitan"/)
    assert.match(mitica, /Ceriñola y Garellano \(1503\)/)
    assert.match(mitica, /El estratega que supo transformar la manera de combatir\./)
    assert.doesNotMatch(mitica, /Biografía en preparación/)
    assert.match(mitica, /class="album-carta-giro"/)
    assert.doesNotMatch(mitica, /album-pagina-siguiente/)
    assert.match(mitica, /Conversar con el Gran Capitán/)
    assert.match(mitica, /Conversación con Gonzalo Fernández de Córdoba/)
    assert.match(mitica, /Gonzalo Fernández de Córdoba · El Gran Capitán/)
    assert.match(mitica, /Carta de Gonzalo Fernández de Córdoba; recreación artística/)
    assert.match(mitica, /gran-capitan\/anverso.png|anverso-[^"]+\.png/)
    assert.match(mitica, /audiencia-historial|audiencia-formulario|audiencia-finalizar/)
    assert.doesNotMatch(mitica, /audiencia-ocultar/)
    assert.match(mitica, /Personaje simulado mediante IA/)
    assert.doesNotMatch(mitica, /undefined|<span class="album-reverso-pie">LEGADO · MÍTICA/)
    assert.match(crearAlbum('gran-capitan', 'grandes-guerreros'), /Conversar con el Gran Capitán/)
    assert.match(crearAlbum('gran-capitan', 'grandes-guerreros'), /href="#\/colecciones\/grandes-guerreros"/)
    assert.match(crearAlbum('isabel-i', 'grandes-guerreros'), /Conversar con Isabel/)
    const quevedo = crearAlbum('quevedo')
    assert.match(quevedo, /data-id="quevedo"/)
    assert.match(quevedo, /FRANCISCO DE QUEVEDO · 1580–1645 · ÉPICA/)
    assert.match(quevedo, /class="album-carta-giro"/)
    assert.match(quevedo, /album-reverso-texto album-reverso-quevedo/)
    assert.match(quevedo, /Madrid, 1580 – Villanueva de los Infantes, 1645/)
    assert.match(quevedo, /<em>El Buscón<\/em> y los <em>Sueños<\/em>/)
    assert.match(quevedo, /Lema editorial de LEGADO, no cita histórica/)
    assert.doesNotMatch(quevedo, /<span class="album-reverso-pie">LEGADO · ÉPICA|Reinado: undefined/)
    assert.match(quevedo, /class="album-biografia-breve"/)
    assert.match(quevedo, /Conversar con Quevedo/)
    assert.match(quevedo, /Francisco de Quevedo · El ingenio del Siglo de Oro/)
    assert.match(quevedo, /Carta de Francisco de Quevedo; recreación artística/)
    assert.match(quevedo, /Personaje simulado mediante IA/)
    assert.match(quevedo, /href="#\/album".*Volver al álbum/)
    assert.match(crearAlbum('quevedo', 'arte-ciencia-pensamiento'), /href="#\/colecciones\/arte-ciencia-pensamiento"/)
    assert.match(crearAlbum('quevedo', 'otra'), /href="#\/album".*Volver al álbum/)
    assert.match(crearAlbum('quevedo', 'grandes-guerreros'), /href="#\/album".*Volver al álbum/)
    guardarCarta('colon', window.localStorage)
    const colon = crearAlbum('colon', 'monarquia-hispanica')
    assert.doesNotMatch(colon, /Biografía próximamente|class="album-biografia-navegacion"/)
    assert.match(colon, /class="album-detalle album-detalle-colon"/)
    const reverso = colon.split('class="album-cara album-reverso"')[1].split('</button>')[0]
    const anverso = colon.split('class="album-cara album-anverso"')[1].split('class="album-cara album-reverso"')[0]
    assert.doesNotMatch(reverso, /album-reverso-colon-titulo|>CRISTÓBAL COLÓN</)
    assert.match(reverso, /1492 · Llegada a Guanahaní/)
    assert.doesNotMatch(anverso, /album-reverso-colon-titulo/)
    assert.match(colon, /class="album-colon-lectura" role="region" aria-label="Biografía de Cristóbal Colón" tabindex="0"/)
    assert.match(colon, /c\. 1451–1506 · Navegante y almirante/)
    for (const fragmento of [
      'la documentación histórica respalda mayoritariamente su nacimiento en la República de Génova',
      'orígenes valencianos, catalanes y portugueses',
      'tres embarcaciones: la Santa María, la Pinta y la Niña',
      'una isla de las Bahamas habitada por indígenas lucayos',
      'cuatro viajes atlánticos y falleció en Valladolid en 1506',
      'graves consecuencias para los pueblos indígenas',
    ]) assert.ok(colon.includes(fragmento), `Falta texto biográfico: ${fragmento}`)
    assert.equal((colon.match(/<p>Cristóbal Colón fue|<p>Convencido de que|<p>El 12 de octubre alcanzó|<p>Colón realizó cuatro/g) ?? []).length, 4)
    assert.match(colon, /href="#\/colecciones\/monarquia-hispanica"/)
    assert.match(colon, /recreación artística generada mediante IA/)
    assert.match(colon, /<button class="audiencia-pendiente" type="button" disabled>Solicitar audiencia<\/button>\s*<span>Próximamente<\/span>/)
    assert.equal((colon.match(/Solicitar audiencia/g) ?? []).length, 1)
    assert.match(plantillaAudiencia({ id: 'colon' }, true), /audiencia-pendiente" type="button" disabled/)
    assert.doesNotMatch(colon, /Reinado:|audiencia-dialogo|audiencia-formulario|<span class="album-reverso-pie">/)
    assert.match(crearAlbum(), /5 cartas descubiertas/)
    datos.set('legado:coleccion:v1', '{roto')
    assert.match(crearAlbum('gran-capitan'), /class="album-biografia-breve"/)
    assert.match(crearAlbum('gran-capitan'), /Conversar con el Gran Capitán/)
    assert.match(crearAlbum('quevedo'), /Conversar con Quevedo/)
    assert.doesNotMatch(crearAlbum('isabel-i'), /class="album-detalle"/)
    assert.match(crearAlbum(), /role="alert"/)
  } finally {
    delete globalThis.window
    await vite.close()
  }
  const css = readFileSync(new URL('../src/album/album.css', import.meta.url), 'utf8')
  assert.match(css, /\.album-reverso-gran-capitan\s*\{[^}]*inset: 22% 13% 18%;[^}]*justify-content: center;[^}]*gap: 3cqw;/)
  assert.match(css, /\.album-reverso-quevedo\s*\{[^}]*inset: 20% 12% 27%;[^}]*justify-content: center;[^}]*gap: 1\.8cqw;/)
  assert.doesNotMatch(css, /\.album-reverso-colon-titulo/)
  assert.match(css, /\.album-ficha-colon \{[^}]*grid-template-rows: auto minmax\(0, 1fr\) auto auto;[^}]*height: min\(38rem, calc\(100dvh - 8rem\)\)/)
  assert.match(css, /\.album-colon-lectura \{[^}]*overflow: auto/)
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.album-ficha-colon \{ height: clamp\(28rem, 75dvh, 38rem\)/)
})

test('el volteo de Colón conserva nombre accesible y no activa la audiencia pendiente', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const anterior = globalThis.window
  try {
    const { iniciarAlbum } = await vite.ssrLoadModule('/src/album/album.js')
    const manejadores = new Map()
    const clases = new Set()
    const carta = {
      dataset: { id: 'colon', nombre: 'Cristóbal Colón' },
      classList: {
        toggle(nombre) {
          if (clases.has(nombre)) { clases.delete(nombre); return false }
          clases.add(nombre); return true
        },
      },
      addEventListener(tipo, fn) { manejadores.set(tipo, fn) },
      setAttribute(nombre, valor) { this[nombre] = valor },
      querySelector() { return { addEventListener() {} } },
    }
    globalThis.window = { matchMedia: () => ({ matches: true }) }
    const limpiar = iniciarAlbum({ querySelector: (selector) => selector === '.album-carta' ? carta : null })
    manejadores.get('click')()
    assert.equal(carta['aria-pressed'], 'true')
    assert.match(carta['aria-label'], /Reverso: Cristóbal Colón\. Navegante/)
    manejadores.get('click')()
    assert.equal(carta['aria-pressed'], 'false')
    assert.match(carta['aria-label'], /para ver el reverso$/)
    limpiar()
  } finally {
    globalThis.window = anterior
    await vite.close()
  }
})
