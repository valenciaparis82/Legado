---
description: Planifica, implementa, verifica y documenta una funcionalidad autorizada de LEGADO
agent: coordinador
subagent: false
---

Solicitud de funcionalidad: $ARGUMENTS

Esta invocación autoriza los cambios ordinarios necesarios **dentro del alcance descrito**, no acciones sensibles ni funcionalidades adicionales. Es un prompt de trabajo, no una excepción a los permisos de herramientas.

1. Si falta la descripción de la funcionalidad, pídela antes de continuar. Lee `AGENTS.md`, `docs/MEMORY.md`, la especificación visual pertinente y el código relacionado. Comprueba el estado real y los hechos históricos que requieran verificación.
2. Define un plan breve con tareas ordenadas, archivos previstos, pruebas, riesgos y decisiones técnicas relevantes. Explícalo antes de cambios importantes y **continúa en la misma ejecución sin solicitar una segunda aprobación rutinaria**.
3. Si falta una decisión visual esencial, un recurso aprobado o una definición necesaria del alcance, pregunta antes de implementar lo afectado. Solicita confirmación para eliminar archivos o datos importantes, instalar dependencias nuevas, alterar configuraciones críticas, cambiar significativamente la arquitectura, realizar Git destructivo o contradecir un diseño aprobado. Si el bloqueo afecta solo a una parte separable, continúa exclusivamente con el resto autorizado.
4. Delega automáticamente la implementación dentro del alcance en `desarrollador-legado`. En el encargo exige HTML/CSS/JavaScript vanilla y Vite, código legible, comentarios didácticos en español cuando aporten valor, sin dependencias innecesarias ni estética inventada. No cambies permisos ni agentes salvo solicitud expresa.
5. Encarga al desarrollador las pruebas aplicables permitidas, incluida `npm run build` si cambia el prototipo; revisa responsive, semántica, teclado/foco, contraste y alternativas textuales cuando proceda. Pide actualizar directamente `docs/MEMORY.md` con decisiones y justificación, estado, pendientes, fecha y registro de IA.
6. Revisa los cambios y resultados del desarrollador antes de cerrar. Informa qué se comprobó realmente y qué quedó pendiente por permisos o falta de comprobación visual; no afirmes que una prueba se realizó si no fue así.
7. Explica didácticamente en español: «Qué hemos construido», «Qué archivos hemos modificado», «Cómo funciona», «Qué conceptos de programación hemos utilizado», «Por qué se ha implementado así», «Cómo comprobar que funciona» y «Qué debería aprender el propietario».
