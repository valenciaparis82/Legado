# Colecciones temáticas — alcance aprobado para el prototipo

Fecha: 2026-11-28. Dirección artística del propietario: museo histórico digital, azul marino, dorado discreto y tipografía editorial. Este documento no sustituye las decisiones previas de portada, álbum o salas.

## Recorrido

- «Explorar» en la portada abre `#/colecciones`. `#/salas` conserva sus dos salas funcionales y se alcanza desde «La Monarquía Hispánica».
- La presentación muestra cuatro áreas: «La Monarquía Hispánica», «Grandes guerreros», «Mujeres que hicieron historia» y «Arte, ciencia y pensamiento». Solo se crean enlaces hacia destinos reales.
- «Grandes guerreros» enlaza a la misma carta `gran-capitan` del álbum. La tarjeta «Cartagena de Indias, 1741 · Blas de Lezo · Próximamente» es editorial, no una sala ni un control.
- «Mujeres que hicieron historia» referencia la carta `isabel-i` sin duplicarla ni concederla: si está bloqueada, se muestra solo su estado. El área de arte, ciencia y pensamiento no tiene destinos disponibles todavía.
- El álbum mantiene cuatro columnas en escritorio, tres en tableta y dos en móvil. Doce posiciones: tres IDs reales y nueve reservas anónimas. La primera fila debe verificarse a 1920 × 1080; las demás usan el scroll normal de la página.

## Estados y recursos

- El Gran Capitán es una carta inicial disponible por regla derivada, sin escritura en `legado:coleccion:v1`. Isabel y Boabdil conservan su desbloqueo previo.
- MÍTICA: bronce envejecido, acero y azul profundo, sin alterar el PNG original. ÉPICA: cartas existentes intactas. LEGENDARIA: clasificación futura sin ninguna carta atribuida.
- Los PNG de `images/cartas/gran-capitan/` (1024 × 1536 px cada uno) se reutilizan intactos. Su autoría, licencia y eventual creación con IA están pendientes de confirmación; se tratan como recreaciones artísticas, no fuentes.
- Hasta recibir el contenido literal del propietario, la ficha mostrará «Biografía en preparación» y el reverso gráfico sin síntesis HTML. La audiencia con IA del Gran Capitán también queda pendiente de la ficha backend ID 6 y el saludo aprobado: no se usará otro personaje para simularla.
- La vista previa de Blas usa únicamente HTML y CSS; no existe una ilustración aprobada para esa tarjeta. Las descripciones históricas extensas, la biografía, el texto del reverso y las fuentes RAG quedan pendientes.

## Accesibilidad y límites

Enlaces únicamente para rutas existentes y accesibles, tarjetas futuras sin falsa interactividad, foco visible y títulos semánticos. Movimiento reducido sin animaciones de presentación. La rareza es una etiqueta de colección, no un juicio sobre la importancia histórica. Esta fase no modifica `src/prologo/`, estuche, imágenes, backend ni la configuración local.

## Evolución aprobada: álbumes temáticos y portadas compactas (2026-11-28)

Esta ampliación sustituye el recorrido anterior **directo desde las portadas a las cartas**; conserva las cuatro colecciones, el adelanto no jugable de Blas y todas las reglas anteriores de disponibilidad y recursos.

- `#/colecciones` ofrece cuatro enlaces principales explícitos, uno por portada, a `#/colecciones/{id}`. «Explorar las salas 01 y 02» sigue siendo un enlace secundario diferente en La Monarquía Hispánica. Las imágenes reales son los cuatro **PNG** de `images/colecciones/`, no los WebP inicialmente anunciados; no se modifican.
- Cada álbum temático reutiliza galería y ficha del álbum general: **8 posiciones** (dos filas de cuatro en escritorio; tres columnas en tableta y dos en móvil). Monarquía Hispánica: `isabel-i` y `boabdil`, este último por el contexto de Granada, **sin presentarlo como monarca de la Monarquía Hispánica**. Grandes guerreros: `gran-capitan`. Mujeres: el mismo `isabel-i`, sin duplicar carta ni progreso. Arte, ciencia y pensamiento: ocho reservas anónimas; la presentación indica los ámbitos propuestos, sin personajes inventados.
- El contador temático es `disponibles / 8`; las reservas no cuentan como cartas disponibles. El álbum general `#/album` conserva tres cartas reales y nueve reservas (**12 posiciones**) y un acceso discreto a colecciones. El desbloqueo compartido sigue siendo el array de IDs `legado:coleccion:v1`; Gran Capitán es inicial por regla calculada. No se crean claves de progreso nuevas.
- Las fichas continúan en `#/album?carta={id}`. Un enlace desde un álbum temático añade `&desde={idColeccion}` para ofrecer el regreso a esa colección **solo si contiene el ID de la carta**; ese parámetro no desbloquea nada y los enlaces sin contexto conservan «Volver al álbum». Las cartas bloqueadas carecen de enlace, incluso si se conoce la URL de la ficha. Blas permanece como texto editorial sin ruta ni carta.
- Las portadas conservan paleta, serif y marcos discretos, pero reducen el espacio superior y reservan unos `17rem` para la pintura en escritorio: objetivo orientativo de **400–450 px** de alto por entrada, flexible con el texto. Una transición superior CSS funde el azul con las escenas sin filtro global; el encuadre superior protege rostros y el del gabinete prioriza los libros del primer plano. En móvil se muestra el PNG completo con altura automática y una columna. Medir encuadres, proporciones y lectura real a 1920 × 1080 y 375 px antes de cerrar la aprobación artística.

## Estado posterior aprobado (2026-12-01)

Las referencias anteriores a tres cartas y a contenidos «en preparación» describen las fases de noviembre; no son el estado actual. El álbum general conserva **12 posiciones**, ahora con cuatro IDs reales (`isabel-i`, `boabdil`, `gran-capitan` y `quevedo`) y ocho reservas anónimas. Arte, ciencia y pensamiento presenta `quevedo` en su álbum de ocho posiciones, con siete reservas; las demás colecciones conservan sus IDs y tamaños.

El Gran Capitán ya dispone de biografía y reverso con textos aportados por el propietario, además de audiencia vinculada a `character_id: 6`. Quevedo es una carta ÉPICA inicial con biografía, reverso y audiencia vinculada a `character_id: 7`; sus dos PNG se identifican como recreaciones artísticas con IA según el propietario. Las fichas siguen utilizando el mismo catálogo, las mismas reglas de desbloqueo y el mismo regreso contextual. Las audiencias son recreaciones narrativas, no testimonios ni fuentes históricas; la documentación de procedencia y límites de Quevedo está en `docs/recursos/fuentes-carta-quevedo.md`.

El propietario ha aprobado visualmente las cartas de Gran Capitán y Quevedo y comunica haber probado con Gemini la audiencia del Gran Capitán (envío, respuesta, ocultación, recuperación y finalización). Es una **verificación comunicada por el propietario**, no una prueba reproducida por este asistente. Siguen pendientes una revisión responsive y de accesibilidad completa y una prueba real de la audiencia de Quevedo; no se atribuyen al propietario validaciones que no haya comunicado.

## Evolución aprobada: recorridos narrativos separados (2026-12-04)

Esta decisión sustituye la navegación anterior de `#/colecciones` hacia `#/salas`, descrita en las fases de noviembre; no cambia el contenido ni el progreso de las salas o cartas.

- Inicio mantiene «Comenzar mi viaje» hacia Sala 01 y añade un enlace secundario visible «Recorridos históricos» a `#/recorridos`, sin sustituir el hero. «Explorar» sigue enlazando a las cuatro colecciones temáticas.
- `#/recorridos` muestra solo «La Monarquía Hispánica»; `#/recorridos/monarquia-hispanica` abre el explorador de Sala 01 y Sala 02. La antigua `#/salas` sigue mostrando ese mismo explorador como ruta compatible, incluidos los regresos ya existentes de Sala 02 y del estuche.
- `#/colecciones` contiene solo cuatro portadas de álbumes temáticos. La vista previa de Blas de Lezo se conserva aparte, bajo «Próximamente», sin enlace ni apariencia de quinta colección. No se crean nuevas salas ni personajes.
- Los cuatro álbumes temáticos y el álbum general reutilizan sus fichas y la disponibilidad compartida en `legado:coleccion:v1` (más las cartas iniciales derivadas); los parámetros de regreso contextual no desbloquean cartas. No se modifica la persistencia, la recompensa, las biografías ni las audiencias.
- La portada del recorrido reutiliza el lenguaje del explorador de salas; sin imágenes nuevas ni cambios de identidad. Pendiente comprobar composición, foco, teclado, contraste y respuesta en navegador y dispositivos reales.

## Ajuste aprobado: navegación principal compartida (2026-12-04)

Esta decisión sustituye únicamente el acceso secundario de Inicio descrito arriba. Las cuatro pestañas, en orden Inicio · Salas · Explorar · Mi álbum, se generan desde una sola plantilla: Inicio, portada de recorridos, explorador (`#/recorridos/monarquia-hispanica` y `#/salas`), Colecciones y álbumes. «Salas» conduce a `#/recorridos`; «Explorar» permanece en `#/colecciones`. El álbum temático y sus fichas con contexto válido marcan «Explorar»; el álbum general y las fichas sin contexto válido marcan «Mi álbum». La pestaña de la sección visible usa `aria-current="page"`.

Sala 01 y Sala 02 conservan sus cabeceras inmersivas y controles de regreso existentes: no incorporan la barra completa para no reducir el escenario ni alterar su composición, audio o recompensas. En esas escenas no existe pestaña que deba marcarse. La navegación principal debe poder partirse en filas en móvil, conservar foco visible y no ocultar destinos. Pendiente revisión visual a distintos anchos y con teclado.

## Simplificación aprobada: salas sin pantalla intermedia (2026-12-04)

Esta decisión reemplaza únicamente la entrada anterior por recorrido: «Salas» enlaza a `#/salas` y presenta directamente dos tarjetas con imágenes y accesos independientes a `#/prologo/sala-01` y `#/prologo/sala-02`. `#/recorridos` y `#/recorridos/monarquia-hispanica` siguen funcionando como alias del **mismo** explorador, sin tarjeta de selección previa ni enlace de regreso circular. La plantilla anterior `src/salas/recorridos.js` se conserva sin usar, pendiente de revisar su retirada después de validar la navegación.

Las dos salas empiezan en estado «descubierta» y son visitables desde el principio. Sala 02 **no está condicionada** al cierre de Sala 01 en el prototipo actual; solo se considera «completada» cuando se obtiene la carta de Boabdil mediante sus condiciones existentes. La Sala 01 se completa al obtener Isabel. Ni las claves de progreso ni el bloqueo de la recompensa se modifican. Las cuatro colecciones, álbumes, biografías y audiencias quedan separados de las salas y sin cambios.

## Ajuste aprobado: salas futuras y navegación editorial (2026-12-07)

Esta decisión reemplaza solo las menciones anteriores a la pestaña «Explorar» y al adelanto de Cartagena dentro de Colecciones; no modifica el historial de aquellas fases. Las pestañas son Inicio · Salas · **Colecciones** · Mi álbum, con las mismas rutas. El explorador anuncia después de Sala 01 y Sala 02 tres tarjetas sin imagen, enlace ni progreso: Sala 03 «Colón · 1492», Sala 04 «Cervantes · 1605» y Sala 05 «Cartagena de Indias · 1741», todas «Próximamente». Son rótulos editoriales proporcionados por el propietario; su contenido y contextualización histórica no se han desarrollado ni verificado para salas futuras.

Las cuatro colecciones y las cartas existentes continúan sin cambios. Se retira únicamente de su portada el adelanto editorial de Cartagena/Blas; ninguna carta ni recurso se elimina. Sala 01 conserva imágenes, audio, controles y guion: la exploración de cinco territorios y la transcripción íntegra pasan a secciones plegables accesibles por teclado, reduciendo el texto inicialmente visible; se retiran una nota contextual duplicada, navegación de pie repetida y avisos internos de producción, no las advertencias de recreación y mapa sin cartografía contrastada. Sala 02 conserva las tres preguntas y el guardado; resalta el examen y la continuación tras los dos primeros aciertos. El tercero abre el final con dos acciones: reclamar y volver a salas, o, si Boabdil ya existe, ver en el álbum y volver a salas. La tapa del estuche se abre mediante un botón transparente sobre su superficie, con foco entregado a la carta al abrir; se conserva el giro y la prueba técnica.

Pendiente: revisión visual y accesible en navegador de los estados, escalas móviles, foco, contraste y ajuste del estuche. No hay nuevas ilustraciones ni afirmaciones históricas añadidas al contenido de las salas existentes.
