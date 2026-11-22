# Sala 01 — Dos coronas, un destino (prólogo v0.2.0)

## Alcance y objetivo

Primera escena accesible desde la portada. Transmitir la entrada a un museo histórico digital, sin vídeo a pantalla completa ni salas ficticias. El año de referencia es 1479. La identidad visual retoma azul marino, dorado discreto, pergamino y serif de sistema de la portada; no se añaden fuentes ni dependencias.

## Jerarquía, composición y estados

1. Cabecera: LEGADO enlazado a portada, indicador «PRÓLOGO · SALA 01» y regreso a portada.
2. Apertura: «Dos coronas, un destino» y «1479».
3. Escenario «Foco de museo» aprobado posteriormente: retrato a la izquierda y mapa a la derecha en **escritorio, tablet y móvil**. Ambos PNG se muestran completos con `object-fit: contain`, sin recortarlos ni alterarlos. En móvil las dos columnas se estrechan sin provocar desbordamiento; confirmar su legibilidad en dispositivo real. Interfaz construida con HTML/CSS, no capturas de pantalla.
4. Bajo las imágenes: subtítulos destacados (aproximadamente 24–28 px en escritorio, adaptables en móvil), barra y controles compactos, con foco visible. La cabecera y el área del reproductor ocupan menos altura que antes.
5. La leyenda de cinco botones y su ficha quedan en una sección inferior independiente; la transcripción completa, nota contextual y regreso permanecen después. El mapa carece de cartografía contrastada: **no se dibujan ni infieren fronteras SVG o coordenadas**. Por decisión posterior, Sala 01 completa el prólogo del MVP: el único botón «Concluir prólogo» está en un aviso fijo inferior que aparece tras la escucha válida, no al final del documento.

## Interacciones y accesibilidad

- Los botones nativos de la leyenda funcionan con teclado (Tab, Enter y Espacio), exponen `aria-pressed` y actualizan una ficha `aria-live`. El foco permanece en el botón seleccionado.
- El MP3 disponible no se reproduce al entrar. «Iniciar visita guiada» alterna con «Pausar visita», «Continuar visita» y «Repetir visita» según el estado real del elemento `<audio>`; hay controles separados para repetir, silenciar y buscar en la barra. El estado informa sin anunciar continuamente cada segundo.
- Al seleccionar un territorio mientras suena el audio se pausa sin cambiar `currentTime`; «Continuar visita» reanuda desde esa posición. Una búsqueda actualiza también subtítulo y escena. Volver a portada detiene el audio.
- El archivo WebVTT contiene las 13 frases del guion proporcionado, sin etiquetas emocionales. Los inicios de las frases y el fin `1:02` fueron facilitados después por el propietario y **aún no se han contrastado por escucha independiente**. Por decisión posterior del propietario, este aviso técnico ya no aparece en la interfaz pública; la limitación se conserva en `docs/recursos/audio-sala-01.md`. El VTT se carga como texto con Vite, sus pistas muestran subtítulos bajo las imágenes y la transcripción visible no depende de esa sincronización. El control declara `aria-controls` y `aria-expanded`.
- Los cinco momentos (mapa, retrato, unión, expectación y cierre) leen `currentTime` y el inicio de las pistas del VTT, no relojes independientes. Durante reproducción, el fondo del escenario se oscurece; el protagonista se ilumina con marco y resplandor dorados y la imagen secundaria permanece visible en penumbra. En unión y cierre, ambos comparten un foco equilibrado. En pausa se conserva el foco; buscar cambia inmediatamente sin transición; al finalizar regresa la iluminación normal. No hay capas superpuestas ni transformación de las imágenes.
- «Concluir prólogo» se habilita solo tras `ended` y escuchar efectivamente al menos el 90 % de los segundos del MP3 (la búsqueda a la última posición no acredita lo no escuchado). Después del audio puede explorarse la leyenda sin límite de tiempo y concluir al pulsar el botón. La primera vez se guarda Isabel en la colección existente antes de la ceremonia del estuche; si ya está desbloqueada, se ofrece ir directamente al álbum. Si falla el almacenamiento, se permite reintentar y no se presenta la ceremonia.
- Aviso de cierre aprobado posteriormente: panel compacto azul marino con ornamento vegetal abstracto dorado, «Tu viaje acaba de comenzar», «Sigue explorando o concluye el prólogo para descubrir tu primer legado» y el único botón de cierre. Oculto antes de la escucha válida; aparece con transición suave, sin movimiento al solicitar reducción, y permanece fijo mientras se explora. El espacio desplazable inferior y el margen de foco toman la altura real del panel; este no intercepta clics fuera de su caja. En la visita repetida el botón se sustituye por «Ver en mi álbum» y el mensaje informa que Isabel ya está en la colección. Los errores de guardado se muestran dentro del aviso. En móvil se reducen espacios y se respeta el área segura inferior; la interferencia visual en pantallas muy pequeñas requiere revisión manual.
- Foco de teclado visible, tamaños flexibles, contraste a revisar en dispositivos reales y transiciones de 850 ms solo si no se solicita reducir movimiento.
- La figura del retrato es una recreación visual, no un documento contemporáneo. Procedencia y herramienta de creación de estos dos PNG pendientes de confirmación. Mapa ilustrativo no validado como cartografía de época.

## Rigor histórico y fuentes

La transcripción de la sala ahora reproduce el guion definitivo facilitado por el propietario para generar el MP3; aún falta contrastarlo palabra por palabra con el audio. La escena no sugiere que Castilla y Aragón formaran un único reino ni presenta el Estado español contemporáneo en 1479. El contenido didáctico de cada territorio conserva su enlace de referencia y se fundamenta en `docs/recursos/fuentes-sala-01.md`. La imagen ilustrada no sustituye fuentes documentales de fronteras.

## Pendientes

- Aportar y documentar procedencia, licencia y referencias visuales de ambos PNG; revisar su fidelidad histórica antes de tratarlos como cartografía o retratos documentales.
- Escuchar el MP3 y contrastar cada frase del guion con los trece inicios facilitados por el propietario; ajustar pausas y confirmar el fin indicado `1:02` frente a la duración real. Después comprobar auditivamente los cinco momentos. La pista de audiodescripción sigue pendiente.
- Salas posteriores al prólogo MVP, todavía no disponibles; la recompensa de Isabel solo se presenta en el primer desbloqueo.
- Comprobación manual en navegador real de contraste, foco, tamaños y legibilidad.
