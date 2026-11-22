# Audio de Sala 01 — procedencia y revisión pendiente

- Recurso: `audio/prologo/escena-01/prologo-01-narracion-es.mp3`.
- Procedencia declarada por el propietario (20-11-2026): voz de narración generada mediante **ElevenLabs v3**, aportada al proyecto; duración aproximada indicada: 62 segundos. No se ha generado ni modificado audio durante esta tarea. Licencia y detalles de la voz pendientes de documentar con el propietario.
- Texto previsto: guion facilitado en la solicitud de integración, transcrito en `src/prologo/guion.js`; no se ha podido verificar por escucha que el MP3 pronuncie cada frase exactamente así. El guion no sustituye una fuente histórica; los enlaces históricos del contenido están en `docs/recursos/fuentes-sala-01.md`.
- Subtítulos: `audio/prologo/escena-01/prologo-01-narracion-es.vtt`. Las 13 frases coinciden con el guion escrito. Tras la primera maqueta de tiempos, el propietario facilitó los inicios `0, 7, 9, 11, 15, 19, 27, 32, 38, 46, 49, 53 y 58 s` y el fin `1:02`. Cada subtítulo termina al comenzar el siguiente; el último termina a `1:02`. **Estas marcas proceden del propietario; no se han contrastado auditivamente de forma independiente en este entorno.** Por decisión posterior del propietario, este aviso técnico queda solo en la documentación y no aparece en la interfaz pública.
- Los momentos visuales empiezan en las pistas 1, 2, 5, 10 y 11 del VTT. Si se corrigen sus tiempos, se desplazan junto con los subtítulos. No se han inventado coordenadas del mapa ni usado el MP3 como fuente de hechos históricos.

## Revisión auditiva necesaria

En navegador, reproducir desde el principio y comparar las 13 entradas facilitadas por el propietario con la voz real (incluidas pausas); ajustar el VTT si es necesario. Buscar antes y después de cada cambio de momento, pausar, reanudar y repetir. Comprobar que el fin indicado `1:02` corresponde al final efectivo del archivo y revisar cualquier discrepancia del texto previsto. Confirmar luego con tecnologías de asistencia la comprensión sin audio. Hasta entonces, esta visita **no debe describirse como sincronización auditivamente contrastada**.
