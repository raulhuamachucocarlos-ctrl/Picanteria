// Capa de "servicios": simula el backend de pedidos usando localStorage.
// No hay servidor real; los pagos y estados son simulados a propósito (demo).

// Clave donde se guarda la lista de pedidos del navegador.
const ORDERS_KEY = 'chela-orders' // Guarda la clave de acceso a los pedidos.

// Estados posibles de un pedido, en orden de avance.
// Inicia la lista de estados exportados del pedido.
export const ESTADOS = [
  // Inicia el objeto del primer estado del pedido.
  {
    id: 'recibido', // Identifica el estado inicial del pedido.
    label: 'Pedido recibido', // Etiqueta legible del primer estado.
    descripcion: 'Verificamos tu pago y recibimos tu pedido.', // Explica qué ocurre en este estado.
    emoji: '🧾', // Muestra el icono representativo del estado.
  }, // Cierra el objeto del primer estado.
  // Inicia el objeto del segundo estado del pedido.
  {
    id: 'preparando', // Identifica el estado de preparación.
    label: 'En preparación', // Etiqueta legible del segundo estado.
    descripcion: 'Nuestras cocineras están preparando tus platos.', // Explica qué ocurre en este estado.
    emoji: '👩‍🍳', // Muestra el icono representativo del estado.
  }, // Cierra el objeto del segundo estado.
  // Inicia el objeto del tercer estado del pedido.
  {
    id: 'listo', // Identifica el estado de pedido listo.
    label: 'Listo para servir', // Etiqueta legible del tercer estado.
    descripcion: 'Tu pedido está listo y esperando por ti.', // Explica qué ocurre en este estado.
    emoji: '🍽️', // Muestra el icono representativo del estado.
  }, // Cierra el objeto del tercer estado.
  // Inicia el objeto del cuarto estado del pedido.
  {
    id: 'entregado', // Identifica el estado final del pedido.
    label: 'Entregado', // Etiqueta legible del último estado.
    descripcion: '¡Buen provecho! Gracias por tu visita.', // Explica qué ocurre en este estado.
    emoji: '🎉', // Muestra el icono representativo del estado.
  }, // Cierra el objeto del cuarto estado.
] // Cierra la lista de estados posibles.

// Promesa que resuelve tras `ms` milisegundos (fingir latencia de red).
// Declara la función que simula la latencia de red.
function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms)) // Devuelve una promesa que resuelve tras la espera.
} // Cierra la función de espera.

// Lee y parsea los pedidos guardados; devuelve [] si no hay nada o hay error.
// Declara la función que lee los pedidos guardados.
function leerPedidos() {
  // Intenta recuperar los pedidos del navegador.
  try {
    const guardado = localStorage.getItem(ORDERS_KEY) // Obtiene los pedidos almacenados.
    return guardado ? JSON.parse(guardado) : [] // Devuelve los pedidos parseados o una lista vacía.
  // Devuelve una lista vacía si la lectura falla.
  } catch {
    return [] // Entrega un arreglo vacío ante cualquier error.
  } // Cierra el bloque de manejo de errores.
} // Cierra la función de lectura de pedidos.

// Declara la función que guarda los pedidos en el navegador.
function guardarPedidos(pedidos) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(pedidos)) // Serializa y guarda la lista de pedidos.
} // Cierra la función de guardado.

// Genera un código tipo "PC-XXXXXX" que no esté ya en uso.
// Declara el generador de códigos únicos de pedido.
function generarId(pedidos) {
  let id = '' // Inicia vacío el código del pedido.
  // Repite hasta obtener un código que no se repita.
  do {
    id = `PC-${Math.random().toString(36).slice(2, 8).toUpperCase()}` // Genera un código aleatorio con prefijo PC.
  } while (pedidos.some((pedido) => pedido.id === id)) // Repite si el código ya está en uso.
  return id // Devuelve el código único generado.
} // Cierra el generador de códigos.

// Devuelve todos los pedidos guardados en este dispositivo.
// Declara la función que lista todos los pedidos.
export function listarPedidos() {
  return leerPedidos() // Devuelve la lista completa de pedidos guardados.
} // Cierra la función de listado.

// Busca un pedido por su código (sin distinguir mayúsculas/minúsculas).
// Declara la función que busca un pedido por código.
export function obtenerPedido(id) {
  if (!id) return null // Devuelve null si no se recibió un código.
  const buscado = id.trim().toUpperCase() // Normaliza el código a mayúsculas sin espacios.
  return leerPedidos().find((pedido) => pedido.id === buscado) ?? null // Busca el pedido o devuelve null.
} // Cierra la función de búsqueda.

// Estado derivado del tiempo transcurrido desde la creación:
// 0-30s recibido → 30-90s preparando → 90-180s listo → luego entregado.
// Declara la función que calcula el estado según el tiempo.
export function calcularEstado(pedido) {
  const segundos = (Date.now() - new Date(pedido.creadoEn).getTime()) / 1000 // Calcula los segundos transcurridos.
  if (segundos < 30) return 'recibido' // Devuelve recibido durante los primeros 30 segundos.
  if (segundos < 90) return 'preparando' // Devuelve preparando hasta los 90 segundos.
  if (segundos < 180) return 'listo' // Devuelve listo hasta los 180 segundos.
  return 'entregado' // Devuelve entregado después de ese tiempo.
} // Cierra la función de cálculo de estado.

// Simula la llamada a la pasarela de pagos (con demoras y fallos).
// Regla de negocio: cualquier tarjeta terminada en 0000 es rechazada.
// Declara la función que simula el procesamiento del pago.
export async function procesarPago({ metodo, monto, datos }) {
  await esperar(1400) // Simula la demora inicial de la pasarela.

  const numero = (datos.numero ?? '').replace(/\s+/g, '') // Quita los espacios del número de tarjeta.
  // Detecta las tarjetas rechazadas por la regla de negocio.
  if (metodo === 'tarjeta' && numero.endsWith('0000')) {
    // Lanza el error cuando el banco rechaza el pago.
    throw new Error(
      'El banco rechazó el pago. Verifica los datos de tu tarjeta o elige otro medio de pago.', // Describe el motivo del rechazo del pago.
    ) // Cierra la llamada que lanza el error.
  } // Cierra la validación de la tarjeta.

  await esperar(900) // Simula la demora de verificación del pago.

  // Devuelve el resultado aprobado del pago.
  return {
    aprobado: true, // Marca el pago como aprobado.
    metodo, // Devuelve el método de pago utilizado.
    monto, // Devuelve el monto pagado.
    referencia: `PAY-${Math.random().toString(36).slice(2, 10).toUpperCase()}`, // Genera la referencia del pago.
    verificadoEn: new Date().toISOString(), // Registra cuándo se verificó el pago.
  } // Cierra el objeto resultado del pago.
} // Cierra la función de procesamiento de pagos.

// Crea el pedido, lo guarda al inicio de la lista y lo devuelve con su código.
// Declara la función que crea y guarda un pedido nuevo.
export function crearPedido({ items, total, comprobante, cliente, pago }) {
  const pedidos = leerPedidos() // Lee los pedidos ya guardados.
  // Prepara el objeto con los datos del nuevo pedido.
  const nuevo = {
    id: generarId(pedidos), // Asigna un código único al pedido.
    creadoEn: new Date().toISOString(), // Registra la fecha de creación.
    estado: 'recibido', // Establece el estado inicial del pedido.
    items, // Guarda los platos solicitados.
    total, // Guarda el importe total del pedido.
    comprobante, // Guarda el tipo de comprobante elegido.
    cliente, // Guarda los datos del cliente.
    pago, // Guarda la información del pago realizado.
    calificacion: null, // Deja la calificación pendiente.
  } // Cierra el objeto del nuevo pedido.
  guardarPedidos([nuevo, ...pedidos]) // Guarda el pedido al inicio de la lista.
  return nuevo // Devuelve el pedido creado con su código.
} // Cierra la función de creación de pedidos.

// Guarda la calificación (estrellas + comentario) sobre un pedido existente.
// Declara la función que guarda la calificación de un pedido.
export function calificarPedido(id, { estrellas, comentario }) {
  const pedidos = leerPedidos() // Lee los pedidos almacenados.
  // Recorre los pedidos para actualizar solo uno.
  const actualizados = pedidos.map((pedido) =>
    // Compara el código del pedido con el buscado.
    pedido.id === id
      // Construye el pedido con su nueva calificación.
      ? {
          ...pedido, // Conserva los datos originales del pedido.
          // Inicia el objeto con la calificación del cliente.
          calificacion: {
            estrellas, // Guarda las estrellas otorgadas.
            comentario: comentario.trim(), // Guarda el comentario sin espacios extremos.
            creadoEn: new Date().toISOString(), // Registra cuándo se calificó.
          }, // Cierra el objeto de la calificación.
        } // Cierra el objeto del pedido actualizado.
      : pedido, // Mantiene sin cambios los demás pedidos.
  ) // Cierra la transformación de la lista de pedidos.
  guardarPedidos(actualizados) // Guarda la lista con la calificación actualizada.
  return actualizados.find((pedido) => pedido.id === id) ?? null // Devuelve el pedido calificado o null.
} // Cierra la función de calificación.
