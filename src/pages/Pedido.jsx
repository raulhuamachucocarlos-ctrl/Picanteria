
import { useEffect, useState } from 'react' // Importa hooks de React
import { useLocation, useParams } from 'react-router-dom' // Importa hooks de ruta
import { io } from 'socket.io-client' // Importa cliente de socket

const ESTADOS = { // Define estados del pedido
  pendiente: { // Estado inicial pendiente
    titulo: 'Pedido recibido', // Título del estado
    descripcion: 'Estamos esperando la confirmación del pago o del establecimiento.', // Explica espera
    emoji: '📥', // Icono del estado
  }, // Cierra estado pendiente
  pagado: { // Estado de pago verificado
    titulo: 'Pago verificado', // Título del estado
    descripcion: 'El pago ha sido verificado.', // Confirma el pago
    emoji: '💳', // Icono del estado
  }, // Cierra estado pagado
  en_cocina: { // Estado de preparación
    titulo: 'En preparación', // Título del estado
    descripcion: 'Tu pedido está siendo preparado.', // Indica preparación
    emoji: '👨‍🍳', // Icono de cocina
  }, // Cierra estado en cocina
  cocina: { // Alias del estado de cocina
    titulo: 'En preparación', // Título alternativo
    descripcion: 'Tu pedido está siendo preparado.', // Indica preparación
    emoji: '👨‍🍳', // Icono de cocina
  }, // Cierra alias de cocina
  listo: { // Estado listo para entregar
    titulo: 'Listo para entregar', // Título del estado
    descripcion: 'Tu pedido está listo.', // Indica pedido listo
    emoji: '🛍️', // Icono de entrega
  }, // Cierra estado listo
  entregado: { // Estado de pedido entregado
    titulo: 'Pedido entregado', // Título del estado
    descripcion: 'Tu pedido ha sido entregado. ¡Gracias por visitarnos!', // Agradece al cliente
    emoji: '✅', // Icono de éxito
  }, // Cierra estado entregado
  cancelado: { // Estado de pedido cancelado
    titulo: 'Pedido cancelado', // Título del estado
    descripcion: 'Este pedido fue cancelado.', // Explica cancelación
    emoji: '❌', // Icono de cancelación
  }, // Cierra estado cancelado
} // Cierra catálogo de estados

const ORDEN_ESTADOS = ['pendiente', 'pagado', 'en_cocina', 'listo', 'entregado'] // Orden de avance
const solicitudesPedidoPendientes = new Map() // Evita consultas duplicadas

function formatoPrecio(valor) { // Formatea precio en soles
  return `S/ ${Number(valor || 0).toFixed(2)}` // Devuelve precio con dos decimales
} // Cierra formatoPrecio

function EstrellasCalificacion({ valor, onChange, soloLectura = false }) { // Muestra estrellas
  return ( // Devuelve la interfaz de estrellas
    /* Contenedor principal de estrellas */
    <div
      /* Aplica diseño flexible */
      className="flex gap-1"
      /* Define grupo accesible */
      role="group"
      /* Etiqueta accesible del grupo */
      aria-label="Calificación de 1 a 5 estrellas"
    /* Cierra apertura del contenedor */
    >
      {[1, 2, 3, 4, 5].map((estrella) => { // Recorre las cinco estrellas
        /* Define clases según la calificación */
        const clase = `text-3xl leading-none ${
          estrella <= valor ? 'text-amber-400' : 'text-gray-300' // Resalta las estrellas hasta la calificación.
        }`

        /* Muestra estrellas de solo lectura */
        return soloLectura ? (
          <span key={estrella} className={clase} aria-hidden="true">{/* Estrella decorativa */}
            {/* Símbolo de estrella */}
            ★
            {/* Cierra estrella decorativa */}
          </span>
              ) : ( // Rama con el formulario de calificación
                /* Muestra botón interactivo */
          // Botón para calificar
          <button
            /* Clave por estrella */
            key={estrella}
            /* Botón sin envío de formulario */
            type="button"
            /* Indica estrella seleccionada */
            aria-pressed={valor === estrella}
            /* Etiqueta accesible singular o plural */
            aria-label={`${estrella} estrella${estrella === 1 ? '' : 's'}`}
            /* Registra la calificación elegida */
            onClick={() => onChange(estrella)}
            /* Aplica estilo y animación */
            className={`${clase} transition hover:scale-110`}
          /* Cierra apertura del botón */
          >
            {/* Símbolo de estrella */}
            ★
          </button>// Cierra botón
        ) // Cierra retorno condicional
      })}{/* Cierra mapa de estrellas */}
    {/* Cierra contenedor de estrellas */}
    </div>
  ) // Cierra retorno del componente
} // Cierra función de estrellas

function consultarPedido(trackingCode) { // Consulta un pedido por código
  const solicitudPendiente = solicitudesPedidoPendientes.get(trackingCode) // Reutiliza consulta previa
  if (solicitudPendiente) return solicitudPendiente // Devuelve solicitud en curso

  /* Consulta el pedido al servidor */
  const solicitud = fetch('/api/storefront/orders/lookup', {
    method: 'POST', // Define método HTTP
    /* Define encabezados */
    headers: {
      'Content-Type': 'application/json', // Indica cuerpo JSON
    }, // Cierra encabezados
    body: JSON.stringify({ trackingCode }), // Envía código de seguimiento
  }) // Cierra petición
    .then(async (respuesta) => { // Procesa la respuesta HTTP
      const datos = await respuesta.json().catch(() => ({})) // Lee datos JSON
      if (!respuesta.ok) { // Detecta respuesta fallida
        /* Crea error con mensaje */
        const error = new Error(
          datos.error || datos.message || 'No se pudo encontrar el pedido.', // Prioriza mensaje de error
        ) // Cierra creación del error
        error.status = respuesta.status // Guarda código HTTP
        error.retryAfter = respuesta.headers.get('Retry-After') // Guarda espera sugerida
        throw error // Lanza el error
      } // Cierra validación de respuesta
      return datos // Devuelve datos del pedido
    }) // Cierra procesamiento

  solicitudesPedidoPendientes.set(trackingCode, solicitud) // Registra solicitud activa
  /* Limpia solicitud al terminar */
  solicitud.then(
    () => solicitudesPedidoPendientes.delete(trackingCode), // Limpia si hay éxito
    () => solicitudesPedidoPendientes.delete(trackingCode), // Limpia si hay error
  ) // Cierra control de limpieza

  return solicitud // Devuelve promesa del pedido
} // Cierra consulta de pedido

function crearSocketSeguimiento(trackingCode) { // Crea socket de seguimiento
  /* Define URL de conexión */
  const url =
    /* Prefiere URL configurada */
    import.meta.env.VITE_STOREFRONT_SOCKET_URL ||
    `${window.location.protocol}//${window.location.hostname}:4000` // Usa servidor local por defecto

  /* Crea cliente de seguimiento */
  return io(url, {
    auth: { trackingCode }, // Envía código de autenticación
    reconnection: true, // Permite reconexión automática
    reconnectionDelay: 1000, // Espera un segundo entre intentos
    reconnectionDelayMax: 5000, // Limita espera a cinco segundos
    timeout: 5000, // Define tiempo de espera
  }) // Cierra cliente
} // Cierra creación del socket

function obtenerMetodoPagoLocal(trackingCode) { // Lee método de pago guardado
  try { // Accede al almacenamiento local
    const guardado = localStorage.getItem('chela-ultimo-pedido') // Obtiene último pedido
    if (!guardado) return '' // Devuelve vacío si no hay datos

    const ultimoPedido = JSON.parse(guardado) // Convierte datos guardados
    /* Compara código guardado */
    return ultimoPedido.trackingCode === trackingCode
      /* Devuelve método registrado */
      ? ultimoPedido.metodoPago || ''
      /* Devuelve vacío si difiere */
      : ''
  } catch (error) { // Captura errores de lectura
    console.warn('No se pudo leer el método de pago del último pedido:', error) // Avisa del fallo
    return '' // Devuelve vacío ante error
  } // Cierra lectura segura
} // Cierra lectura del método local

export default function Pedido() { // Componente de seguimiento
  const { id } = useParams() // Obtiene código de la ruta
  const location = useLocation() // Obtiene ubicación y estado

  const [pedido, setPedido] = useState(null) // Guarda datos del pedido
  const [cargando, setCargando] = useState(true) // Controla estado de carga
  const [error, setError] = useState('') // Guarda error de consulta
  const [intento, setIntento] = useState(0) // Cuenta reintentos
  const [estrellas, setEstrellas] = useState(0) // Guarda calificación elegida
  const [comentarioCalificacion, setComentarioCalificacion] = useState('') // Guarda comentario
  const [enviandoCalificacion, setEnviandoCalificacion] = useState(false) // Controla envío
  const [errorCalificacion, setErrorCalificacion] = useState('') // Guarda error de envío

  useEffect(() => { // Sincroniza pedido y socket
    let activo = true // Marca si el efecto sigue activo
    let socketSeguimiento // Guarda el socket de seguimiento

    setPedido(null) // Limpia pedido anterior
    setError('') // Limpia error anterior
    setEstrellas(0) // Reinicia estrellas
    setComentarioCalificacion('') // Limpia comentario
    setErrorCalificacion('') // Limpia error de calificación

    async function cargarPedido() { // Carga pedido de forma asíncrona
      try { // Captura fallos de carga
        const datos = await consultarPedido(id) // Consulta datos del pedido

        if (!activo) return // Evita actualizar si se desmontó

        setPedido(datos) // Guarda pedido consultado
        setError('') // Limpia errores de consulta
        setCargando(false) // Termina estado de carga

        const seguimientoSocket = crearSocketSeguimiento(id) // Crea socket de seguimiento
        socketSeguimiento = seguimientoSocket // Guarda socket para limpiarlo
        seguimientoSocket.on('storefront:order-status', (actualizacion) => { // Escucha cambios de estado
          if (!activo || typeof actualizacion?.estado !== 'string') return // Ignora datos inválidos

        /* Actualiza el pedido con el nuevo estado */
        setPedido((pedidoActual) =>
          /* Usa el pedido actual como base */
          pedidoActual
            /* Devuelve copia actualizada */
            ? {
                ...pedidoActual, // Conserva datos existentes
                estado: actualizacion.estado, // Aplica estado recibido
                updated_at: actualizacion.updated_at || pedidoActual.updated_at, // Actualiza fecha
              /* Cierra objeto actualizado */
              }
            /* Mantiene pedido si no existe */
            : pedidoActual,
        ) // Cierra actualización de estado
        }) // Cierra escucha de estado
      } catch (err) { // Captura errores al cargar
        if (activo) { // Actualiza solo si sigue activo
          setError(err.message || 'No se pudo conectar con el servidor.') // Muestra error de carga
          setCargando(false) // Termina estado de carga
        } // Cierra validación de activo
      } // Cierra captura de errores
    } // Cierra carga de pedido

    setCargando(true) // Inicia estado de carga
    cargarPedido() // Ejecuta carga de pedido

    return () => { // Limpia efectos al desmontar
      activo = false // Marca efecto como inactivo
      socketSeguimiento?.disconnect() // Cierra socket si existe
    } // Cierra limpieza del efecto
  }, [id, intento]) // Vuelve a cargar si cambian estos valores

  async function enviarCalificacion(event) { // Envía calificación al servidor
    event.preventDefault() // Evita recarga del formulario
    if (estrellas < 1 || estrellas > 5 || enviandoCalificacion) return // Valida estrellas y evita duplicados

    setEnviandoCalificacion(true) // Marca envío en curso
    setErrorCalificacion('') // Limpia error previo
    try { // Captura fallos de envío
      /* Envía la calificación por POST */
      const respuesta = await fetch(
        `/api/storefront/orders/${encodeURIComponent(id)}/review`, // Construye URL de reseña
        /* Prepara opciones de la petición */
        {
          method: 'POST', // Define método HTTP
          headers: { 'Content-Type': 'application/json' }, // Define encabezados
          /* Prepara cuerpo JSON */
          body: JSON.stringify({
            calificacion: estrellas, // Envía estrellas elegidas
            comentario: comentarioCalificacion, // Envía texto opcional
          }), // Cierra cuerpo JSON
        }, // Cierra opciones
      ) // Cierra petición
      const datos = await respuesta.json().catch(() => ({})) // Lee respuesta JSON
      if (!respuesta.ok) { // Detecta respuesta fallida
        throw new Error(datos.message || 'No se pudo guardar tu calificación.') // Lanza error de guardado
      } // Cierra validación de respuesta
      if (!datos.review) { // Verifica reseña devuelta
        throw new Error('El servidor no devolvió la calificación guardada.') // Lanza error de datos
      } // Cierra validación de reseña

      /* Guarda la reseña devuelta */
      setPedido((pedidoActual) =>
        pedidoActual ? { ...pedidoActual, review: datos.review } : pedidoActual, // Actualiza pedido con reseña
      ) // Cierra actualización de pedido
    } catch (error) { // Captura errores de envío
      /* Muestra mensaje de error */
      setErrorCalificacion(
        error.message || 'No se pudo guardar tu calificación.', // Usa mensaje recibido
      ) // Cierra actualización de error
    } finally { // Restablece estado de envío
      setEnviandoCalificacion(false) // Permite enviar de nuevo
    } // Cierra bloque finally
  } // Cierra envío de calificación

  if (cargando && !pedido) { // Muestra carga inicial
    return ( // Devuelve pantalla de carga
      <main className="min-h-screen bg-orange-50 flex items-center justify-center p-6">{/* Contenedor principal de carga */}
        <div className="text-center">{/* Centra contenido */}
          <div className="text-5xl mb-4">🍲</div>{/* Muestra icono de comida */}
          <p className="text-gray-700 font-medium">Consultando tu pedido...</p>{/* Avisa consulta en curso */}
        </div>{/* Cierra contenido centrado */}
        {/* Cierra contenedor principal */}
      </main>
    ) // Cierra retorno de carga
  } // Cierra condición de carga

  if (error && !pedido) { // Muestra error si no hay pedido
    return ( // Devuelve pantalla de error
      <main className="min-h-screen bg-orange-50 flex items-center justify-center p-6">{/* Contenedor principal de error */}
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">{/* Tarjeta de error */}
          <div className="text-5xl mb-4">⚠️</div>{/* Muestra icono de alerta */}
          <h1 className="text-xl font-bold text-gray-800 mb-2">{/* Título del error */}
            {/* Explica fallo de consulta */}
            No pudimos consultar tu pedido
          </h1>{/* Cierra título */}
          <p className="text-gray-600 mb-6">{error}</p>{/* Muestra mensaje de error */}
          {/* Botón de reintento */}
          <button
            /* Incrementa reintento */
            onClick={() => setIntento((valor) => valor + 1)}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3 rounded-xl" /* Aplica estilo al botón */
          /* Cierra apertura del botón */
          >
            {/* Texto del botón */}
            Intentar nuevamente
          </button>{/* Cierra botón */}
        </div>{/* Cierra tarjeta */}
        {/* Cierra contenedor principal */}
      </main>
    ) // Cierra retorno de error
  } // Cierra condición de error

  if (!pedido) return null // No muestra nada sin pedido

  const estado = String(pedido.estado || '').toLowerCase() // Normaliza estado del pedido
  /* Define información por estado */
  const informacionEstado = ESTADOS[estado] || {
    titulo: pedido.estado || 'Estado del pedido', // Usa estado o etiqueta genérica
    descripcion: 'Consulta esta página para ver las actualizaciones.', // Describe actualizaciones
    emoji: '📋', // Muestra icono genérico
  } // Cierra información de estado

  const indiceEstado = ORDEN_ESTADOS.indexOf(estado) // Ubica estado en el orden
  const cancelado = estado === 'cancelado' // Detecta pedido cancelado
  /* Obtiene datos del comprobante */
  const datosComprobante =
    location.state?.datosComprobante || pedido.datos_comprobante || {} // Usa datos disponibles
  /* Obtiene cliente del comprobante */
  const clienteComprobante =
    datosComprobante.cliente || pedido.cliente || {} // Usa cliente disponible
  /* Obtiene tipo de comprobante */
  const tipoComprobante =
    /* Prefiere tipo del estado */
    datosComprobante.tipo ||
    (typeof pedido.comprobante === 'string' ? pedido.comprobante : '') // Usa tipo del pedido
  /* Obtiene método de pago */
  const metodoPagoGuardado =
    /* Revisa estado de navegación */
    location.state?.metodoPago ||
    /* Revisa pago inglés */
    pedido.payment_method ||
    /* Revisa pago español */
    pedido.metodo_pago ||
    /* Revisa otra variante */
    pedido.paymentMethod ||
    /* Revisa Payment trasladado */
    pedido.payment?.method ||
    /* Revisa pago anidado */
    pedido.pago?.metodo ||
    obtenerMetodoPagoLocal(id) // Consulta método guardado
  const metodoPagoNormalizado = String(metodoPagoGuardado).toLowerCase() // Normaliza método de pago
  /* Prepara etiqueta del método */
  const metodoPagoComprobante =
    /* Detecta Yape */
    metodoPagoNormalizado === 'yape'
      /* Etiqueta Yape */
      ? 'Yape'
      /* Detecta tarjeta */
      : metodoPagoNormalizado === 'tarjeta'
        /* Etiqueta tarjeta */
        ? 'Tarjeta'
        /* Usa método registrado */
        : metodoPagoGuardado || 'No registrado'
  /* Prepara validación de comprobante */
  const comprobanteDisponible = ['boleta', 'factura'].includes(
    String(tipoComprobante).toLowerCase(), // Normaliza tipo de comprobante
  ) // Cierra validación

  return ( // Muestra seguimiento del pedido
    <main className="min-h-screen bg-orange-50 py-10 px-4">{/* Contenedor principal */}
      <div className="max-w-2xl mx-auto">{/* Centra contenido */}
        <div className="text-center mb-8">{/* Encabezado */}
          <h1 className="text-3xl font-bold text-gray-800 mt-5">{/* Título */}
            {/* Título de seguimiento */}
            Seguimiento de pedido
          </h1>{/* Cierra título */}

          <p className="text-gray-600 mt-2">{/* Nombre del negocio */}
            {/* Nombre de la marca */}
            Sabor Arequipeño
          </p>{/* Cierra nombre */}
        </div>{/* Cierra encabezado */}

        <section className="bg-white rounded-2xl shadow-lg p-6 mb-5">{/* Datos del pedido */}
          <p className="text-sm text-gray-500">Número de pedido</p>{/* Etiqueta */}
          <h2 className="text-2xl font-bold text-orange-700 mt-1">{/* Número resaltado */}
            {location.state?.codigo || pedido.codigo}{/* Muestra código */}
          </h2>{/* Cierra número */}

          <div className="border-t border-gray-100 my-5" />{/* Separador */}

          <div className="text-center py-4">{/* Estado actual */}
            <div className="text-6xl mb-3">{informacionEstado.emoji}</div>{/* Icono de estado */}
            <h3 className="text-xl font-bold text-gray-800">{/* Título del estado */}
              {informacionEstado.titulo}{/* Muestra título */}
            </h3>{/* Cierra título */}
            <p className="text-gray-600 mt-2">{/* Descripción del estado */}
              {informacionEstado.descripcion}{/* Muestra descripción */}
            </p>{/* Cierra descripción */}
          </div>{/* Cierra estado */}

          {!cancelado && indiceEstado >= 0 && ( // Muestra progreso si aplica
            <div className="mt-5 space-y-3">{/* Lista de estados */}
              {ORDEN_ESTADOS.map((nombreEstado, indice) => { // Recorre estados
                const completado = indice <= indiceEstado // Marca estados completados
                const info = ESTADOS[nombreEstado] // Obtiene datos del estado

                return ( // Devuelve fila de estado
                  <div key={nombreEstado} className="flex items-center gap-3">{/* Fila de estado */}
                    {/* Icono del estado */}
                    <div
                      /* Clases del icono */
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        completado // Comprueba si el estado ya se cumplió.
                          ? 'bg-green-100 text-green-700' // Estilo de estado completado.
                          : 'bg-gray-100 text-gray-400' // Estilo de estado pendiente.
                      }`}
                    /* Cierra etiqueta del icono */
                    >
                      {completado ? '✓' : '○'}{/* Marca de progreso */}
                    </div>{/* Cierra icono */}
                    {/* Nombre del estado */}
                    <span
                      /* Clases del nombre */
                      className={
                        /* Resalta estados completados */
                        completado
                          /* Estilo para completado */
                          ? 'font-semibold text-gray-800'
                          /* Estilo para pendiente */
                          : 'text-gray-400'
                        /* Cierra expresión de clases */
                      }
                    /* Cierra apertura del nombre */
                    >
                      {info.titulo}{/* Muestra nombre */}
                    </span>{/* Cierra nombre */}
                  </div>// Cierra fila
                ) // Cierra retorno de fila
              })}{/* Cierra lista de estados */}
            </div>// Cierra contenedor de estados
          )}{/* Cierra bloque de progreso */}

        </section>{/* Cierra datos del pedido */}

        {estado === 'entregado' && ( // Muestra calificación al entregar
          <section className="mb-5 rounded-2xl bg-white p-6 shadow-lg">{/* Sección de calificación */}
            <h2 className="text-xl font-bold text-gray-800">{/* Título de calificación */}
              {/* Invita a calificar */}
              Califica tu experiencia
            </h2>{/* Cierra título */}

            {pedido.review ? ( // Muestra reseña existente
              <div className="mt-4 rounded-xl bg-green-50 p-4">{/* Reseña guardada */}
                <p className="font-semibold text-green-800">{/* Agradecimiento */}
                  {/* Agradece opinión */}
                  ¡Gracias por compartir tu opinión!
                </p>{/* Cierra agradecimiento */}
                <div className="mt-2">{/* Estrellas guardadas */}
                  {/* Muestra calificación */}
                  <EstrellasCalificacion
                    /* Valor guardado */
                    valor={Number(pedido.review.calificacion)}
                    /* Solo lectura */
                    soloLectura
                  />{/* Cierra estrellas */}
                </div>{/* Cierra estrellas */}
                {pedido.review.comentario && ( // Muestra comentario si existe
                  <p className="mt-2 text-sm text-gray-700">{/* Comentario guardado */}
                    {/* Opinion del cliente */}
                    “{pedido.review.comentario}”
                  </p>// Cierra comentario
                )}{/* Cierra bloque de comentario */}
              </div> // Cierra reseña
              /* Muestra formulario de calificación */
            ) : (
              <form onSubmit={enviarCalificacion} className="mt-3">{/* Formulario de reseña */}
                <div className="mt-2">{/* Selector de estrellas */}
                  {/* Permite elegir estrellas */}
                  <EstrellasCalificacion
                    /* Estrellas seleccionadas */
                    valor={estrellas}
                    /* Actualiza selección */
                    onChange={setEstrellas}
                  />{/* Cierra selector */}
                </div>{/* Cierra selector */}
                {/* Etiqueta del comentario */}
                <label
                  /* Vincula con el campo */
                  htmlFor="comentario-calificacion"
                  /* Aplica estilo a la etiqueta */
                  className="mb-1 mt-4 block text-sm font-semibold text-gray-700"
                  /* Cierra apertura de etiqueta */
                >
                  {/* Texto opcional */}
                  Comentario (opcional)
                </label>{/* Cierra etiqueta */}
                {/* Campo de comentario */}
                <textarea
                  /* Identifica el campo */
                  id="comentario-calificacion"
                  /* Tres filas visibles */
                  rows={3}
                  /* Limita longitud */
                  maxLength={1000}
                  /* Muestra texto actual */
                  value={comentarioCalificacion}
                  /* Actualiza al escribir */
                  onChange={(event) =>
                    /* Guarda texto introducido */
                    setComentarioCalificacion(event.target.value)
                    /* Cierra manejador */
                  }
                  /* Aplica estilo al campo */
                  className="w-full resize-y rounded-xl border border-gray-300 px-4 py-2 text-sm text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                  /* Texto guía del campo */
                  placeholder="Cuéntanos cómo fue tu experiencia"
                  /* Cierra apertura del campo */
                />{/* Cierra campo */}
                {errorCalificacion && ( // Muestra error de envío
                  <p className="mt-2 text-sm text-red-700" role="alert">{/* Mensaje de error */}
                    {errorCalificacion}{/* Muestra error */}
                  </p>// Cierra error
                )}{/* Cierra bloque de error */}
                <div className="mt-4">{/* Acción de envío */}
                  {/* Botón de envío */}
                  <button
                    /* Envía formulario */
                    type="submit"
                    /* Deshabilita si es inválido */
                    disabled={estrellas === 0 || enviandoCalificacion}
                    /* Aplica estilo al botón */
                    className="rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                  /* Cierra apertura del botón */
                  >
                    {enviandoCalificacion ? 'Enviando…' : 'Enviar calificación'}{/* Texto del botón */}
                  </button>{/* Cierra botón */}
                </div>{/* Cierra acción */}
              </form>// Cierra formulario
            )}{/* Cierra calificación */}
          </section>// Cierra sección de calificación
        )}{/* Cierra bloque de entrega */}

        {comprobanteDisponible && ( // Muestra comprobante si aplica
          // Sección del comprobante
          <section
            /* Identifica sección */
            id="comprobante-imprimible"
            /* Aplica estilo */
            className="mb-5 rounded-2xl bg-white p-6 shadow-lg"
            /* Cierra apertura */
          >
            <header className="border-b border-gray-200 pb-4 text-center">{/* Encabezado */}
              <h2 className="text-2xl font-bold text-gray-800">{/* Título del comprobante */}
                {/* Tipo de documento */}
                {String(tipoComprobante).toLowerCase() === 'factura'
                  /* Etiqueta de factura */
                  ? 'Factura de pedido'
                  /* Etiqueta de boleta */
                  : 'Boleta de pedido'}{/* Cierra título dinámico */}
              </h2>{/* Cierra título */}
              <p className="mt-1 text-sm text-gray-500">{/* Nombre del negocio */}
                {/* Marca del negocio */}
                Sabor Arequipeño
              </p>{/* Cierra nombre */}
              <p className="mt-2 text-xs text-gray-500">{/* Aviso legal */}
                {/* Aviso de demostración */}
                Documento de demostración, sin validez tributaria
              </p>{/* Cierra aviso */}
            </header>{/* Cierra encabezado */}

            <dl className="my-4 space-y-2 text-sm text-gray-700">{/* Datos del comprobante */}
              <div className="flex justify-between gap-4">{/* Número de pedido */}
                <dt>Número de pedido</dt>{/* Etiqueta */}
                <dd className="font-semibold">{/* Valor resaltado */}
                  {location.state?.codigo || pedido.codigo || id}{/* Muestra código */}
                </dd>{/* Cierra valor */}
              </div>{/* Cierra fila */}
              {pedido.created_at && ( // Muestra fecha si existe
                <div className="flex justify-between gap-4">{/* Fila de fecha */}
                  <dt>Fecha</dt>{/* Etiqueta */}
                  <dd>{new Date(pedido.created_at).toLocaleString('es-PE')}</dd>{/* Muestra fecha */}
                </div>// Cierra fila
              )}{/* Cierra fecha */}
              {pedido.mesa_numero && ( // Muestra mesa si existe
                <div className="flex justify-between gap-4">{/* Fila de mesa */}
                  <dt>Mesa</dt>{/* Etiqueta */}
                  <dd>{pedido.mesa_numero}</dd>{/* Muestra mesa */}
                </div>// Cierra fila
              )}{/* Cierra mesa */}
              <div>{/* Fila de cliente */}
                <dt className="font-semibold">Cliente</dt>{/* Etiqueta */}
                <dd>{clienteComprobante.nombre || '—'}</dd>{/* Muestra cliente */}
              </div>{/* Cierra cliente */}
              <div>{/* Fila de pago */}
                <dt className="font-semibold">Método de pago</dt>{/* Etiqueta */}
                <dd>{metodoPagoComprobante}</dd>{/* Muestra método */}
              </div>{/* Cierra pago */}
              {String(tipoComprobante).toLowerCase() === 'factura' && ( // Muestra datos fiscales
                <>{/* Inicia datos fiscales */}
                  <div>{/* Fila de RUC */}
                    <dt className="font-semibold">RUC</dt>{/* Etiqueta */}
                    <dd>{/* Valor de RUC */}
                      {/* Documento del cliente */}
                      {clienteComprobante.documento ||
                        /* Usa RUC alternativo */
                        clienteComprobante.ruc ||
                        /* Muestra guion si falta */
                        '—'}
                    </dd>{/* Cierra RUC */}
                  </div>{/* Cierra RUC */}
                  <div>{/* Fila de razón social */}
                    <dt className="font-semibold">Razón social</dt>{/* Etiqueta */}
                    <dd>{/* Valor de razón social */}
                      {/* Razón social del cliente */}
                      {clienteComprobante.razonSocial ||
                        /* Usa clave alternativa */
                        clienteComprobante.razon_social ||
                        /* Muestra guion si falta */
                        '—'}
                    </dd>{/* Cierra razón social */}
                  </div>{/* Cierra razón social */}
                </>// Cierra datos fiscales
              )}{/* Cierra bloque fiscal */}
            </dl>{/* Cierra datos */}

            <div className="border-t border-gray-200 pt-4">{/* Detalle de productos */}
              <h3 className="mb-3 font-semibold text-gray-800">Detalle</h3>{/* Título del detalle */}
              <div className="space-y-3">{/* Lista de productos */}
                {(pedido.items || []).map((item, indice) => ( // Recorre productos
                  // Fila de producto
                  <div
                    /* Clave única del producto */
                    key={`${item.nombre}-${indice}`}
                    /* Aplica estilo de fila */
                    className="flex justify-between gap-4 text-sm"
                    /* Cierra apertura de fila */
                  >
                    <div>{/* Datos del producto */}
                      <p className="font-medium text-gray-800">{/* Descripción */}
                        {/* Cantidad y nombre */}
                        {item.cantidad} × {item.nombre}
                      </p>{/* Cierra descripción */}
                      <p className="text-gray-500">{/* Precio unitario */}
                        {/* Precio por unidad */}
                        {formatoPrecio(item.precio_unitario)} por unidad
                      </p>{/* Cierra precio */}
                    </div>{/* Cierra datos */}
                    <p className="whitespace-nowrap font-semibold text-gray-800">{/* Subtotal */}
                      {formatoPrecio(item.subtotal)}{/* Muestra subtotal */}
                    </p>{/* Cierra subtotal */}
                  </div>// Cierra producto
                ))}{/* Cierra productos */}
              </div>{/* Cierra lista */}
              <div className="mt-4 flex justify-between border-t border-gray-200 pt-4 font-bold">{/* Total */}
                <span>Total</span>{/* Etiqueta */}
                <span>{formatoPrecio(pedido.total)}</span>{/* Muestra total */}
              </div>{/* Cierra total */}
            </div>{/* Cierra detalle */}
          </section>// Cierra comprobante
        )}{/* Cierra bloque de comprobante */}
      </div>{/* Cierra contenedor central */}
    {/* Cierra contenedor principal */}
    </main>
  ) // Cierra retorno principal
} // Cierra componente Pedido
