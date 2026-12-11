# LEGADO — Especificación UX/UI de la pantalla inicial

## Estado y alcance

Diseño de la portada que ve el visitante al entrar en LEGADO, previo al prólogo histórico. Especificación aprobada por el propietario para la portada. Sala 01 constituye el prólogo completo del MVP; «Explorar» sigue pendiente. «Mi álbum» ya es un destino real por decisión posterior aprobada, sin rediseño de la portada.

**Estado posterior (2026-12-04):** «Explorar» ya abre las cuatro colecciones en `#/colecciones`. El propietario aprobó añadir el enlace secundario visible «Recorridos históricos» a `#/recorridos` junto al CTA principal, conservando «Comenzar mi viaje» hacia Sala 01 y la composición del hero. Las referencias de más abajo a «Explorar» como futuro y a un footer sin nuevos accesos describen la primera fase, no el estado vigente; el footer permanece intacto.

**Ajuste posterior aprobado (2026-12-04):** sustituye solo aquel acceso secundario por la pestaña «Salas» en la navegación principal. Orden vigente: Inicio · Salas · Explorar · Mi álbum. «Salas» conduce a `#/recorridos`; el CTA «Comenzar mi viaje» conserva texto, estilo y destino. La cabecera admite distribución en más de una fila cuando falta espacio; el hero y el footer no se rediseñan.

**Navegación vigente tras simplificación (2026-12-04):** la pestaña «Salas» conduce directamente a `#/salas`, donde se muestran las dos experiencias existentes. `#/recorridos` y `#/recorridos/monarquia-hispanica` son alias compatibles del mismo explorador, sin pantalla intermedia. Las frases anteriores describen decisiones ya superadas; el CTA del prólogo y las otras tres pestañas no cambian.

La captura aportada externamente por el propietario es una **referencia de composición y color**, no un recurso definitivo ni una imagen que deba utilizarse como fondo de la interfaz. Su ruta local no se registra para evitar divulgar información del equipo. La ilustración real del proyecto es diferente a la que aparece en esa captura.

## Objetivo y usuario

Presentar LEGADO de forma comprensible a quien visita la web por primera vez y mostrar cuál será la entrada principal a la experiencia histórica. El visitante debe poder distinguir lo disponible ahora de las secciones futuras.

## Jerarquía y estructura de la pantalla

1. **Cabecera:** marca «LEGADO» y opciones «Inicio», «Explorar» y «Mi álbum».
2. **Panel principal:** etiqueta introductoria «Un viaje a través del tiempo»; título «La historia merece ser recordada»; descripción «Descubre la historia, conoce a sus protagonistas y comienza tu colección.»; acción visual principal «Comenzar mi viaje», con su flecha como parte visual de la misma acción.
3. **Panel ilustrado:** en escritorio, mostrar el título, la descripción y la acción sobre la zona izquierda de un panel horizontal con borde fino y esquinas redondeadas, siguiendo la captura. La ilustración `images/portada/portada-legado.webp` ocupa visualmente el panel y conserva su condición de recurso independiente; puede recortarse dentro del panel para ajustarse a la composición. Aplicar un oscurecimiento local detrás del texto si hace falta para garantizar la lectura. No usar la captura como fondo ni generar o sustituir la ilustración.
4. **Icono circular inferior derecho:** decorativo y sin interacción.
5. **Cierre de portada (revisión aprobada el 2026-11-21):** footer de inspiración museística, separado unos 40 px del hero, con fondo azul marino, línea superior dorada, pequeño motivo heráldico ⚜, marca LEGADO centrada y los textos «El pasado nos explica. Su legado nos pertenece» y «Un museo digital interactivo dedicado a descubrir los personajes, acontecimientos y aportaciones que marcaron nuestra historia». Tres conceptos con iconos lineales decorativos —Historia, Conocimiento y Colección—, seguidos de «© 2026 LEGADO · Proyecto académico» y «Diseño y Tecnologías Creativas». Altura orientativa de 180–220 px en escritorio, flexible en móvil. No hay botones ni navegación nuevos.

No incluir la etiqueta «Monarquía Hispánica · siglos XV–XVIII» ni el texto explicativo sobre el esquema que aparecía bajo el panel en la captura de referencia.

La cabecera, el texto, los controles y el panel se construirán con HTML y CSS reales; no se simulará la interfaz mediante una captura de pantalla.

## Navegación e interacciones

| Elemento | Destino futuro | Comportamiento aprobado para esta primera fase |
| --- | --- | --- |
| Inicio | Pantalla inicial | Identifica la página actual. |
| Comenzar mi viaje | Sala 01 del prólogo | En v0.2.0, conservar texto y apariencia; convertirlo en un enlace operativo a la Sala 01 y retirar «Prólogo en preparación». La flecha no es un control independiente. |
| Explorar | Sección de personajes y acontecimientos | Mostrar «Próximamente», sin enlace ni página ficticia mientras no exista la sección. |
| Mi álbum | Sección de cartas coleccionables | En el MVP, enlace a `/#/album` desde la cabecera. Isabel aparece bloqueada o desbloqueada según la colección local. |
| Icono circular | Ninguno por ahora | Solo decorativo. |

Los elementos que todavía no funcionan no deben aparentar que llevan a contenido disponible. Los enlaces a Sala 01 y al álbum son operativos; «Explorar» permanece pendiente.

## Responsive

En móvil, el orden aprobado es: **título, descripción y acción principal antes de la ilustración**, que se muestra completa debajo del contenido dentro del panel para no comprometer la legibilidad. Mantener visibles y ordenadas las opciones de navegación existentes, sin crear un menú móvil nuevo. La composición móvil detallada sigue pendiente de una referencia específica del propietario; esta disposición es provisional.

El footer se muestra después del hero; sus conceptos y línea inferior se distribuyen en varias filas cuando falta espacio, sin imponer altura fija ni desbordamiento horizontal.

## Accesibilidad

- Utilizar estructura semántica para cabecera, navegación y contenido principal, con un título principal identificable.
- Los controles realmente operativos deberán ser utilizables con teclado y tener foco visible.
- Los elementos futuros no deben ser enlaces ficticios ni controles que aparenten funcionar.
- La flecha y el icono circular decorativos no tendrán acción ni foco independientes.
- El motivo heráldico y los iconos del footer son decorativos (`aria-hidden`); los tres conceptos conservan etiquetas de texto comprensibles. El footer es semántico y exclusivo de la portada.
- Comprobar legibilidad y contraste cuando se concreten los colores y la tipografía definitivos.
- La ilustración cumple una función únicamente ambiental, según confirmó el propietario: tratarla como decorativa en la interfaz (por ejemplo, `alt=""` en un elemento `<img>`), sin descripción redundante para lectores de pantalla. Documentar igualmente su procedencia y su condición de recreación artística generada con IA.

## Referencias, recursos y contenido

- **Referencia visual:** captura facilitada fuera del proyecto por el propietario. Sirve para aproximar la cabecera, el panel, la paleta azul marino, crema y dorado, y la jerarquía de texto; no es la ilustración definitiva ni una captura que se incorpore a la web.
- **Ilustración aprobada para esta primera fase:** `images/portada/portada-legado.png`, con copia optimizada `images/portada/portada-legado.webp` utilizada en la aplicación. Fue creada con IA mediante ChatGPT por el propietario: **recreación artística generada con IA, no fuente histórica**. Se conservará como archivo independiente de la interfaz, aunque en escritorio su visualización dentro del panel pueda recortarse. Sus detalles históricos representados no se considerarán hechos verificados; no generar ni sustituir ilustraciones automáticamente.
- **Tipografía provisional aprobada:** usar una serif disponible en el sistema, como Georgia con alternativas serif, para acercarse a la captura sin instalar fuentes. La elección de una tipografía definitiva queda pendiente.
- **Textos:** se conservan provisionalmente los textos de la referencia enumerados en esta especificación. No añadir hechos, fechas o afirmaciones históricas sin verificación.

## Decisiones aprobadas y motivos

- El propietario dirige y aprueba la identidad visual; la captura orienta la estructura de la portada.
- Se elimina la etiqueta histórica inferior por indicación expresa del propietario.
- La ilustración se mantiene separada de los elementos de interfaz para facilitar su uso y eventual sustitución sin convertir la captura de referencia en interfaz.
- Para esta primera fase se aprueba la ilustración aportada y conservada como `images/portada/portada-legado.png` (versión WebP para la web), integrada en un panel con el texto superpuesto en escritorio; sigue siendo una recreación artística generada con IA mediante ChatGPT y no la ilustración de la captura.
- En la primera fase, las secciones y el prólogo aún no disponibles se identificaban como futuros; en v0.2.0 se habilita solo la entrada a Sala 01.
- En móvil, texto y acción preceden a la ilustración completa para preservar la comprensión de la pantalla; las opciones de navegación permanecen visibles sin un menú nuevo.
- Se usa provisionalmente una serif del sistema y colores próximos a la captura para respetar el diseño indicado sin añadir dependencias.

## Pendientes para futuras decisiones

- Decidir, si se cambia la ilustración en el futuro, el recurso sustitutivo y documentar su procedencia; cualquier representación histórica concreta sigue pendiente de verificación.
- Referencia móvil para concretar la composición detallada; la ilustración se mostrará entera y las opciones de navegación seguirán visibles mientras tanto.
- Aprobación de una tipografía definitiva, si se propone alguna; hasta entonces se utilizará una serif del sistema.
- Salas posteriores al prólogo MVP y «Explorar» mediante tareas separadas. El álbum se habilitó por aprobación posterior.

Estos pendientes no autorizan a inventar imágenes, pantallas o comportamientos. La implementación inicial debe limitarse a lo que esta especificación define; cualquier decisión visual imprescindible que siga abierta se consultará al propietario.

## Criterios de aceptación para una futura tarea `/feature`

- La portada respeta la estructura aprobada y reproduce sus textos sin añadir la etiqueta histórica eliminada ni el texto explicativo del esquema.
- La interfaz está construida con elementos HTML/CSS reales, no con la captura como fondo.
- La cabecera y el panel tienen una jerarquía y colores próximos a la captura; el texto y la acción aparecen sobre la ilustración dentro del panel en escritorio. `images/portada/portada-legado.webp` sigue siendo una imagen independiente y decorativa, documentada como recreación artística generada con IA mediante ChatGPT; la captura no se usa como fondo de la interfaz.
- «Explorar» sigue identificada como futura. «Mi álbum» enlaza al álbum real, esté Isabel bloqueada o desbloqueada.
- En v0.2.0 «Comenzar mi viaje» abre la Sala 01 sin cambiar la composición visual de la portada.
- Flecha e icono circular carecen de interacción independiente.
- En móvil, el contenido principal precede a la ilustración, que se muestra entera; las opciones de navegación siguen visibles sin menú nuevo. Los demás detalles visuales todavía pendientes requieren aprobación antes de fijarse.
- Se usa provisionalmente una serif del sistema cercana a la referencia, sin instalar una fuente nueva.
- Se revisan semántica, teclado/foco de los controles operativos y legibilidad; se documentan las comprobaciones manuales pendientes.
