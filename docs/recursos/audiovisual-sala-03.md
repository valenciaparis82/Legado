# Sala 03 — Secuencia audiovisual de salida de Palos

## Llegada a Guanahaní — fase 3F (2026-12-11)

Recursos aportados por el propietario, sin editar: `images/sala-03/videos/LEGADO_guanahani_1492.mp4` (24.117.296 bytes), `images/cartas/colon/anverso.png` (PNG RGB, 1024 × 1536 px; 3.536.423 bytes) y `images/cartas/colon/reverso.png` (PNG RGBA, 1024 × 1536 px; 3.478.388 bytes). El propietario declara que las imágenes de las cartas se generaron mediante IA y que el audiovisual se compone de escenas generadas con IA, locución mediante **ElevenLabs** y montaje final en **Shotcut**. Son **recreaciones artísticas**, no documentación visual de 1492. No se presupone que Hailuo AI haya intervenido en esta secuencia: el propietario no ha atribuido a esa herramienta las escenas de Guanahaní. Derechos/licencia, herramienta concreta de generación de las imágenes y escenas, transcripción/subtítulos y cotejo auditivo siguen pendientes de confirmación. El contenedor fue identificado como MP4 con `file`; `ffprobe` no está disponible, de modo que no se ha verificado aquí la duración, los códecs ni el número de pistas. El código reproduce su audio incorporado a velocidad normal, sin audio separado.

Registro: 2026-12-11. Recursos aportados por el propietario; permanecen intactos.

| Recurso | Procedencia declarada | Datos técnicos comprobados |
| --- | --- | --- |
| `images/sala-03/videos/salida-palos-1492.mp4` | Vídeo generado con **Hailuo AI** a partir de una imagen inicial creada mediante IA con **ChatGPT**, según el propietario. Recreación artística, no metraje histórico. | MP4, vídeo AVC `avc1`, 1344 × 768 px, 8,000 s; contiene además una pista de audio `mp4a` de 8,032 s. Tamaño 3.910.794 bytes. |
| `images/sala-03/audios/locucion-salida-palos-1492.mp3` | Locución sintética de **ElevenLabs**, según el propietario. | MP3 MPEG Layer III, mono, 44,1 kHz, 128 kb/s; 366 fotogramas de audio, aproximadamente 9,561 s. Tamaño 169.910 bytes. |

La aplicación silencia siempre la pista incorporada al vídeo y reproduce únicamente el MP3 de ElevenLabs. La primera integración mantuvo el último fotograma ~1,56 s; tras la revisión del propietario se sustituyó ese efecto por reproducción del vídeo a aproximadamente **0,837×** (`8 / 9,561`), manteniendo el MP3 a 1×. **Corrección posterior:** la primera versión ralentizada seguía adelantando el MP3 para ajustarlo al vídeo; eso podía cortar la voz y se corrigió. La locución permanece a 1× y únicamente vuelve al inicio al comenzar o repetir. La secuencia termina cuando termina la voz.

**Ajuste de fluidez posterior:** la corrección que buscaba fotogramas del vídeo cada vez que detectaba un desfase podía causar tirones. Se retiraron esos saltos durante la reproducción normal: el vídeo avanza continuamente a su velocidad fijada. Solo después de una pausa se permite realinear su posición una vez, sin adelantar el MP3. Puede quedar un breve desfase o un último fotograma visible si los relojes o la decodificación difieren. El vídeo original contiene **192 fotogramas en 8 s (24 fps)**; reproducirlo a 0,837× ofrece aproximadamente **20 fotogramas originales por segundo de reproducción**. Quitar saltos de código no puede crear fotogramas intermedios: si sigue pareciendo entrecortado, habrá que evaluar con el propietario un derivado de unos 9,56 s con interpolación, conservando el original.

La pausa y reanudación acompañan al vídeo; al salir, saltar o fallar se detienen los dos archivos. No se descargan al abrir la sala: los elementos HTML comienzan sin `src` y con `preload="none"`; Vite sí los incluye como activos en producción. La calidad del movimiento ralentizado y la sincronía perceptiva requieren comprobación audiovisual en navegador.

**Pendientes:** autoría y condiciones de licencia exactas no verificadas; cotejo auditivo de la locución y disponibilidad de un guion/transcripción o subtítulos verificados para acceso sin sonido. No se atribuye al vídeo ninguna precisión histórica adicional. El origen y las referencias históricas de las etapas se documentan aparte en `fuentes-sala-03.md`.

## Fase 3C — Llegada a Canarias

El propietario proporcionó `images/sala-03/videos/LEGADO_Canarias_1492.mp4` (**24.661.509 bytes**; MP4 comprobado con `file`). Según su declaración, las imágenes históricas son recreaciones mediante IA, las animaciones se generaron con **Hailuo AI**, la voz con **ElevenLabs**, y el montaje final, transiciones, sincronización y fundido se realizaron en **Shotcut**. Se identifica en la interfaz como **recreación artística asistida por IA, no reconstrucción documental exacta**. La autoría, derechos y licencia del audiovisual no se han acreditado por separado.

Se carga únicamente al llegar o al repetir voluntariamente: el MP4 conserva **su propio sonido, su montaje y su velocidad 1×**. No utiliza el MP3 ni el ajuste de velocidad de la partida de Palos. Si el navegador bloquea la reproducción con sonido o falla el archivo, se ofrece reintentar o continuar directamente a la ficha. Falta transcripción/subtítulos verificados para acceso equivalente sin sonido y cotejo visual/auditivo en navegador.

## Fase 3E — Travesía del Atlántico

El propietario proporcionó `images/sala-03/videos/LEGADO_Atlantico_1492.mp4` (**26.184.057 bytes**, identificado como MP4 por `file`), con tres escenas cinematográficas, locución **ElevenLabs**, animaciones **Hailuo AI** y montaje, transiciones y fundido final en **Shotcut**, según su declaración. Se etiqueta en la interfaz como **recreación artística asistida por IA, no reconstrucción documental exacta**. La autoría, derechos y licencia del audiovisual no se han acreditado por separado; el archivo definitivo no se ha modificado.

Duración leída de los átomos internos MP4 con Node (no hay `ffprobe` instalado): contenedor `mvhd` **29,056 s**, pista de vídeo `mdhd` **29,042 s** y pista de audio `mdhd` **29,077 s**, aproximadamente. No se presupone una duración de 27 s. Pendiente corroborar decodificación, sonido, sincronía y duración perceptible en navegador real.

Al finalizar la navegación Canarias → Atlántico se intenta reproducir automáticamente **con su sonido original a 1×**; la acción manual aparece si el navegador lo impide, y el botón de salto siempre permite leer la ficha. Si hay error se ofrecen reintento y salida. Al cerrar o salir se pausa y descarga el elemento sin alterar el recurso. Al reentrar tras la llegada no se inicia sonido: el vídeo solo se repite voluntariamente desde la ficha. La ficha histórica ofrece una **alternativa textual a los hechos esenciales**, pero no equivale a transcripción íntegra de la locución: siguen pendientes guion verificado, subtítulos cotejados y comprobación visual/auditiva y de licencias.
