// Asistente virtual: burbuja flotante de chat en el rincón inferior.
// Usa Socket.IO (montado por vite.config.js en el propio servidor de Vite)
// y el servidor traduce cada conversación al modelo de Ollama en streaming.
// Si la conexión se cae, el mensaje esperante se envía solo al reconectar.
import { useEffect, useRef, useState } from 'react' // Importa hooks de React para estado, efecto y referencias.
import { socket } from '../services/socket.js' // Importa el socket compartido del servicio.
import { useCart } from '../hooks/useCart.js' // Importa el hook del carrito de compras.
import { obtenerImagenProducto } from '../utils/productImage.js' // Importa la utilidad que busca imágenes locales.

function ProductoMencionado({ producto }) { // Define el componente de producto recomendado.
  const { agregar } = useCart() // Obtiene la función para agregar al carrito.
  const [agregado, setAgregado] = useState(false) // Controla si ya se mostró el estado agregado.
  const [imagenSubidaFallida, setImagenSubidaFallida] = useState(false) // Registra si falló la imagen remota.
  const [imagenLocalFallida, setImagenLocalFallida] = useState(false) // Registra si falló también la imagen local.
  const imagenLocal = obtenerImagenProducto(producto.nombre) // Calcula la imagen local según el nombre.
  // Define la imagen a mostrar, remota o local.
  const imagen =
    // Usa la URL remota si aún no falló.
    producto.imagen_url && !imagenSubidaFallida
      // Elige la URL del producto como imagen.
      ? producto.imagen_url
      // Si falla, usa la imagen local calculada.
      : imagenLocal
  const precio = Number(producto.precio) || 0 // Convierte el precio a número, con cero por defecto.

  function manejarAgregar() { // Maneja el clic para agregar el producto.
    // Prepara el objeto del producto para el carrito.
    agregar({
      id: producto.id ?? producto.nombre, // Usa el id o el nombre como identificador.
      nombre: producto.nombre, // Guarda el nombre del producto.
      descripcion: producto.descripcion ?? '', // Guarda la descripción, vacía si falta.
      categoria: producto.categoria, // Guarda la categoría del producto.
      precio, // Guarda el precio ya normalizado.
      imagen_url: producto.imagen_url ?? null, // Guarda la imagen remota o nulo.
    }) // Cierra la llamada a agregar.
    setAgregado(true) // Marca el producto como agregado.
    window.setTimeout(() => setAgregado(false), 1200) // Restablece el estado tras 1,2 segundos.
  } // Termina la función de agregar.

  return ( // Devuelve el JSX del producto mencionado.
    <div className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-2">{/* Contenedor del producto. */}
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-100">{/* Contenedor de la miniatura. */}
        {imagen && !imagenLocalFallida && ( // Muestra la imagen si existe y no falló.
          // Etiqueta de imagen del producto.
          <img
            /* Define la fuente de la imagen. */
            src={imagen}
            /* Texto alternativo vacío, imagen decorativa. */
            alt=""
            /* Ajusta la imagen al contenedor. */
            className="h-full w-full object-cover"
            /* Controla errores de carga de imagen. */
            onError={() => {
              // Marca fallida la imagen remota si aplica.
              if (producto.imagen_url && !imagenSubidaFallida)
                setImagenSubidaFallida(true) // Registra que la imagen remota falló.
              else setImagenLocalFallida(true) // Si no, marca fallida la imagen local.
            }} /* Termina el manejador de error. */
          /> // Cierra la etiqueta de imagen.
        )}{/* Cierra la expresión de imagen. */}
      </div>{/* Cierra el contenedor de la miniatura. */}
      <div className="min-w-0 flex-1">{/* Contenedor del texto del producto. */}
        <p className="truncate text-sm font-semibold text-brand-900">{/* Párrafo con el nombre. */}
          {producto.nombre}{/* Muestra el nombre del producto. */}
        </p>{/* Cierra el nombre. */}
        {/* Muestra el precio con dos decimales. */}
        <p className="text-xs text-brand-600">S/ {precio.toFixed(2)}</p>
      </div>{/* Cierra el texto del producto. */}
      {/* Botón para agregar al pedido. */}
      <button
        /* Define el tipo de botón. */
        type="button"
        /* Llama a agregar al hacer clic. */
        onClick={manejarAgregar}
        /* Etiqueta accesible con el nombre. */
        aria-label={`Agregar ${producto.nombre} al pedido`}
        /* Clases del botón según el estado. */
        className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition ${
          agregado // Comprueba si el producto ya está en el pedido.
            ? 'bg-leaf-600 text-white' // Estilo verde cuando está agregado
            : 'bg-brand-600 text-brand-50 hover:bg-brand-700' // Estilo para agregarlo
        }`} /* Termina las clases dinámicas. */
      >{/* Cierra la apertura del botón. */}
        {agregado ? '¡Agregado!' : 'Agregar al pedido'}{/* Muestra el texto según el estado. */}
      </button>{/* Cierra el botón. */}
    {/* Cierra la tarjeta del producto. */}
    </div>
  ) // Cierra el retorno del componente.
} // Termina ProductoMencionado.

// Mensaje inicial del asistente.
const SALUDO = {
  role: 'assistant', // Identifica el mensaje como del asistente.
  esSaludo: true, // Marca este mensaje como saludo.
  // Texto del mensaje de bienvenida.
  content:
    '¡Hola! 🌶️ Soy el asistente virtual. Te ayudo con la carta y sus precios. ¿Qué te antoja?', // Contenido del saludo inicial.
} // Cierra el objeto del saludo.

export default function Asistente() { // Define el componente principal del chat.
  const [abierto, setAbierto] = useState(false) // Controla si el panel está abierto.
  const [mensajes, setMensajes] = useState([SALUDO]) // Guarda la conversación con el saludo inicial.
  const [texto, setTexto] = useState('') // Guarda el texto escrito por el usuario.
  const [escribiendo, setEscribiendo] = useState(false) // Indica si el asistente está respondiendo.
  const [conectado, setConectado] = useState(false) // Indica si el socket está conectado.
  const [error, setError] = useState('') // Guarda el error a mostrar, si hay.

  const listaRef = useRef(null) // Referencia a la lista de mensajes.
  // Pregunta escrita sin conexión: se transmite al reconectar.
  const pendienteRef = useRef(null) // Guarda la pregunta esperando conexión.

  useEffect(() => { // Registra los eventos del socket al montar.
    // Maneja el evento de conexión del socket.
    const alConectar = () => {
      setConectado(true) // Marca el socket como conectado.
      setError('') // Limpia errores previos.
      // Si hay pregunta pendiente, la envía.
      if (pendienteRef.current) {
        socket.emit('chat', { mensajes: pendienteRef.current }) // Envía la pregunta en cola al servidor.
        pendienteRef.current = null // Borra la pregunta ya enviada.
      } // Cierra el bloque de reenvío.
    } // Cierra la función alConectar.
    const alDesconectar = () => setConectado(false) // Marca el socket como desconectado.
    // Marca el inicio de la respuesta.
    const alIniciar = () => {
      setEscribiendo(true) // Activa el indicador de escritura.
      setError('') // Limpia errores al empezar.
    } // Cierra la función alIniciar.
    // Acumula cada fragmento recibido del modelo.
    const alDelta = (trozo) =>
      // Actualiza el último mensaje con el fragmento.
      setMensajes((prev) => {
        const copia = [...prev] // Copia la lista de mensajes.
        const ultimo = copia[copia.length - 1] // Obtiene el último mensaje de la copia.
        // Comprueba si hay respuesta en curso.
        if (ultimo?.role === 'assistant' && ultimo.enFlujo) {
          // Reemplaza el último mensaje ampliado.
          copia[copia.length - 1] = {
            ...ultimo, // Conserva las propiedades anteriores.
            content: ultimo.content + trozo, // Añade el nuevo fragmento al contenido.
          } // Cierra el mensaje actualizado.
        } else { // Si no, crea un mensaje nuevo.
          copia.push({ role: 'assistant', content: trozo, enFlujo: true }) // Añade el primer fragmento como respuesta.
        } // Cierra la condición del fragmento.
        return copia // Devuelve la lista actualizada.
      }) // Cierra la actualización de mensajes.
    // Asocia productos recomendados a la respuesta.
    const alProductos = (productos) =>
      // Actualiza el mensaje con los productos.
      setMensajes((prev) => {
        const copia = [...prev] // Copia la conversación actual.
        const ultimo = copia[copia.length - 1] // Toma el último mensaje.
        // Solo si la respuesta sigue en curso.
        if (ultimo?.role === 'assistant' && ultimo.enFlujo) {
          copia[copia.length - 1] = { ...ultimo, productos } // Guarda los productos en ese mensaje.
        } // Cierra la condición de productos.
        return copia // Devuelve la conversación actualizada.
      }) // Cierra la actualización de estado.
    // Finaliza la respuesta del asistente.
    const alFin = () => {
      setEscribiendo(false) // Quita el indicador de escritura.
      // Marca el mensaje como terminado.
      setMensajes((prev) => {
        const copia = [...prev] // Copia los mensajes actuales.
        const ultimo = copia[copia.length - 1] // Obtiene el último mensaje.
        if (ultimo?.enFlujo) // Comprueba si aún está en flujo.
          copia[copia.length - 1] = { ...ultimo, enFlujo: false } // Desactiva el estado de flujo.
        return copia // Devuelve la lista final.
      }) // Cierra la actualización de mensajes.
    } // Cierra la función alFin.
    // Muestra el error recibido del servidor.
    const alError = ({ mensaje }) => {
      setEscribiendo(false) // Detiene el indicador de escritura.
      setError(mensaje ?? 'Ocurrió un error inesperado.') // Guarda el mensaje de error o uno genérico.
    } // Cierra la función alError.

    socket.on('connect', alConectar) // Suscribe al evento de conexión.
    socket.on('disconnect', alDesconectar) // Suscribe al evento de desconexión.
    socket.on('chat:start', alIniciar) // Suscribe al inicio de respuesta.
    socket.on('chat:delta', alDelta) // Suscribe a los fragmentos del modelo.
    socket.on('chat:productos', alProductos) // Suscribe a los productos recomendados.
    socket.on('chat:end', alFin) // Suscribe al fin de la respuesta.
    socket.on('chat:error', alError) // Suscribe a los errores del chat.
    socket.connect() // Inicia la conexión del socket.
    // Si el socket ya estaba conectado (p. ej. remontaje en StrictMode),
    // el evento "connect" no vuelve a ocurrir: sincronizamos el estado.
    if (socket.connected) alConectar() // Sincroniza estado si ya estaba conectado.

    // Devuelve la limpieza de listeners.
    return () => {
      socket.off('connect', alConectar) // Quita el listener de conexión.
      socket.off('disconnect', alDesconectar) // Quita el listener de desconexión.
      socket.off('chat:start', alIniciar) // Quita el listener de inicio.
      socket.off('chat:delta', alDelta) // Quita el listener de fragmentos.
      socket.off('chat:productos', alProductos) // Quita el listener de productos.
      socket.off('chat:end', alFin) // Quita el listener de fin.
      socket.off('chat:error', alError) // Quita el listener de errores.
    } // Cierra la función de limpieza.
  }, []) // Ejecuta el efecto solo al montar.

  // Mantiene la conversación visible al final.
  useEffect(() => { // Ajusta el scroll al cambiar mensajes.
    const lista = listaRef.current // Obtiene el elemento de la lista.
    if (lista) lista.scrollTop = lista.scrollHeight // Desplaza al final de la conversación.
  }, [mensajes, escribiendo, abierto]) // Se ejecuta al cambiar mensajes o panel.

  // Prepara el historial y lo envía; si no hay conexión, queda en cola
  // y sale automáticamente en cuanto vuelva el socket.
  function transmitir(mensajesPrevios, pregunta) { // Prepara y envía la pregunta al servidor.
    const historial = [...mensajesPrevios, { role: 'user', content: pregunta }] // Añade la pregunta al historial.
      .filter((m) => m.content && !m.enFlujo && !m.esSaludo) // Descarta mensajes vacíos o en curso.
      .slice(-10) // Conserva solo los últimos diez mensajes.
      .map(({ role, content }) => ({ role, content })) // Deja solo rol y contenido.

    // Si hay conexión, envía de inmediato.
    if (socket.connected) {
      socket.emit('chat', { mensajes: historial }) // Emite el historial al servidor.
      pendienteRef.current = null // Limpia la cola de espera.
    } else { // Si no, guarda la pregunta pendiente.
      pendienteRef.current = historial // Guarda el historial para reconectar.
    } // Cierra la condición de envío.
  } // Termina la función transmitir.

  function enviar(event) { // Envía la pregunta desde el formulario.
    event.preventDefault() // Evita recargar la página al enviar.
    const pregunta = texto.trim() // Quita espacios del texto escrito.
    if (!pregunta || escribiendo) return // Ignora envíos vacíos o duplicados.
    setMensajes((prev) => [...prev, { role: 'user', content: pregunta }]) // Muestra la pregunta en la conversación.
    setTexto('') // Vacía el campo de entrada.
    setError('') // Limpia errores anteriores.
    transmitir(mensajes, pregunta) // Envía la pregunta al asistente.
  } // Termina la función enviar.

  function detener() { // Detiene la respuesta en curso.
    socket.emit('chat:stop') // Pide al servidor que se detenga.
    setEscribiendo(false) // Quita el indicador de escritura.
  } // Termina la función detener.

  return ( // Devuelve la interfaz del asistente.
    <>{/* Inicia el fragmento principal. */}
      {/* Burbuja flotante de apertura */}
      <button
        /* Define el tipo de botón. */
        type="button"
        /* Alterna la apertura del panel. */
        onClick={() => setAbierto((valor) => !valor)}
        /* Clases de la burbuja flotante. */
        className={`fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-brand-700 text-2xl shadow-xl transition hover:scale-105 hover:bg-brand-800 ${
          abierto ? 'opacity-0' : 'opacity-100' // Oculta la burbuja si el panel está abierto
        }`} /* Cierra las clases dinámicas. */
        /* Etiqueta accesible del botón. */
        aria-label={abierto ? 'Cerrar asistente' : 'Abrir asistente virtual'}
        /* Indica si el panel está abierto. */
        aria-expanded={abierto}
      >{/* Cierra la apertura del botón. */}
        {/* Icono de la burbuja. */}
        🌶️
      </button>{/* Cierra el botón flotante. */}

      {/* Panel del chat */}
      <div
        /* Clases del panel deslizante. */
        className={`fixed bottom-5 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-brand-200 bg-brand-50 shadow-2xl transition-all duration-200 ${
          abierto // Comprueba si el panel está visible.
            ? 'pointer-events-auto translate-y-0 opacity-100' // Panel visible en su posición.
            : 'pointer-events-none translate-y-4 opacity-0' // Panel oculto y desplazado.
        }`} /* Cierra las clases del panel. */
        /* Define el rol de diálogo. */
        role="dialog"
        /* Etiqueta accesible del panel. */
        aria-label="Asistente virtual"
        /* Oculta el panel cuando está cerrado. */
        aria-hidden={!abierto}
      >{/* Cierra la apertura del panel. */}
        <div className="flex items-center justify-between gap-3 bg-brand-700 px-5 py-4 text-brand-50">{/* Cabecera del panel de chat. */}
          <div className="flex items-center gap-3">{/* Agrupa título y estado. */}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 text-lg">{/* Icono del asistente. */}
              {/* Emoji del asistente. */}
              🌶️
            </span>{/* Cierra el icono. */}
            <div className="leading-tight">{/* Contenedor del título y estado. */}
              {/* Muestra el título del chat. */}
              <p className="font-display text-base font-bold">Asistente</p>
              <p className="flex items-center gap-1.5 text-xs text-brand-200">{/* Muestra el estado de conexión. */}
                {/* Indicador de conexión. */}
                <span
                  /* Clases del indicador. */
                  className={`h-2 w-2 rounded-full ${
                    conectado // Comprueba el estado de la conexión.
                      ? 'bg-leaf-500' // Indicador verde cuando está conectado.
                      : 'animate-pulse bg-brand-300' // Indicador parpadeante sin conexión.
                  }`} /* Cierra las clases del indicador. */
                />{/* Cierra el indicador. */}
                {!conectado && 'Reconectando…'}{/* Avisa si no hay conexión. */}
              </p>{/* Cierra el estado. */}
            </div>{/* Cierra título y estado. */}
          </div>{/* Cierra el grupo de encabezado. */}
          {/* Botón para cerrar el chat. */}
          <button
            /* Define el tipo de botón. */
            type="button"
            /* Cierra el panel al hacer clic. */
            onClick={() => setAbierto(false)}
            /* Clases del botón de cierre. */
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 transition hover:bg-brand-500"
            /* Etiqueta accesible de cierre. */
            aria-label="Cerrar chat"
          >{/* Cierra la apertura del botón. */}
            {/* Icono de cierre. */}
            ✕
          </button>{/* Cierra el botón de cierre. */}
        </div>{/* Cierra la cabecera. */}

        {/* Conversación */}
        <div
          /* Enlaza la lista con su referencia. */
          ref={listaRef}
          /* Clases de la lista desplazable. */
          className="flex h-80 flex-col gap-3 overflow-y-auto px-4 py-4"
        >{/* Cierra la apertura de la lista. */}
          {mensajes.map((mensaje, indice) => ( // Recorre cada mensaje de la conversación.
            // Contenedor de cada mensaje.
            <div
              /* Clave única por posición. */
              key={indice}
              /* Clases según el autor. */
              className={`flex w-full ${
                mensaje.role === 'user' ? 'justify-end' : 'justify-start' // Alinea a la derecha los mensajes del usuario.
              }`} /* Cierra las clases del mensaje. */
            >{/* Cierra la apertura del mensaje. */}
              {/* Burbuja del mensaje. */}
              <div
                /* Clases de la burbuja de texto. */
                className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  mensaje.role === 'user' // Comprueba si el mensaje es del usuario.
                    ? 'rounded-br-md bg-brand-600 text-brand-50' // Burbuja del usuario.
                    : 'rounded-bl-md border border-brand-200 bg-white text-brand-800' // Burbuja del asistente.
                }`} /* Cierra las clases de la burbuja. */
              >{/* Cierra la apertura de la burbuja. */}
                {mensaje.content}{/* Muestra el texto del mensaje. */}
                {mensaje.productos?.length > 0 && ( // Muestra productos si los hay.
                  /* Lista de productos mencionados. */
                  <div className="mt-3 space-y-2 whitespace-normal">
                    {mensaje.productos.map((producto) => ( // Recorre cada producto recomendado.
                      // Renderiza un producto recomendado.
                      <ProductoMencionado
                        /* Clave por id o nombre. */
                        key={producto.id ?? producto.nombre}
                        /* Pasa el producto al componente. */
                        producto={producto}
                      /> // Cierra el componente de producto.
                    ))}{/* Cierra el mapa de productos. */}
                  </div> // Cierra el contenedor de productos.
                )}{/* Cierra el bloque de productos. */}
                {mensaje.enFlujo && ( // Muestra cursor si sigue escribiendo.
                  /* Cursor parpadeante de escritura. */
                  <span className="ml-0.5 inline-block animate-pulse">▍</span>
                )}{/* Cierra el cursor de escritura. */}
              </div>{/* Cierra la burbuja del mensaje. */}
            {/* Cierra el mensaje. */}
            </div>
          ))}{/* Cierra la lista de mensajes. */}

          {escribiendo && !mensajes.some((m) => m.enFlujo) && ( // Muestra aviso si aún no hay fragmentos.
            // Contenedor del aviso de escritura.
            <div className="flex justify-start">
              {/* Texto del aviso. */}
              <p className="rounded-2xl rounded-bl-md border border-brand-200 bg-white px-4 py-2.5 text-sm text-brand-500">
                {/* Aviso de escritura. */}
                El asistente está escribiendo…
              </p>{/* Cierra el aviso. */}
            </div> // Cierra el contenedor del aviso.
          )}{/* Cierra el bloque del aviso. */}

          {error && ( // Muestra el error si existe.
            // Párrafo con el mensaje de error.
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}{/* Muestra el texto del error. */}
            </p> // Cierra el párrafo de error.
          )}{/* Cierra el bloque de error. */}

        </div>{/* Cierra la conversación. */}

        {/* Entrada de texto */}
        <form
          /* Envía la pregunta al enviar. */
          onSubmit={enviar}
          /* Clases del formulario de entrada. */
          className="flex items-center gap-2 border-t border-brand-200 bg-white px-4 py-3"
        >{/* Cierra la apertura del formulario. */}
          <label htmlFor="chat-asistente" className="sr-only">{/* Etiqueta oculta del campo. */}
            {/* Texto de la etiqueta accesible. */}
            Escribe tu mensaje
          </label>{/* Cierra la etiqueta. */}
          {/* Campo de texto del chat. */}
          <input
            /* Identifica el campo de entrada. */
            id="chat-asistente"
            /* Muestra el texto escrito. */
            value={texto}
            /* Actualiza el estado al escribir. */
            onChange={(evento) => setTexto(evento.target.value)}
            /* Texto de ayuda del campo. */
            placeholder="Pregúntame sobre la carta…"
            /* Limita la pregunta a 500 caracteres. */
            maxLength={500}
            /* Clases del campo de texto. */
            className="w-full rounded-full border border-brand-300 bg-brand-50 px-4 py-2.5 text-sm text-brand-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-300"
          />{/* Cierra el campo de entrada. */}
          {escribiendo ? ( // Muestra el botón de detener.
            // Botón para detener la respuesta.
            <button
              /* Define el tipo de botón. */
              type="button"
              /* Detiene la respuesta al hacer clic. */
              onClick={detener}
              /* Clases del botón de detener. */
              className="shrink-0 rounded-full bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >{/* Cierra la apertura del botón. */}
              {/* Texto del botón de detener. */}
              Detener
            </button> // Cierra el botón de detener.
          ) : ( // Si no, muestra el botón de enviar.
            // Botón para enviar la pregunta.
            <button
              /* Define el botón como envío. */
              type="submit"
              /* Deshabilita si no hay texto. */
              disabled={!texto.trim()}
              /* Clases del botón de enviar. */
              className="shrink-0 rounded-full bg-brand-600 px-4 py-2.5 text-xs font-semibold text-brand-50 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >{/* Cierra la apertura del botón. */}
              {/* Texto del botón de enviar. */}
              Enviar
            </button> // Cierra el botón de enviar.
          )}{/* Cierra el botón condicional. */}
        </form>{/* Cierra el formulario. */}
      </div>{/* Cierra el panel del chat. */}
    {/* Cierra el fragmento principal. */}
    </>
  ) // Cierra el retorno del asistente.
} // Termina el componente Asistente.
