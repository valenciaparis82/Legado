# LEGADO — Especificación UX/UI de la pantalla inicial

## Estado y alcance

Diseño de la portada que ve el visitante al entrar en LEGADO, previo al prólogo histórico. Especificación aprobada por el propietario para esta primera fase. No implica que el prólogo, «Explorar» o «Mi álbum» estén implementados.

La captura aportada externamente por el propietario es una **referencia de composición y color**, no un recurso definitivo ni una imagen que deba utilizarse como fondo de la interfaz. Su ruta local no se registra para evitar divulgar información del equipo. La ilustración real del proyecto es diferente a la que aparece en esa captura.

## Objetivo y usuario

Presentar LEGADO de forma comprensible a quien visita la web por primera vez y mostrar cuál será la entrada principal a la experiencia histórica. El visitante debe poder distinguir lo disponible ahora de las secciones futuras.

## Jerarquía y estructura de la pantalla

1. **Cabecera:** marca «LEGADO» y opciones «Inicio», «Explorar» y «Mi álbum».
2. **Panel principal:** etiqueta introductoria «Un viaje a través del tiempo»; título «La historia merece ser recordada»; descripción «Descubre la historia, conoce a sus protagonistas y comienza tu colección.»; acción visual principal «Comenzar mi viaje», con su flecha como parte visual de la misma acción.
3. **Panel ilustrado:** en escritorio, mostrar el título, la descripción y la acción sobre la zona izquierda de un panel horizontal con borde fino y esquinas redondeadas, siguiendo la captura. La ilustración `images/Mapa náutico y galeón al atardecer.png` ocupa visualmente el panel y conserva su condición de recurso independiente; puede recortarse dentro del panel para ajustarse a la composición. Aplicar un oscurecimiento local detrás del texto si hace falta para garantizar la lectura. No usar la captura como fondo ni generar o sustituir la ilustración.
4. **Icono circular inferior derecho:** decorativo y sin interacción.

No incluir la etiqueta «Monarquía Hispánica · siglos XV–XVIII» ni el texto explicativo sobre el esquema que aparecía bajo el panel en la captura de referencia.

La cabecera, el texto, los controles y el panel se construirán con HTML y CSS reales; no se simulará la interfaz mediante una captura de pantalla.

## Navegación e interacciones

| Elemento | Destino futuro | Comportamiento aprobado para esta primera fase |
| --- | --- | --- |
| Inicio | Pantalla inicial | Identifica la página actual. |
| Comenzar mi viaje | Prólogo histórico interactivo | Conservar su texto y apariencia de acción principal, pero indicar «Prólogo en preparación» y no presentarlo como una acción operativa hasta que exista el prólogo. La flecha no es un control independiente. |
| Explorar | Sección de personajes y acontecimientos | Mostrar «Próximamente», sin enlace ni página ficticia mientras no exista la sección. |
| Mi álbum | Sección de cartas coleccionables | Mostrar «Próximamente», sin enlace ni página ficticia mientras no exista la sección. |
| Icono circular | Ninguno por ahora | Solo decorativo. |

Los elementos que todavía no funcionan no deben aparentar que llevan a contenido disponible. Cuando se implemente cada destino, su comportamiento requerirá una tarea propia.

## Responsive

En móvil, el orden aprobado es: **título, descripción y acción principal antes de la ilustración**, que se muestra completa debajo del contenido dentro del panel para no comprometer la legibilidad. Mantener visibles y ordenadas las opciones de navegación existentes, sin crear un menú móvil nuevo. La composición móvil detallada sigue pendiente de una referencia específica del propietario; esta disposición es provisional.

## Accesibilidad

- Utilizar estructura semántica para cabecera, navegación y contenido principal, con un título principal identificable.
- Los controles realmente operativos deberán ser utilizables con teclado y tener foco visible.
- Los elementos futuros no deben ser enlaces ficticios ni controles que aparenten funcionar.
- La flecha y el icono circular decorativos no tendrán acción ni foco independientes.
- Comprobar legibilidad y contraste cuando se concreten los colores y la tipografía definitivos.
- La ilustración cumple una función únicamente ambiental, según confirmó el propietario: tratarla como decorativa en la interfaz (por ejemplo, `alt=""` en un elemento `<img>`), sin descripción redundante para lectores de pantalla. Documentar igualmente su procedencia y su condición de recreación artística generada con IA.

## Referencias, recursos y contenido

- **Referencia visual:** captura facilitada fuera del proyecto por el propietario. Sirve para aproximar la cabecera, el panel, la paleta azul marino, crema y dorado, y la jerarquía de texto; no es la ilustración definitiva ni una captura que se incorpore a la web.
- **Ilustración aprobada para esta primera fase:** `images/Mapa náutico y galeón al atardecer.png`. Fue creada con IA mediante ChatGPT por el propietario: **recreación artística generada con IA, no fuente histórica**. Se conservará como archivo independiente de la interfaz, aunque en escritorio su visualización dentro del panel pueda recortarse. Sus detalles históricos representados no se considerarán hechos verificados; no generar ni sustituir imágenes automáticamente.
- **Tipografía provisional aprobada:** usar una serif disponible en el sistema, como Georgia con alternativas serif, para acercarse a la captura sin instalar fuentes. La elección de una tipografía definitiva queda pendiente.
- **Textos:** se conservan provisionalmente los textos de la referencia enumerados en esta especificación. No añadir hechos, fechas o afirmaciones históricas sin verificación.

## Decisiones aprobadas y motivos

- El propietario dirige y aprueba la identidad visual; la captura orienta la estructura de la portada.
- Se elimina la etiqueta histórica inferior por indicación expresa del propietario.
- La ilustración se mantiene separada de los elementos de interfaz para facilitar su uso y eventual sustitución sin convertir la captura de referencia en interfaz.
- Para esta primera fase se aprueba la ilustración aportada en `images/Mapa náutico y galeón al atardecer.png`, integrada en un panel con el texto superpuesto en escritorio; sigue siendo una recreación artística generada con IA mediante ChatGPT y no la ilustración de la captura.
- Las secciones y el prólogo aún no disponibles se identifican claramente como futuros, evitando confundir al visitante.
- En móvil, texto y acción preceden a la ilustración completa para preservar la comprensión de la pantalla; las opciones de navegación permanecen visibles sin un menú nuevo.
- Se usa provisionalmente una serif del sistema y colores próximos a la captura para respetar el diseño indicado sin añadir dependencias.

## Pendientes para futuras decisiones

- Decidir, si se cambia la ilustración en el futuro, el recurso sustitutivo y documentar su procedencia; cualquier representación histórica concreta sigue pendiente de verificación.
- Referencia móvil para concretar la composición detallada; la ilustración se mostrará entera y las opciones de navegación seguirán visibles mientras tanto.
- Aprobación de una tipografía definitiva, si se propone alguna; hasta entonces se utilizará una serif del sistema.
- Implementación del prólogo, «Explorar» y «Mi álbum» mediante tareas separadas.

Estos pendientes no autorizan a inventar imágenes, pantallas o comportamientos. La implementación inicial debe limitarse a lo que esta especificación define; cualquier decisión visual imprescindible que siga abierta se consultará al propietario.

## Criterios de aceptación para una futura tarea `/feature`

- La portada respeta la estructura aprobada y reproduce sus textos sin añadir la etiqueta histórica eliminada ni el texto explicativo del esquema.
- La interfaz está construida con elementos HTML/CSS reales, no con la captura como fondo.
- La cabecera y el panel tienen una jerarquía y colores próximos a la captura; el texto y la acción aparecen sobre la ilustración dentro del panel en escritorio. `images/Mapa náutico y galeón al atardecer.png` sigue siendo una imagen independiente y decorativa, documentada como recreación artística generada con IA mediante ChatGPT; la captura no se usa como fondo de la interfaz.
- «Explorar» y «Mi álbum» se identifican como futuros y no conducen a páginas ficticias.
- «Comenzar mi viaje» indica que el prólogo está en preparación y no simula iniciarlo.
- Flecha e icono circular carecen de interacción independiente.
- En móvil, el contenido principal precede a la ilustración, que se muestra entera; las opciones de navegación siguen visibles sin menú nuevo. Los demás detalles visuales todavía pendientes requieren aprobación antes de fijarse.
- Se usa provisionalmente una serif del sistema cercana a la referencia, sin instalar una fuente nueva.
- Se revisan semántica, teclado/foco de los controles operativos y legibilidad; se documentan las comprobaciones manuales pendientes.
