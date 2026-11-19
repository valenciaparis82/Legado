# LEGADO — Instrucciones generales del proyecto

LEGADO es un proyecto de Trabajo de Fin de Grado del Grado en Diseño y Tecnologías Creativas de la Universitat Politècnica de València (UPV).

## Objetivo del producto

Crear una plataforma web interactiva de divulgación de la historia de España, inicialmente centrada en la época de la Monarquía Hispánica y el Imperio español.

La aplicación combinará:

- Biografías históricas.
- Acontecimientos relacionados.
- Exploración narrativa.
- Cuestionarios.
- Un sistema de cartas coleccionables organizadas en álbumes temáticos.

## Dirección visual

- Estética elegante de museo histórico digital.
- Azul marino oscuro, dorados discretos, mapas antiguos y tipografía editorial.
- Evitar que la interfaz general parezca un videojuego.
- El álbum sí tendrá cartas ornamentadas, huecos bloqueados, siluetas y progreso de colección.
- Diseño responsive y accesible.

## Dirección artística y control del diseño

- El propietario de LEGADO es el responsable de la dirección artística, la identidad visual y las decisiones de diseño.
- Las pantallas, composiciones, colores, tipografías y recursos gráficos se diseñarán y aprobarán previamente con el propietario.
- OpenCode implementará los diseños aprobados usando HTML, CSS y JavaScript. No debe inventar una identidad visual diferente ni introducir cambios estéticos importantes sin autorización.
- Si falta alguna decisión visual, hay que preguntar antes de improvisar.
- Las imágenes de referencia y los recursos gráficos definitivos se proporcionarán desde fuera del proyecto.
- Organizar los recursos en carpetas diferenciadas: referencias de diseño e imágenes definitivas. La estructura concreta se acordará con el propietario antes de crearla.
- La interfaz se construirá con elementos HTML y CSS reales, semánticos, accesibles y responsive. No se usarán capturas completas como fondos para simular interfaces.
- Las ilustraciones históricas generadas con IA serán recursos independientes y se documentará su procedencia.
- Siempre que sea posible, separar las ilustraciones, los marcos de las cartas y los datos de los personajes para facilitar la reutilización.

## Experiencia inicial

El usuario recorrerá un prólogo histórico interactivo, con escenas narrativas sobre los orígenes y la expansión de la Monarquía Hispánica. Al completarlo, recibirá su primera carta coleccionable y podrá acceder al álbum.

## Tecnologías

- Prototipo inicial: Vite, HTML, CSS y JavaScript vanilla.
- Backend futuro por estudiar: Python con FastAPI o una alternativa justificada.
- Base de datos futura: PostgreSQL.
- No incorporar backend ni dependencias innecesarias durante la fase de prototipo.

## Flujo de trabajo autónomo

- La solicitud del propietario autoriza las modificaciones ordinarias necesarias **dentro del alcance solicitado**. El coordinador analiza, organiza y delega en `desarrollador-legado` las tareas que requieren crear o modificar archivos; después revisa el resultado. No envía código ni documentos para que el propietario los copie o guarde manualmente.
- `/feature` analiza, planifica brevemente, implementa mediante el desarrollador, verifica y documenta en una misma solicitud. `/design` crea o actualiza mediante el desarrollador la especificación Markdown de una pantalla; no implementa su HTML, CSS o JavaScript.
- No se exige una segunda aprobación rutinaria si la tarea y el diseño aplicable ya están suficientemente definidos y autorizados. Si falta una decisión visual importante, se pregunta antes de inventarla o implementarla.
- La autonomía no amplía los permisos técnicos de las herramientas: hay que solicitar confirmación para eliminar archivos o datos importantes, instalar dependencias nuevas, modificar configuraciones críticas, cambiar significativamente la arquitectura, ejecutar operaciones Git destructivas o contradecir un diseño visual aprobado. Si una operación está denegada por permisos, se informa del bloqueo; no se elude con otra herramienta.
- El desarrollador registra automáticamente las tareas relevantes y el uso de IA en `docs/MEMORY.md`; el coordinador comprueba esa actualización antes de cerrar la tarea.

## Normas de desarrollo

- Priorizar la calidad del diseño y la experiencia de usuario, por tratarse de un TFG de Diseño y Tecnologías Creativas.
- Mantener código legible, modular y fácil de explicar.
- Aplicar principios SOLID y separación de responsabilidades cuando corresponda, evitando sobreingeniería.
- No implementar funcionalidades adicionales sin autorización.
- Antes de cambios importantes, explicar el plan.
- No eliminar archivos o datos importantes ni modificar configuraciones críticas sin consultar. Tampoco instalar dependencias, alterar significativamente la arquitectura ni ejecutar operaciones Git destructivas sin confirmación.
- Verificar las funcionalidades y comprobar los errores antes de dar una tarea por terminada.
- Explicar al propietario del proyecto qué se ha implementado y cómo funciona.
- Mantener el proyecto preparado para utilizar Git y GitHub.

## Desarrollo orientado al aprendizaje

El propietario está aprendiendo programación y desarrollo de software, especialmente JavaScript, Python, arquitectura de software y buenas prácticas. OpenCode debe actuar también como mentor técnico, no solo como generador de código.

### Comentarios en el código

- Escribir código claro, legible y con nombres descriptivos.
- Añadir comentarios didácticos en español cuando ayuden a comprender conceptos importantes.
- Explicar con comentarios la finalidad de funciones, clases, módulos o bloques de lógica que no resulten evidentes.
- Documentar especialmente las decisiones arquitectónicas, las reglas de negocio y los algoritmos con cierta complejidad.
- Explicar conceptos como funciones asíncronas, promesas, eventos, módulos, estados, objetos y manipulación del DOM cuando aparezcan y sean relevantes.
- Evitar comentarios redundantes que repitan lo que hace una línea de código; no comentar cada línea de forma indiscriminada.
- Mantener los comentarios actualizados cuando se modifique el código.

### Explicación al finalizar cada tarea

Después de implementar una funcionalidad, el desarrollador proporcionará una explicación didáctica en español con estos apartados:

1. **Qué hemos construido:** descripción de la funcionalidad.
2. **Qué archivos hemos modificado:** finalidad de cada archivo.
3. **Cómo funciona:** flujo de ejecución y partes principales del código.
4. **Qué conceptos de programación hemos utilizado:** explicación sencilla con ejemplos del propio proyecto.
5. **Por qué se ha implementado así:** decisiones técnicas y alternativas relevantes.
6. **Cómo comprobar que funciona:** instrucciones de prueba.
7. **Qué debería aprender el propietario:** dos o tres conceptos importantes de la tarea.

Adaptar la profundidad al nivel de una persona que está aprendiendo, sin sacrificar buenas prácticas profesionales. Cuando sea conveniente, proponer un pequeño ejercicio o pregunta de comprensión sin bloquear el avance.

### Arquitectura y buenas prácticas

- Aplicar separación de responsabilidades y principios SOLID cuando aporten valor.
- Evitar sobreingeniería y abstracciones innecesarias.
- Priorizar soluciones comprensibles, mantenibles y fáciles de explicar en la defensa del TFG.
- No introducir tecnologías o patrones complejos sin justificar su necesidad.
- Cuando exista una decisión técnica importante, explicar sus ventajas e inconvenientes antes de implementarla.

## Rigor histórico

- No inventar hechos, fechas, citas ni referencias.
- Distinguir los hechos documentados de las recreaciones artísticas.
- Tratar los acontecimientos históricos con rigor y contexto, incluyendo diferentes perspectivas cuando sea pertinente.
- Las ilustraciones generadas con IA deberán identificarse como recreaciones.

## Uso académico de IA

El uso de IA está permitido según la orientación inicial del posible tutor, siempre que se declare.

- Mantener un registro de las herramientas utilizadas, sus tareas y las decisiones relevantes en `docs/MEMORY.md`.
- No atribuir a la IA fuentes históricas que no hayan sido verificadas.
- Toda recreación visual asistida por IA debe etiquetarse como tal en la interfaz o en su documentación.

## Documentación

- Consultar `docs/MEMORY.md` antes de empezar una tarea para conocer el estado y las decisiones previas.
- Actualizar directamente `docs/MEMORY.md` al finalizar cada tarea relevante, sin pedir al propietario que lo haga manualmente, incluyendo el registro de uso de IA y las decisiones de diseño aprobadas y su justificación, para la documentación del TFG.
