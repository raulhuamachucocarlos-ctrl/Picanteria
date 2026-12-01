// Núcleo del asistente: monta Socket.IO sobre cualquier servidor HTTP y
// conecta cada conversación con el modelo local de Ollama y valida la salida.
//
// Se usa desde dos sitios:
//   - vite.config.js -> lo arranca con el dev/preview server (siempre activo)
//   - server/index.js -> modo independiente con `npm run server`
//
// Proveedores soportados: "ollama" (local) y "openai" (compatible con Groq,
// OpenRouter, OpenAI, etc.).
//
// Variables de entorno opcionales:
//   LLM_PROVIDER       -> ollama | openai (por defecto "ollama")
//   LLM_BASE_URL       -> URL base del proveedor compatible con OpenAI
//   LLM_API_KEY        -> clave del proveedor compatible con OpenAI
//   LLM_MODEL          -> modelo a usar (si falta, se usa OLLAMA_MODEL)
//   OLLAMA_URL         -> http://localhost:11434
//   OLLAMA_MODEL       -> qwen3:8b
//   STOREFRONT_API_URL -> http://localhost:4000
import { Server } from 'socket.io' // Importa la clase Server de Socket.IO.

// Quita las barras finales de una URL para poder concatenar rutas.
function sinBarrasFinales(url) {
  return String(url ?? '').replace(/\/+$/, '') // Devuelve la URL limpia.
} // Cierra la limpieza de URLs.

// Lee la URL base de Ollama desde el entorno.
const OLLAMA_URL = sinBarrasFinales(process.env.OLLAMA_URL ?? 'http://localhost:11434') // Limpia la URL de Ollama.
// Define el proveedor de IA activo.
const PROVEEDOR = (process.env.LLM_PROVIDER ?? 'ollama').toLowerCase() // Normaliza el proveedor a minúsculas.
// Define el modelo a usar según el proveedor.
const MODELO =
  process.env.LLM_MODEL ??
  process.env.OLLAMA_MODEL ??
  (PROVEEDOR === 'openai' ? 'llama-3.1-8b-instant' : 'qwen3:8b') // Usa el modelo configurado o uno por defecto.
// Lee la URL base del proveedor compatible con OpenAI.
const LLM_BASE_URL = sinBarrasFinales(
  process.env.LLM_BASE_URL ?? 'https://api.groq.com/openai/v1',
) // Limpia la URL del proveedor.
// Lee la clave del proveedor compatible con OpenAI.
const LLM_API_KEY = process.env.LLM_API_KEY ?? '' // Guarda la clave del proveedor.
// Lee la URL base de la tienda desde el entorno.
const STOREFRONT_API_URL = sinBarrasFinales(
  process.env.STOREFRONT_API_URL ?? 'http://localhost:4000',
) // Quita las barras finales de la URL.

// Tope de turnos enviados al modelo para no exceder el contexto.
const MAX_TURNO_HISTORIAL = 10 // Limita a diez turnos el historial.

// Marca para no montar dos veces sobre el mismo servidor.
const YA_MONTADO = Symbol.for('asistente.montado') // Crea una marca única de montaje.

// Texto fijo cuando no hay dato en la carta.
const RESPUESTA_FUERA_CARTA =
  'No tengo ese dato confirmado en la carta actual.' // Responde lo que no está en carta.

function normalizar(texto) { // Normaliza texto para compararlo sin tildes.
  return String(texto ?? '') // Convierte la entrada a texto seguro.
    .normalize('NFD') // Descompone tildes en letra y acento.
    .replace(/[\u0300-\u036f]/g, '') // Elimina los diacríticos del texto.
    .toLowerCase() // Pasa todo el texto a minúsculas.
    .replace(/[^a-z0-9\s]/g, ' ') // Sustituye signos por espacios.
    .replace(/\s+/g, ' ') // Une varios espacios en uno solo.
    .trim() // Quita espacios al inicio y al final.
} // Cierra la función de normalización.

function productosUtilizables(productos) { // Filtra productos válidos del catálogo.
  if (!Array.isArray(productos)) return [] // Devuelve lista vacía si no es arreglo.
  // Devuelve solo los productos aprovechables.
  return productos
    // Conserva solo productos con datos mínimos.
    .filter(
      // Examina cada producto del arreglo.
      (producto) =>
        // Exige que el producto exista.
        producto &&
        // Exige que el nombre sea texto.
        typeof producto.nombre === 'string' &&
        // Exige que el nombre no esté vacío.
        producto.nombre.trim() &&
        // Exige que la categoría sea texto.
        typeof producto.categoria === 'string' &&
        // Exige que la categoría no esté vacía.
        producto.categoria.trim() &&
        Number.isFinite(Number(producto.precio)), // Exige un precio numérico válido.
    ) // Cierra el filtro de productos.
    // Convierte cada producto a forma limpia.
    .map((producto) => ({
      id: producto.id ?? null, // Copia el id o deja nulo.
      nombre: producto.nombre.trim(), // Guarda el nombre recortado.
      categoria: producto.categoria.trim(), // Guarda la categoría recortada.
      precio: Number(producto.precio), // Convierte el precio a número.
      // Limpia la descripción si existe.
      descripcion:
        // Comprueba que la descripción sea texto.
        typeof producto.descripcion === 'string'
          ? producto.descripcion.replace(/\s+/g, ' ').trim() // Junta espacios y recorta descripción.
          : '', // Usa cadena vacía si no hay descripción.
      // Prepara la URL de imagen del producto.
      imagen_url:
        typeof producto.imagen_url === 'string' && producto.imagen_url.trim() // Verifica que haya URL de imagen.
          ? producto.imagen_url.trim() // Guarda la URL recortada.
          : null, // Usa nulo si no hay imagen.
    })) // Cierra el objeto y el mapa.
} // Cierra la función de productos útiles.

export function construirPromptSistema(productos) { // Crea el prompt con el catálogo actual.
  const catalogo = productosUtilizables(productos) // Filtra los productos utilizables.
  if (catalogo.length === 0) { // Comprueba si no hay productos válidos.
    const error = new Error('La API no devolvió productos válidos') // Crea error por catálogo vacío.
    error.code = 'MENU_UNAVAILABLE' // Marca el error como menú no disponible.
    throw error // Lanza el error creado.
  } // Cierra la comprobación del catálogo.

  // Prepara el texto del catálogo para el prompt.
  const carta = catalogo
    // Convierte cada producto en una línea.
    .map(
      // Formatea los datos de cada producto.
      (producto) =>
        `- ${producto.nombre} | ${producto.categoria} | S/ ${producto.precio.toFixed(2)}${producto.descripcion ? ` | ${producto.descripcion}` : ''}`, // Describe nombre, categoría, precio y detalle.
    ) // Cierra el mapa de productos.
    .join('\n') // Une las líneas con saltos de línea.

  // Devuelve el prompt completo al modelo.
  return [
    'Eres el asistente de la carta de la picantería. Responde en español y con brevedad.', // Define rol e idioma del asistente.
    'Tu salida debe ser solo una lista de nombres de productos o categorías del CATÁLOGO ACTUAL, separados por comas.', // Pide solo nombres o categorías listadas.
    'No escribas precios, descripciones, saludos ni explicaciones.', // Prohíbe precios, saludos y explicaciones.
    'No menciones nada que no aparezca literalmente en el catálogo: ni horarios, dirección, teléfono, pedidos, entrega, reservas, historia ni políticas.', // Prohíbe inventar datos fuera del catálogo.
    'No inventes ingredientes ni disponibilidad; solo usa los nombres y categorías listados.', // Prohíbe ingredientes y disponibilidad inventados.
    'Si la pregunta no puede responderse con el catálogo, responde exactamente: No tengo ese dato confirmado en la carta actual.', // Fija respuesta para preguntas no cubiertas.
    '', // Inserta una línea en blanco separadora.
    'CATÁLOGO ACTUAL', // Encabeza la sección del catálogo.
    carta, // Añade las líneas de productos.
  ].join('\n') // Une las reglas en un solo texto.
} // Cierra la construcción del prompt.

export function seleccionarProductosCatalogo(texto, productos) { // Busca productos citados en la respuesta.
  const catalogo = productosUtilizables(productos) // Obtiene los productos válidos.
  if (catalogo.length === 0) throw crearErrorMenu() // Falla si el catálogo está vacío.

  const contenido = String(texto ?? '').replace(/<think>[\s\S]*?<\/think>/gi, '') // Quita bloques de razonamiento del modelo.
  const mencionado = normalizar(contenido) // Normaliza el texto resultante.
  const encontrados = new Set() // Acumula productos encontrados sin repetir.

  for (const producto of catalogo) { // Recorre cada producto del catálogo.
    if (mencionado.includes(normalizar(producto.nombre))) { // Detecta si citan el nombre del producto.
      encontrados.add(producto) // Añade el producto mencionado.
    } // Cierra la búsqueda por nombre.
    if (mencionado.includes(normalizar(producto.categoria))) { // Detecta si citan su categoría.
      for (const hermano of catalogo) { // Recorre los productos de la misma carta.
        if (hermano.categoria === producto.categoria) encontrados.add(hermano) // Añade productos de esa categoría.
      } // Cierra el recorrido de hermanos.
    } // Cierra la búsqueda por categoría.
  } // Cierra el recorrido del catálogo.

  return [...encontrados] // Devuelve la lista sin duplicados.
} // Cierra la selección de productos.

export function formatearRespuestaCatalogo(texto, productos) { // Formatea la respuesta final para el chat.
  const seleccionados = seleccionarProductosCatalogo(texto, productos) // Selecciona los productos citados.
  if (seleccionados.length === 0) return RESPUESTA_FUERA_CARTA // Responde con texto fijo si no hay ninguno.

  // Devuelve la respuesta formateada.
  return seleccionados
    // Convierte cada producto en una línea.
    .map((producto) =>
      // Comprueba si tiene descripción.
      producto.descripcion
        ? `${producto.nombre}: ${producto.descripcion.replace(/[.]+$/, '')}. Precio: S/ ${producto.precio.toFixed(2)}.` // Incluye descripción y precio del producto.
        : `${producto.nombre}. Precio: S/ ${producto.precio.toFixed(2)}.`, // Muestra nombre y precio sin descripción.
    ) // Cierra el mapa de respuesta.
    .join('\n') // Separa los productos por líneas.
} // Cierra el formateo de respuesta.

function crearErrorMenu() { // Crea el error de catálogo no disponible.
  const error = new Error('No se pudo consultar el catálogo actual') // Construye el error con mensaje claro.
  error.code = 'MENU_UNAVAILABLE' // Etiqueta el error con su código.
  return error // Devuelve el error preparado.
} // Cierra la creación del error.

async function cargarCatalogo() { // Obtiene el catálogo desde la tienda.
  // Guardará la respuesta HTTP de la API.
  let respuesta
  try { // Intenta consultar la API de productos.
    respuesta = await fetch(`${STOREFRONT_API_URL}/api/storefront/products`) // Pide los productos a la tienda.
  } catch { // Captura fallos de red o petición.
    throw crearErrorMenu() // Lanza error de catálogo al fallar.
  } // Cierra la captura de la petición.

  if (!respuesta.ok) throw crearErrorMenu() // Falla si la API responde con error.

  // Guardará los datos JSON recibidos.
  let datos
  try { // Intenta leer el cuerpo como JSON.
    datos = await respuesta.json() // Convierte la respuesta a objeto JSON.
  } catch { // Captura JSON inválido o ilegible.
    throw crearErrorMenu() // Lanza error si el JSON es inválido.
  } // Cierra la captura del JSON.

  const catalogo = productosUtilizables(datos.products) // Filtra los productos recibidos.
  if (catalogo.length === 0) throw crearErrorMenu() // Falla si no hay productos útiles.
  return catalogo // Devuelve el catálogo validado.
} // Cierra la carga del catálogo.

// Normaliza lo que llega del cliente: solo roles válidos y texto.
export function sanitizarMensajes(historial, promptSistema) { // Limpia el historial de mensajes recibido.
  // Toma el historial como arreglo seguro.
  const mensajes = Array.isArray(historial)
    ? historial.slice(-MAX_TURNO_HISTORIAL) // Conserva solo los últimos turnos.
    : [] // Usa lista vacía si no hay historial.
  // Filtra mensajes con roles válidos.
  const limpios = mensajes.filter(
    // Revisa cada mensaje del historial.
    (m) =>
      // Exige que el mensaje exista.
      m &&
      // Acepta solo rol usuario o asistente.
      (m.role === 'user' || m.role === 'assistant') &&
      typeof m.content === 'string', // Exige que el contenido sea texto.
  ) // Cierra el filtro de mensajes.
  return [{ role: 'system', content: promptSistema }, ...limpios] // Devuelve el prompt delante del historial.
} // Cierra la sanitización de mensajes.

// Devuelve true si el servidor ya estaba montado antes (evita doble registro).
export function montarAsistente(httpServer) { // Monta Socket.IO en el servidor HTTP.
  if (!httpServer) return null // No hace nada sin servidor HTTP.
  if (httpServer[YA_MONTADO]) return httpServer[YA_MONTADO] // Evita montar dos veces el servidor.

  // CORS abierto: por defecto el front y el socket comparten origen,
  // pero se deja habilitado por si se sirve desde otro puerto.
  const io = new Server(httpServer, { // Crea el servidor Socket.IO con CORS.
    cors: { origin: '*', methods: ['GET', 'POST'] }, // Permite cualquier origen y métodos básicos.
  }) // Cierra la configuración de Socket.IO.

  io.on('connection', (socket) => { // Atiende cada conexión de socket.
    console.log(`[asistente] socket conectado: ${socket.id}`) // Registra el identificador del socket.

    // Un control por conexión: permite cancelar la generación en curso.
    let control = null // Guarda el control de cancelación actual.

    socket.on('chat', async (payload = {}) => { // Procesa cada petición de chat.
      control = new AbortController() // Crea control para cancelar la generación.
      const { signal } = control // Extrae la señal de cancelación.

      try { // Intenta generar una respuesta completa.
        const catalogo = await cargarCatalogo() // Carga el catálogo actual de productos.
        // Prepara los mensajes para el modelo.
        const mensajes = sanitizarMensajes(
          payload.mensajes, // Pasa el historial enviado por el cliente.
          construirPromptSistema(catalogo), // Añade el prompt con el catálogo.
        ) // Cierra la preparación de mensajes.
        socket.emit('chat:start', { modelo: MODELO }) // Avisa al cliente que empieza el chat.

        // Elige el endpoint y el cuerpo según el proveedor configurado.
        const urlModelo =
          PROVEEDOR === 'openai'
            ? `${LLM_BASE_URL}/chat/completions` // Endpoint compatible con OpenAI.
            : `${OLLAMA_URL}/api/chat` // Endpoint nativo de Ollama.
        const cabeceras = { 'Content-Type': 'application/json' } // Cabeceras base de la petición.
        if (PROVEEDOR === 'openai' && LLM_API_KEY) {
          cabeceras.Authorization = `Bearer ${LLM_API_KEY}` // Añade la clave del proveedor.
        } // Cierra la cabecera de autorización.
        const cuerpo =
          PROVEEDOR === 'openai'
            ? { model: MODELO, messages: mensajes, stream: true, temperature: 0.1 } // Cuerpo para OpenAI/Groq.
            : {
                model: MODELO, // Modelo de Ollama.
                messages: mensajes, // Historial preparado.
                stream: true, // Respuesta por partes.
                options: { temperature: 0.1 }, // Baja aleatoriedad.
                think: false, // Desactiva el razonamiento del modelo.
              } // Cierra el cuerpo para Ollama.

        const respuesta = await fetch(urlModelo, { // Envía la petición al modelo.
          method: 'POST', // Usa el método POST.
          headers: cabeceras, // Aplica las cabeceras calculadas.
          signal, // Asocia la señal de cancelación.
          body: JSON.stringify(cuerpo), // Serializa el cuerpo elegido.
        }) // Cierra la petición al modelo.

        if (!respuesta.ok || !respuesta.body) { // Comprueba respuesta y cuerpo válidos.
          const detalle = await respuesta.text().catch(() => '') // Lee el detalle del error devuelto.
          // Lanza error con el detalle recibido.
          throw new Error(
            `El proveedor de IA respondió ${respuesta.status}. ${detalle.slice(0, 200)}`, // Incluye estado y detalle del error.
          ) // Cierra el error lanzado.
        } // Cierra la comprobación de error.

        const lector = respuesta.body.getReader() // Obtiene el lector del flujo.
        const decodificador = new TextDecoder() // Decodifica bytes a texto.
        let buffer = '' // Acumula texto incompleto entre lecturas.
        let contenido = '' // Acumula la respuesta del modelo.

        const procesarLinea = (linea) => { // Procesa cada línea recibida.
          if (!linea.trim()) return // Ignora las líneas vacías.

          if (PROVEEDOR === 'openai') { // Formato SSE: "data: {...}" por evento.
            if (!linea.startsWith('data:')) return // Ignora líneas que no son datos.
            const dato = linea.slice(5).trim() // Quita el prefijo "data:".
            if (!dato || dato === '[DONE]') return // Ignora el cierre del flujo.
            try { // Intenta analizar el evento SSE.
              const evento = JSON.parse(dato) // Convierte el evento a objeto.
              const trozo = evento.choices?.[0]?.delta?.content // Extrae el texto incremental.
              if (typeof trozo === 'string') contenido += trozo // Acumula el trozo si es texto.
            } catch { // Captura eventos JSON inválidos.
              return // Descarta el evento mal formado.
            } // Cierra la captura del parseo.
            return // Termina el procesamiento de esta línea.
          } // Cierra el formato OpenAI.

          // Ollama responde en NDJSON: una línea JSON por token/chunk.
          let datos
          try { // Intenta analizar la línea como JSON.
            datos = JSON.parse(linea) // Convierte la línea a objeto.
          } catch { // Captura líneas JSON inválidas.
            return // Descarta la línea mal formada.
          } // Cierra la captura del parseo.
          const trozo = datos.message?.content // Extrae el texto del mensaje.
          if (typeof trozo === 'string') contenido += trozo // Acumula el trozo si es texto.
        } // Cierra el procesamiento de línea.

        while (true) { // Lee el flujo hasta agotarlo.
          const { done, value } = await lector.read() // Lee el siguiente bloque de bytes.
          if (done) break // Termina cuando el flujo acaba.
          buffer += decodificador.decode(value, { stream: true }) // Decodifica y añade bytes al buffer.
          const lineas = buffer.split('\n') // Separa el buffer en líneas.
          buffer = lineas.pop() ?? '' // Guarda la línea inconclusa para después.

          for (const linea of lineas) procesarLinea(linea) // Procesa las líneas completas.
        } // Cierra el bucle de lectura.
        procesarLinea(buffer) // Procesa la última línea pendiente.

        socket.emit('chat:delta', formatearRespuestaCatalogo(contenido, catalogo)) // Envía la respuesta formateada al cliente.
        // Envía los productos encontrados.
        socket.emit(
          'chat:productos', // Indica el evento de productos.
          seleccionarProductosCatalogo(contenido, catalogo), // Calcula los productos citados.
        ) // Cierra el envío de productos.
        socket.emit('chat:end', { ok: true }) // Avisa de que terminó la respuesta.
      } catch (error) { // Captura errores durante el chat.
        if (error.name === 'AbortError') { // Detecta cancelación por el usuario.
          // El usuario canceló la respuesta: no es un fallo.
          socket.emit('chat:end', { ok: true, cancelado: true }) // Informa de cancelación sin error.
          return // Sale sin enviar mensaje de error.
        } // Cierra el caso de cancelación.
        console.error('[asistente] error de chat:', error.message) // Registra el error en la consola.
        socket.emit('chat:error', { // Envía el error al cliente.
          // Explica el fallo al usuario.
          mensaje:
            // Comprueba si falló el catálogo.
            error.code === 'MENU_UNAVAILABLE'
            // Avisa si no se pudo consultar la carta.
              ? 'No puedo consultar la carta actual. Inténtalo de nuevo más tarde.'
              : 'No pude generar una respuesta. Inténtalo de nuevo más tarde.', // Avisa si falló la generación.
        }) // Cierra el objeto y el evento de error.
      } finally { // Limpia el control al terminar.
        control = null // Libera el control de cancelación.
      } // Cierra el bloque finally.
    }) // Cierra el manejador del evento chat.

    // Detener la generación (botón "Detener" del chat).
    socket.on('chat:stop', () => { // Atiende la orden de detener.
      control?.abort() // Cancela la generación en curso.
    }) // Cierra el manejador de parada.

    socket.on('disconnect', () => { // Atiende la desconexión del cliente.
      control?.abort() // Cancela si el usuario se fue.
    }) // Cierra el manejador de desconexión.
  }) // Cierra el manejador de conexión.

  // Al cerrarse el servidor HTTP se apaga también Socket.IO.
  httpServer.once('close', () => io.close()) // Cierra Socket.IO con el servidor HTTP.

  httpServer[YA_MONTADO] = io // Guarda la marca de servidor montado.
  console.log(
    '[asistente] Socket.IO montado | proveedor:',
    PROVEEDOR, // Muestra el proveedor activo.
    '| modelo:',
    MODELO, // Muestra el modelo activo.
    '| endpoint:',
    PROVEEDOR === 'openai' ? LLM_BASE_URL : OLLAMA_URL, // Muestra el endpoint en uso.
  ) // Cierra el mensaje de montaje.
  return io // Devuelve la instancia de Socket.IO.
} // Cierra la función de montaje.
