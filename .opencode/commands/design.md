---
description: Documenta directamente una pantalla UX/UI de LEGADO sin implementar su interfaz
agent: coordinador
subagent: false
---

Solicitud de diseño de pantalla: $ARGUMENTS

Este comando autoriza crear o actualizar la **especificación Markdown** de la pantalla solicitada dentro del alcance indicado; no autoriza implementar HTML/CSS/JS ni inventar una identidad visual. Es un prompt de trabajo, no una excepción a los permisos de herramientas.

1. Si falta el nombre o la descripción mínima de la pantalla, pide solo lo indispensable. Lee `AGENTS.md`, `docs/MEMORY.md` y la documentación relacionada. Consulta referencias accesibles aportadas por el propietario; comprueba las rutas en vez de suponer que existen o que `@ruta` en el comando adjunta archivos automáticamente.
2. Identifica las decisiones visuales realmente aprobadas. Si el propietario aporta un diseño visual aprobado y una descripción suficiente, **no solicites otra aprobación**: prepara y delega la especificación en esta misma ejecución. Si faltan decisiones esenciales de composición, identidad, recursos o contenido, pregunta antes de fijarlas; no marques propuestas como aprobadas ni inventes hechos históricos.
3. Deriva un nombre breve y seguro del nombre de la pantalla (`docs/diseno/<slug-ascii-en-minusculas>.md`), comprueba si el archivo existe y revísalo antes de actualizarlo. Si hay una colisión no relacionada o una sobrescritura destructiva, consulta. No exijas al propietario escoger un nombre rutinario.
4. Comunica brevemente el alcance y delega en `desarrollador-legado` la creación o actualización **directa** del Markdown. Pide: objetivo y alcance; usuario y necesidades; jerarquía, estructura, interacciones; responsive y accesibilidad; estados aplicables; referencias y recursos verificados distinguidos de los pendientes; decisiones aprobadas con motivos; hechos históricos pendientes de verificación; procedencia de recreaciones IA; criterios comprobables para una futura `/feature`. No generes imágenes ni implementes la interfaz.
5. Pide al desarrollador actualizar directamente `docs/MEMORY.md` con la decisión, el estado del diseño, justificación, fecha, registro de IA y pendientes. Revisa ambos documentos y distingue lo aprobado de lo aún no decidido.
6. Entrega un resumen didáctico del documento creado, ruta real y verificaciones de existencia y contenido. No pidas al propietario que copie o guarde archivos ni afirmes que la interfaz ya está implementada.
