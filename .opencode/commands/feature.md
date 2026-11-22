---
description: Propone un plan y, tras aprobación explícita, implementa, verifica y documenta
agent: legado
subagent: false
---

Solicitud de funcionalidad: $ARGUMENTS

Esta invocación solicita una propuesta; **no aprueba su plan ni autoriza aún escrituras**. Es un prompt de trabajo, no una excepción a los permisos de herramientas. La aprobación de la migración actual tampoco autoriza implementar el prólogo o modificar la portada.

1. Si falta la descripción de la funcionalidad, pídela antes de continuar. Lee `AGENTS.md`, `docs/MEMORY.md`, la especificación visual pertinente y el código relacionado. Comprueba el estado real y los hechos históricos que requieran verificación.
2. Presenta un **plan detallado** con objetivo, alcance, tareas ordenadas, archivos previstos, pruebas, riesgos, decisiones técnicas y visuales y pendientes históricos. Nombra explícitamente cualquier eliminación importante y su impacto. **Detente y espera la aprobación explícita del propietario del plan antes de crear, modificar, mover o borrar archivos**; la solicitud inicial no la sustituye.
3. Tras esa aprobación, implementa tú mismo solo dentro del plan con HTML/CSS/JavaScript vanilla y Vite, código legible y comentarios didácticos útiles. No delegues. Si falta una decisión visual esencial, un recurso aprobado o una definición necesaria, o aparece una acción sensible no aprobada, detente en lo afectado y consulta. No amplíes el alcance.
4. Ejecuta las pruebas aplicables permitidas, incluida `npm run build` si cambia el prototipo; revisa responsive, semántica, teclado/foco, contraste y alternativas textuales cuando proceda. Actualiza directamente `docs/MEMORY.md` con decisiones y motivos, estado, pendientes, fecha y registro de IA.
5. Revisa los cambios y resultados. Informa qué se comprobó realmente y qué quedó pendiente por permisos o falta de comprobación visual; no eludas un permiso denegado ni afirmes pruebas no realizadas.
6. Explica didácticamente en español los siete apartados de `AGENTS.md`: «Qué hemos construido», «Qué archivos hemos modificado», «Cómo funciona», «Qué conceptos de programación hemos utilizado», «Por qué se ha implementado así», «Cómo comprobar que funciona» y «Qué debería aprender el propietario».
