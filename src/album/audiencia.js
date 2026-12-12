import { imagenesCartas } from '../coleccion/recursos.js'
import { sesionesAudiencia } from '../ia/sesiones.js'
import { audienciaDisponible } from '../ia/cliente.js'

const identificaciones = {
  'isabel-i': 'Isabel I de Castilla · Reina de Castilla',
  boabdil: 'Boabdil · Muhammad XII',
  'gran-capitan': 'Gonzalo Fernández de Córdoba · El Gran Capitán',
  quevedo: 'Francisco de Quevedo · El ingenio del Siglo de Oro',
}

export function plantillaAudiencia(carta, disponible = audienciaDisponible(carta.id)) {
  // Colón aún no tiene personaje en el servicio: el control queda preparado,
  // pero nunca abre un diálogo ni crea una sesión de conversación.
  if (carta.id === 'colon') return `
    <div class="audiencia-acceso audiencia-acceso-colon">
      <button class="audiencia-pendiente" type="button" disabled>Solicitar audiencia</button>
      <span>Próximamente</span>
    </div>`
  if (!disponible) return `
    <div class="audiencia-acceso">
      <p class="audiencia-proximamente">La audiencia histórica estará disponible próximamente</p>
    </div>`
  const nombre = { 'isabel-i': 'Isabel', boabdil: 'Boabdil', 'gran-capitan': 'el Gran Capitán', quevedo: 'Quevedo' }[carta.id]
  return `
    <div class="audiencia-acceso">
      <button class="audiencia-abrir" type="button">Conversar con ${nombre}</button>
    </div>
    <dialog class="audiencia-dialogo" aria-labelledby="audiencia-titulo">
      <div class="audiencia-marco">
        <header class="audiencia-cabecera">
          <div>
            <p class="audiencia-sobretitulo">LEGADO · AUDIENCIA HISTÓRICA</p>
            <h2 id="audiencia-titulo">Conversación con ${carta.nombre}</h2>
          </div>
          <button class="audiencia-finalizar" type="button">Finalizar audiencia</button>
        </header>
        <p class="audiencia-transparencia">Personaje simulado mediante IA</p>
        <div class="audiencia-cuerpo">
          <aside class="audiencia-personaje" aria-label="${identificaciones[carta.id]}">
            <img src="${imagenesCartas[carta.id].anverso}" alt="Carta de ${carta.nombre}; recreación artística" />
            <p>${identificaciones[carta.id]}</p>
          </aside>
          <section class="audiencia-conversacion" aria-label="Audiencia con ${carta.nombre}">
            <div class="audiencia-historial" role="log" aria-label="Mensajes de la audiencia" aria-live="off"></div>
            <div class="audiencia-pie">
              <p class="audiencia-estado" role="status" aria-live="polite"></p>
              <div class="audiencia-acciones">
                <button class="audiencia-reintentar" type="button" hidden>Reintentar conexión</button>
                <button class="audiencia-nueva" type="button" hidden>Iniciar nueva audiencia</button>
              </div>
              <form class="audiencia-formulario">
                <label for="audiencia-pregunta">Tu pregunta</label>
                <div class="audiencia-envio">
                  <textarea id="audiencia-pregunta" name="pregunta" rows="2" maxlength="2000" required></textarea>
                  <button type="submit">Enviar</button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </dialog>`
}

function describirError(error, enviando = false) {
  if (error?.estado === 404) return 'La conversación ha caducado o ya no existe. Puedes comenzar otra audiencia.'
  if (error?.estado === 409) return 'La conversación está ocupada. Espera un momento y vuelve a intentarlo.'
  if (error?.estado === 429) return 'Se ha alcanzado un límite de uso. Espera antes de intentarlo de nuevo.'
  if ([502, 503].includes(error?.estado)) return 'El servicio de IA no está disponible. Inténtalo más tarde.'
  if (error?.estado === 422) return 'La solicitud no es válida. Revisa la longitud de la pregunta.'
  if (error?.estado === 400) return 'La pregunta no se pudo aceptar. Revísala antes de intentarlo de nuevo.'
  if (error?.estado === 500) return 'El servicio ha encontrado un error. Inténtalo más tarde.'
  if (error?.tipo === 'personaje') return 'No se pudo identificar al personaje de forma inequívoca en el catálogo. Inténtalo más tarde.'
  if (error?.tipo === 'tiempo') return enviando
    ? 'Tiempo de espera agotado. Tu pregunta podría haberse procesado; no la reenviaremos automáticamente. Puedes finalizar y comenzar otra audiencia.'
    : 'Tiempo de espera agotado. Comprueba la conexión e inténtalo de nuevo.'
  if (error?.tipo === 'red' || error?.tipo === 'formato') return enviando
    ? 'Se perdió la respuesta. No sabemos si tu pregunta se procesó; puedes finalizar y comenzar otra audiencia.'
    : 'No se pudo conectar con LEGADO IA. Comprueba que el servidor esté disponible y el origen permitido.'
  return 'No se ha podido completar la operación. Inténtalo de nuevo.'
}

export function iniciarAudiencia(raiz, carta) {
  const abrir = raiz.querySelector('.audiencia-abrir')
  if (!abrir) return () => {}
  const dialogo = raiz.querySelector('.audiencia-dialogo')
  const historial = dialogo.querySelector('.audiencia-historial')
  const estado = dialogo.querySelector('.audiencia-estado')
  const pregunta = dialogo.querySelector('#audiencia-pregunta')
  const enviar = dialogo.querySelector('[type="submit"]')
  const reintentar = dialogo.querySelector('.audiencia-reintentar')
  const nueva = dialogo.querySelector('.audiencia-nueva')
  const finalizar = dialogo.querySelector('.audiencia-finalizar')
  let activo = true
  let cerrando = false
  let cierrePendiente = null
  let anunciados = 0
  let historialPreparado = false
  let sesionAnterior = null

  function pintar() {
    if (!activo || !dialogo.open) return
    const sesion = sesionesAudiencia.obtener(carta.id)
    // Un reinicio puede tener la misma cantidad de mensajes que la sesión
    // anterior: comparar solo la longitud dejaría respuestas antiguas visibles.
    if (sesion !== sesionAnterior) {
      historial.replaceChildren()
      anunciados = 0
      sesionAnterior = sesion
    }
    // Solo se agregan mensajes nuevos al log para no volver a anunciarlos.
    if (sesion.mensajes.length < anunciados) historial.replaceChildren()
    if (sesion.mensajes.length < anunciados) anunciados = 0
    for (const mensaje of sesion.mensajes.slice(anunciados)) {
      const entrada = document.createElement('p')
      entrada.className = `audiencia-mensaje audiencia-mensaje-${mensaje.autor}`
      entrada.textContent = mensaje.texto
      historial.append(entrada)
    }
    anunciados = sesion.mensajes.length
    if (!historialPreparado) {
      // El historial restaurado no se recita de nuevo; solo se anuncian
      // las respuestas añadidas después de montar esta vista.
      historial.setAttribute('aria-live', 'polite')
      historialPreparado = true
    }
    historial.scrollTop = historial.scrollHeight
    if (pregunta.value !== sesion.borrador && document.activeElement !== pregunta) {
      pregunta.value = sesion.borrador
    }
    const proceso = sesion.ocupado
      ? sesion.uuid ? 'Esperando la respuesta…' : 'Preparando la audiencia…'
      : ''
    const mensajeEstado = sesion.error
      ? describirError(sesion.error, Boolean(sesion.uuid && sesion.borrador))
      : proceso || (sesion.finalizada ? 'Audiencia finalizada. Puedes iniciar otra.' : '')
    if (estado.textContent !== mensajeEstado) estado.textContent = mensajeEstado
    const bloqueada = sesion.ocupado || !sesion.uuid || sesion.caducada || sesion.incierta
    pregunta.disabled = bloqueada
    enviar.disabled = bloqueada
    // Salir siempre es posible, también durante una espera o sin conexión.
    reintentar.hidden = Boolean(sesion.uuid || sesion.ocupado || sesion.caducada || sesion.finalizada)
    nueva.hidden = Boolean(sesion.uuid || sesion.ocupado || (!sesion.finalizada && !sesion.caducada))
  }

  function ajustarVista() {
    if (!window.visualViewport) return
    dialogo.style.setProperty('--audiencia-alto-visible', `${window.visualViewport.height}px`)
    dialogo.style.setProperty('--audiencia-desplazamiento', `${window.visualViewport.offsetTop}px`)
    dialogo.classList.toggle('teclado-visible', window.visualViewport.height < window.innerHeight * 0.8)
  }
  window.visualViewport?.addEventListener('resize', ajustarVista)
  window.visualViewport?.addEventListener('scroll', ajustarVista)

  function salir() {
    if (cerrando || !dialogo.open) return
    cerrando = true
    dialogo.close()
    // El servicio no ofrece cancelación segura de una petición ya enviada:
    // esperamos el turno activo y enviamos un único cierre al terminar.
    const sesion = sesionesAudiencia.obtener(carta.id)
    cierrePendiente = (async () => {
      if (sesion.ocupado) await sesion.pendiente
      await sesionesAudiencia.finalizar(carta.id)
    })().catch(() => {
      // Si falla la red, la sesión conserva su error para poder reintentar
      // al abrir de nuevo; nunca dejamos un rechazo sin atender.
    }).finally(() => {
      cerrando = false
      cierrePendiente = null
    })
  }

  dialogo.addEventListener('close', () => {
    if (activo && abrir.isConnected) abrir.focus({ preventScroll: true })
  })
  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault()
    salir()
  })
  finalizar.addEventListener('click', salir)
  abrir.addEventListener('click', async () => {
    if (cerrando || cierrePendiente || dialogo.open) return
    ajustarVista()
    dialogo.showModal()
    const pendiente = sesionesAudiencia.iniciar(carta.id)
    pintar()
    finalizar.focus()
    await pendiente
    pintar()
  })
  reintentar.addEventListener('click', async () => {
    const pendiente = sesionesAudiencia.iniciar(carta.id)
    pintar()
    await pendiente
    pintar()
  })
  dialogo.querySelector('.audiencia-formulario').addEventListener('submit', async (evento) => {
    evento.preventDefault()
    const texto = pregunta.value
    const sesion = sesionesAudiencia.obtener(carta.id)
    if (!texto.trim() || sesion.ocupado || !sesion.uuid) return
    sesion.borrador = texto
    pintar()
    const pendiente = sesionesAudiencia.enviar(carta.id, texto)
    pintar()
    await pendiente
    pregunta.value = sesionesAudiencia.obtener(carta.id).borrador
    pintar()
    if (dialogo.open && !pregunta.disabled) pregunta.focus({ preventScroll: true })
  })
  nueva.addEventListener('click', async () => {
    const cierre = sesionesAudiencia.finalizar(carta.id)
    pintar()
    await cierre
    pintar()
    if (!sesionesAudiencia.obtener(carta.id).error) {
      const inicio = sesionesAudiencia.iniciar(carta.id)
      pintar()
      await inicio
      pintar()
    }
  })

  // Desmontar el diálogo no finaliza la conversación: el estado vive en el módulo.
  return () => {
    activo = false
    window.visualViewport?.removeEventListener('resize', ajustarVista)
    window.visualViewport?.removeEventListener('scroll', ajustarVista)
    if (dialogo.open) dialogo.close()
  }
}
