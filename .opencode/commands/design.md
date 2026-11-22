---
description: Propone una especificación UX/UI y la documenta tras aprobación explícita
agent: legado
subagent: false
---

Solicitud de diseño de pantalla: $ARGUMENTS

Este comando solicita una propuesta de **especificación Markdown**, no aprueba el plan ni autoriza todavía escrituras. Nunca autoriza implementar HTML/CSS/JS ni inventar una identidad visual. Es un prompt de trabajo, no una excepción a los permisos de herramientas.

1. Si falta el nombre o la descripción mínima de la pantalla, pide solo lo indispensable. Lee `AGENTS.md`, `docs/MEMORY.md` y la documentación relacionada. Consulta referencias accesibles aportadas por el propietario; comprueba las rutas en vez de suponer que existen o que `@ruta` en el comando adjunta archivos automáticamente.
2. Identifica decisiones visuales realmente aprobadas y lo pendiente. Propón un **plan detallado** de documentación: objetivo, alcance, estructura del documento, ruta prevista, referencias, riesgos, verificaciones y posibles decisiones aún abiertas. **Detente y espera la aprobación explícita del propietario del plan antes de escribir**, incluso si el diseño aportado ya está aprobado: la solicitud inicial no equivale a aprobar la propuesta. Si faltan decisiones esenciales, pregunta antes de fijarlas; no inventes hechos históricos.
3. Tras la aprobación, deriva un nombre breve y seguro (`docs/diseno/<slug-ascii-en-minusculas>.md`), comprueba si existe y revísalo antes de actualizarlo. Si hay colisión no relacionada o sobrescritura destructiva no incluida en el plan aprobado, consulta. No exijas escoger un nombre rutinario.
4. Crea o actualiza tú mismo el Markdown con objetivo y alcance; usuario y necesidades; jerarquía, estructura e interacciones; responsive y accesibilidad; estados; referencias verificadas y pendientes; decisiones aprobadas y motivos; hechos históricos por verificar; procedencia de recreaciones IA; y criterios para una futura `/feature`. Conserva contenido ajeno al cambio. **No generes imágenes ni implementes interfaz.** No delegues.
5. Actualiza directamente `docs/MEMORY.md` con la decisión, estado del diseño, justificación, fecha, registro de IA y pendientes. Revisa ambos documentos y distingue lo aprobado de lo aún no decidido.
6. Entrega un resumen didáctico del documento creado, ruta real y verificaciones de existencia y contenido según los siete apartados de `AGENTS.md`. No pidas al propietario que copie o guarde archivos ni afirmes que la interfaz ya está implementada.
