# Memoria del proyecto LEGADO

> Consultar antes de empezar una tarea. Actualizar al finalizar cada tarea relevante.

## Visión general del proyecto

LEGADO es un TFG del Grado en Diseño y Tecnologías Creativas de la Universitat Politècnica de València (UPV).

El producto es una plataforma web interactiva de divulgación de la historia de España, centrada inicialmente en la Monarquía Hispánica y el Imperio español. Combina biografías, acontecimientos, exploración narrativa, cuestionarios y cartas coleccionables organizadas en álbumes temáticos.

La experiencia de entrada prevista es un prólogo histórico interactivo; al completarlo, el usuario recibe su primera carta y desbloquea el álbum.

## Estado actual

- Proyecto en fase de prototipo inicial con Vite.
- La portada inicial sustituye la interfaz de arranque de Vite en `index.html`, `src/main.js` y `src/style.css`; los recursos antiguos siguen en el proyecto, sin utilizarse en la portada.
- La portada reproduce la composición revisada de la referencia: cabecera dorada y panel ilustrado con textos superpuestos a la izquierda en escritorio; en móvil, el contenido precede a la ilustración completa.
- Git inicializado localmente con rama `main`; `.gitignore` excluye dependencias, builds, entornos, credenciales y temporales. No hay remoto ni publicación en GitHub. La identidad del autor se configuró solo en este repositorio.
- No hay backend ni base de datos.
- No hay funcionalidades históricas, narrativas ni de coleccionismo implementadas todavía.
- Esta memoria y la configuración de agentes se crean como primera tarea documentada del proyecto.

## Tecnologías utilizadas

| Ámbito | Tecnología | Uso |
| --- | --- | --- |
| Build | Vite 8.3.6 | Servidor de desarrollo y empaquetado del prototipo |
| Estructura | HTML5 | `index.html` |
| Estilos | CSS | `src/style.css` |
| Lógica | JavaScript vanilla (ES modules) | `src/main.js`, `src/counter.js` |
| Gestión de dependencias | npm | `package.json`, `package-lock.json` |
| Configuración de agentes | OpenCode v2.3.2 | `.opencode/agents/*.md` |

Sin framework de interfaz, sin backend y sin gestor de base de datos en esta fase.

## Decisiones de diseño aprobadas

- Estética de museo histórico digital: azul marino oscuro, dorados discretos, mapas antiguos y tipografía editorial.
- La interfaz general no debe parecer un videojuego.
- El álbum sí es la excepción ornamentada: cartas, huecos bloqueados, siluetas y progreso de colección.
- Diseño responsive y accesible desde el inicio.
- Prólogo histórico interactivo como experiencia inicial.
- Primera carta coleccionable y acceso al álbum al completar el prólogo.
- Rigor histórico: nada de fechas, citas o hechos inventados; las recreaciones se identifican como tales.
- Uso de IA permitido pero declarado y registrado.
- El propietario tiene el control creativo: es el responsable de la dirección artística, la identidad visual y las decisiones de diseño, que deben aprobarse previamente.
- OpenCode implementa únicamente los diseños aprobados; no inventa una identidad visual propia ni introduce cambios estéticos importantes sin autorización.
- Las imágenes de referencia y los recursos gráficos definitivos se aportan desde fuera del proyecto. Está previsto organizarlos en carpetas diferenciadas (referencias de diseño e imágenes definitivas), pero la estructura concreta queda pendiente de acuerdo con el propietario; todavía no se ha creado ninguna carpeta.
- La interfaz se construye con HTML y CSS reales, semánticos, accesibles y responsive; no se usan capturas completas como fondos para simular interfaces.
- Las ilustraciones históricas generadas con IA son recursos independientes y queda documentada su procedencia y su condición de recreación.
- Siempre que sea posible se separan las ilustraciones, los marcos de las cartas y los datos de los personajes para facilitar su reutilización.
- Portada revisada según `docs/diseno/pantalla-inicial.md` y una captura de referencia aportada externamente por el propietario: texto sobre el panel ilustrado en escritorio, paleta azul marino, crema y dorado y tipografía serif disponible en el sistema (Georgia o alternativa). En móvil, texto antes de la imagen completa y navegación visible. La captura solo sirve de referencia; la imagen ambiental independiente `images/Mapa náutico y galeón al atardecer.png` es diferente y puede recortarse visualmente en escritorio. Es una recreación artística creada con IA mediante ChatGPT por el propietario, no una fuente histórica. Siguen excluidas la etiqueta «Monarquía Hispánica · siglos XV–XVIII» y la nota inferior de la captura.
- «Comenzar mi viaje» muestra «Prólogo en preparación» y carece de acción; «Explorar» y «Mi álbum» muestran «Próximamente» sin enlaces. Motivo: no prometer destinos inexistentes. El círculo inferior derecho es puramente decorativo.

## Funcionalidades implementadas

- Estructura inicial de Vite con HTML, CSS y JavaScript vanilla.
- Portada inicial estática de LEGADO con cabecera, contenido principal, estados de secciones futuras e imagen decorativa aprobada.
- Documentación base del proyecto:
  - `AGENTS.md` con instrucciones generales.
  - `docs/MEMORY.md` con la memoria inicial.
- Configuración de agentes de OpenCode:
  - `.opencode/agents/coordinador.md` (agente principal de análisis y planificación).
  - `.opencode/agents/desarrollador-legado.md` (subagente de implementación).
- Comando de proyecto `.opencode/commands/feature.md`: la solicitud autoriza planificar, delegar la implementación ordinaria, verificar y documentar en la misma ejecución. Solo pide aclaración o confirmación para decisiones esenciales pendientes o acciones sensibles.
- Comando de proyecto `.opencode/commands/design.md`: prepara y delega la creación o actualización directa de una especificación en `docs/diseno/` cuando el diseño está aprobado y suficientemente definido. No implementa la interfaz.
- Repositorio Git local de la primera versión de la portada, con configuración de exclusiones para dependencias, compilación y secretos; sin remoto de GitHub.

## Funcionalidades pendientes

- Aprobar una referencia móvil detallada y, si se desea, una tipografía definitiva; revisar visualmente la portada en navegadores y tamaños reales.
- Prólogo histórico interactivo con escenas narrativas.
- Biografías históricas y acontecimientos relacionados.
- Exploración narrativa.
- Cuestionarios.
- Sistema de cartas coleccionables y álbumes temáticos (huecos bloqueados, siluetas y progreso).
- Contenido histórico verificado con fuentes y perspectivas pertinentes.
- Revisión completa de accesibilidad y responsive de la experiencia final.
- Estudio de backend futuro (Python con FastAPI o alternativa justificada) y PostgreSQL.
- Publicación futura en GitHub solo cuando el propietario la autorice; por ahora el trabajo permanece local.

## Problemas conocidos

- La compilación del rediseño con `npm run build` terminó correctamente. Quedan pendientes las pruebas visuales en navegador, de teclado, contraste y tamaños de pantalla reales, especialmente la lectura del texto sobre la imagen en diferentes anchos. La ilustración empaquetada pesa unos 2,56 MB; valorar su optimización solo con aprobación del propietario y sin alterar el original.
- Todavía no existe un sistema de fuentes históricas verificadas ni un inventario de ilustraciones con etiqueta de recreación.
- No hay backend, base de datos ni persistencia de progreso de colección.
- Las instrucciones de confirmar una eliminación importante no tienen una acción de permisos `delete` independiente en OpenCode V2: `edit` cubre escritura y parcheo. El desarrollador debe respetar esa restricción conversacionalmente; no constituye una barrera técnica adicional para rutas en las que puede editar.

## Decisiones técnicas y sus motivos

- **Vite + HTML/CSS/JavaScript vanilla:** permite prototipar rápido y explicar el código con facilidad en un TFG de Diseño; evita dependencias innecesarias.
- **Portada sin enlaces falsos ni manejadores:** las secciones futuras son texto, no controles; evita confundir al visitante o incluir elementos sin función en el orden de tabulación. La imagen se importa mediante Vite desde su ubicación original como elemento `<img>` independiente, no como captura de interfaz. En escritorio `object-fit: cover` permite ajustarla al panel y un degradado CSS oscurece la zona del texto; en móvil se muestra completa con ancho flexible y altura automática. La imagen original no se modifica.
- **Módulos y separación de responsabilidades en `src/`:** facilita mantener el código legible y aplicar SOLID sin sobreingeniería.
- **Sin backend en el prototipo:** reduce complejidad y permite centrar el esfuerzo en diseño y experiencia de usuario.
- **Backend futuro:** Python con FastAPI, o alternativa justificada, y PostgreSQL como base de datos; se decidirá más adelante con una justificación explícita.
- **IA declarada:** se permite con fines académicos según la orientación inicial del posible tutor, pero se registra y no se usa como fuente histórica.
- **Agentes en `.opencode/agents/*.md`:** formato nativo de OpenCode V2. Se usa frontmatter V2 (`description`, `mode`, `permissions`); el cuerpo del Markdown es el prompt del agente. No se usan campos heredados de V1 como `prompt`, `permission`, `tools` ni `agent`.
- **Permisos por rol:** el coordinador sigue sin editar ni ejecutar comandos de implementación y solo puede delegar en `desarrollador-legado`. El desarrollador puede editar `src/**`, `index.html`, `public/**` y `docs/**` (incluidas especificaciones y memoria); `package.json`, `vite.config.js`, `AGENTS.md` y `.opencode/**` siguen requiriendo permiso. Su terminal conserva una lista limitada de comandos de comprobación, inspección Git e instalación con confirmación; el resto está denegado. No se concedió permiso de edición general.
- **Desarrollo orientado al aprendizaje:** el propietario está aprendiendo programación (JavaScript, Python, arquitectura y buenas prácticas), así que OpenCode actúa también como mentor técnico, no solo como generador de código.
- **Comentarios didácticos en español:** se añaden cuando aclaran conceptos o decisiones no evidentes, evitando comentarios redundantes que repitan una línea de código.
- **Explicación obligatoria al finalizar cada tarea:** se estructuran los siete apartados definidos en `AGENTS.md` (qué hemos construido, qué archivos hemos modificado, cómo funciona, qué conceptos hemos utilizado, por qué se ha implementado así, cómo comprobarlo y qué debería aprender el propietario), adaptando la profundidad al nivel de aprendizaje y proponiendo un ejercicio breve cuando sea útil sin bloquear el avance.
- **Arquitectura comprensible:** se aplica separación de responsabilidades y SOLID solo cuando aportan valor, sin sobreingeniería ni patrones complejos sin justificar; se explican ventajas e inconvenientes antes de adoptar una decisión técnica importante.
- **Registro de decisiones de diseño:** se documentan las decisiones aprobadas y su justificación en `docs/MEMORY.md` para poder utilizarlas en la memoria y defensa del TFG.
- **Comando `/feature` autónomo:** el Markdown selecciona `coordinador` en la sesión actual (`subagent: false`) y usa `$ARGUMENTS`. Una descripción suficiente autoriza los cambios ordinarios dentro del alcance: analiza, comunica plan breve, delega en `desarrollador-legado`, revisa pruebas y memoria y explica resultados en la misma ejecución. Las acciones sensibles y los diseños sin decisiones esenciales se consultan antes de proceder. Es una instrucción conversacional, no una anulación de permisos de herramientas.
- **Comando `/design` con guardado delegado:** `coordinador` analiza referencias y decisiones aprobadas, deriva una ruta segura y delega en `desarrollador-legado` la edición directa de `docs/diseno/<slug>.md` y de `docs/MEMORY.md`. Consulta únicamente decisiones visuales importantes todavía abiertas o colisiones/destrucciones; no implementa HTML/CSS/JS ni exige guardado manual. Se evita inventar identidad visual o declarar aprobadas propuestas pendientes.
- **Git local y exclusiones:** `git init -b main` y configuración de autor exclusivamente con `git config --local` para no alterar otras carpetas. `.gitignore` conserva código, ilustración, `AGENTS.md`, agentes, comandos y documentación, pero excluye `node_modules/`, `dist/`, `.env*`, credenciales, claves y archivos temporales. Se revisaron nombres de archivos y patrones de secretos antes de añadirlos; una búsqueda automatizada no sustituye una auditoría exhaustiva de privacidad.

## Registro de uso de inteligencia artificial

| Fecha | Herramienta | Tarea | Decisiones y verificación |
| --- | --- | --- | --- |
| 2026-11-19 | OpenCode v2.3.2 (asistente Big Pickle) | Revisión de la estructura del repositorio, consulta de la documentación oficial de OpenCode V2, redacción de `AGENTS.md`, `docs/MEMORY.md`, los dos archivos de agentes y su validación con `opencode debug agents` | No se han usado fuentes históricas. No se han generado ilustraciones. Las decisiones de producto proceden del encargo del propietario; las decisiones de configuración se contrastaron con la documentación oficial de OpenCode V2. |
| 2026-11-19 | OpenCode v2.3.2 (asistente Big Pickle) | Ampliación de instrucciones de control artístico y mentoría técnica | Nuevas normas indicadas por el propietario; no se han generado ilustraciones ni fuentes históricas; se conservan modos y permisos de los agentes. |
| 2026-11-19 | OpenCode (asistente desarrollador-legado) | Redacción del comando `/feature` y actualización de esta memoria | Autorización expresa del propietario para estos dos archivos; sintaxis del comando contrastada con la documentación oficial de comandos de OpenCode V2. No se han generado ilustraciones ni contenido histórico. |
| 2026-11-19 | OpenCode (asistente desarrollador-legado) | Redacción autorizada de `/design` y actualización de esta memoria | Convenciones contrastadas con la documentación oficial de comandos; se respeta el control artístico y el guardado manual sin ampliar permisos. No se han creado especificaciones ni generado imágenes o contenido histórico. |
| 2026-11-19 | OpenCode (asistente desarrollador-legado y coordinador) | Implementación de la portada aprobada, actualización de la memoria y verificación de compilación | Diseño y textos tomados de `docs/diseno/pantalla-inicial.md`; imagen suministrada por el propietario y creada con IA mediante ChatGPT, identificada como recreación artística, no fuente histórica. No se generaron imágenes ni hechos históricos. El subagente no pudo usar la terminal; el coordinador ejecutó después `npm run build` correctamente. Pendiente revisión manual en navegador. |
| 2026-11-19 | OpenCode (asistente de implementación) | Revisión de la especificación y rediseño de portada según captura del propietario | Captura externa usada solo como referencia visual; no se incorporó como recurso. Se reutilizó la ilustración del propietario creada con IA mediante ChatGPT, sin alterarla ni tratarla como fuente histórica. Se verificó la compilación con `npm run build`; pendiente revisión visual y de accesibilidad en navegador. |
| 2026-11-19 | OpenCode (asistente de configuración) | Reorganización autorizada de los agentes y los comandos `/design` y `/feature`, junto a `AGENTS.md` y esta memoria | Contraste de sintaxis V2 con la documentación oficial de agentes, comandos y permisos de OpenCode; validación de YAML, carga de agentes y registro de comandos. No se modificó la interfaz, ni se generaron ilustraciones, fuentes o hechos históricos. |
| 2026-11-19 | OpenCode (asistente de desarrollo) | Preparación de Git local y primera versión con portada | Revisión de archivos candidatos y exclusiones, compilación con Vite y documentación de Git; no se generó contenido histórico ni se publicó en GitHub. La imagen IA existente se conserva como recurso y sigue declarada en esta memoria. |

## Historial de trabajo

### 2026-11-19

- Revisión de la estructura inicial del repositorio y de la versión instalada de OpenCode (v2.3.2).
- Comprobación de las convenciones V2 de agentes, permisos e instrucciones en la documentación oficial.
- Creación de `AGENTS.md`, `docs/MEMORY.md`, `.opencode/agents/coordinador.md` y `.opencode/agents/desarrollador-legado.md`.
- Validación: `opencode debug agents` reconoce `coordinador` como `primary` y `desarrollador-legado` como `subagent` con sus permisos; `opencode debug config` confirma la carga de `.opencode/`; el frontmatter YAML se validó correctamente.
- Sin modificaciones a la interfaz ni a la lógica de la aplicación (`index.html`, `src/**`, `package.json` y `vite.config.js` permanecen intactos).
- Actualización de los tres archivos de instrucciones: `AGENTS.md`, `.opencode/agents/coordinador.md` y `.opencode/agents/desarrollador-legado.md`, además de este `docs/MEMORY.md`.
- Registro de las nuevas decisiones de diseño y técnicas en este documento, incluida la justificación para la documentación del TFG.
- El propietario autorizó explícitamente la edición de los archivos protegidos (`AGENTS.md` y `.opencode/agents/*.md`) antes de cualquier cambio.
- Sin cambios en código de la aplicación, Vite, dependencias ni funcionalidades nuevas.
- Verificación del frontmatter: se compararon los 24 y 57 renglones del frontmatter original contra el final y son idénticos carácter a carácter; `coordinador` conserva `mode: primary`, `color: "#b8912f"` y sus 6 reglas de permisos, y `desarrollador-legado` conserva `mode: subagent`, `color: "#2f4f7f"` y sus 17 reglas, todas con los mismos `action`, `resource` y `effect`. La validación estructural del YAML (delimitadores, claves y valores `allow`/`deny`/`ask`) no detectó errores.
- Limitación de la verificación: el subagente no tiene permiso de `shell` y la API local de OpenCode no respondió, por lo que no se pudo ejecutar `opencode debug agents` ni validar con Python/PyYAML en esta sesión; queda pendiente repetir esos dos comandos desde una sesión con permiso de terminal.
- Creación autorizada de `.opencode/commands/feature.md`: frontmatter `description`, `agent: coordinador` y `subagent: false`; plantilla con solicitud mediante `$ARGUMENTS`, primera interacción solo de planificación y segunda condicionada a una aprobación posterior explícita del plan y del diseño aplicable.
- Actualización de esta memoria para documentar el flujo, su límite como instrucción conversacional y el uso de IA. No se han modificado agentes, permisos, código del prototipo, Vite ni dependencias.
- Validación visual del frontmatter y la plantilla frente a la documentación oficial de comandos V2: delimitadores y campos esperados, `$ARGUMENTS` una sola vez, sin bloques shell ni adjuntos automáticos. Se intentó una comprobación automatizada de lectura con Python, pero el permiso de `shell` fue denegado; no se ha ejecutado ni se ha comprobado el registro de `/feature` en la TUI.
- Creación autorizada de `.opencode/commands/design.md` para proponer una pantalla UX/UI primero y, solo tras aprobación posterior en la misma sesión, entregar la especificación completa como texto para guardado manual por el propietario. Ninguna pantalla ni recurso queda aprobada o guardada por este hecho; no se ha creado `docs/diseno/`.
- Se conserva la limitación de permisos: no se editan agentes, permisos, código, dependencias ni configuraciones adicionales. La verificación de carga del comando en la TUI queda pendiente; esta tarea solo permite comprobar el archivo por lectura, no ejecutar validación automática con shell.
- Implementación autorizada de la portada en `index.html`, `src/main.js` y `src/style.css`: `lang="es"`, título LEGADO, sin referencia al favicon Vite, estructura semántica, estados de destinos futuros y recurso original independiente, decorativo y completo. No se eliminaron archivos ni se tocaron dependencias o configuración.
- Verificación estática por lectura del marcado y CSS: una cabecera con navegación, un `main`, un `h1`, sin enlaces ni botones ficticios; imagen con `alt=""` y `height: auto`, sin `object-fit` ni recorte; estilos móviles con navegación visible. El subagente no pudo usar `shell`, pero el coordinador ejecutó `npm run build` correctamente: Vite transformó 6 módulos y generó `dist/` sin errores. El tamaño de la imagen empaquetada es de unos 2,56 MB. No se ha verificado el comportamiento en navegador: quedan pendientes tamaños reales, tabulación, contraste y legibilidad.
- Rediseño solicitado por el propietario tras revisar la primera implementación: cabecera editorial con marca dorada, panel con ilustración original y texto superpuesto en escritorio, serif de sistema y colores próximos a la captura externa. Se actualizó `docs/diseno/pantalla-inicial.md` para reflejar las decisiones, se modificaron `src/main.js` y `src/style.css` sin instalar fuentes ni generar recursos nuevos. Se conservaron los estados de secciones futuras y la exclusión de la etiqueta histórica y la nota inferior. `npm run build` terminó correctamente (6 módulos transformados); pendientes comprobaciones visuales en navegador, contraste efectivo y lectura en móvil y escritorio.
- Por autorización expresa del propietario, actualización exclusiva del flujo de trabajo en `AGENTS.md`, `.opencode/agents/coordinador.md`, `.opencode/agents/desarrollador-legado.md`, `.opencode/commands/feature.md`, `.opencode/commands/design.md` y esta memoria. El coordinador conserva `mode: primary`, edición denegada y delegación restringida al desarrollador; el desarrollador conserva `mode: subagent`, adquiere edición en `docs/**` y mantiene permisos acotados para código y comprobaciones.
- Validación de esta reorganización: se consultó la documentación oficial V2 de agentes, comandos y permisos; PyYAML validó los cuatro frontmatter y las reglas básicas; `opencode reload` recargó la configuración; `opencode debug agents` mostró ambos agentes y la regla `edit docs/**` del desarrollador; la API `GET /api/command` para la ubicación del proyecto registró `design` y `feature`. No se ejecutaron esos comandos con una tarea real, ni se editó `index.html`, `src/**` o `public/**`.
- Por autorización del propietario, se inicializó Git en `main` y se configuró `user.name` y `user.email` únicamente en `.git/config` (no en el repositorio versionado ni globalmente). Se reforzó `.gitignore` para Vite, Node, OpenCode, entornos y credenciales. La revisión de los archivos de proyecto (excluidos dependencias y builds) no detectó nombres sensibles ni patrones habituales de secretos; `git check-ignore` confirmó la exclusión de `node_modules/`, `dist/`, `.env`, `.env.local`, directorios de credenciales y caché de OpenCode, mientras el código, comandos, agentes, imagen y documentos permanecen candidatos al commit.
- `npm run build` pasó correctamente: Vite transformó 6 módulos y generó `dist/`, que permanece excluido del repositorio. Primer commit local solicitado: `feat: primera versión de LEGADO con pantalla de bienvenida`. No se añadió remoto ni se publicó en GitHub.

## Próximo paso recomendado

Revisar el estado y el primer commit local; publicar en GitHub únicamente si el propietario lo solicita más adelante. Seguir pendiente la revisión visual de la portada con `npm run dev` en escritorio y móvil, especialmente recorte y legibilidad, y probar el nuevo flujo de agentes en una tarea futura.
