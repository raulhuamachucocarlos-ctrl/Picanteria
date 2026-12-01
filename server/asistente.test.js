import assert from 'node:assert/strict' // Importa aserciones estrictas de Node.
import test from 'node:test' // Importa el ejecutor de pruebas nativo.
import { // Importa funciones del asistente.
  construirPromptSistema, // Importa la construcción del prompt.
  formatearRespuestaCatalogo, // Importa el formateo de respuesta.
  sanitizarMensajes, // Importa la limpieza de mensajes.
  seleccionarProductosCatalogo, // Importa la selección de productos.
} from './asistente.js' // Cierra la importación desde el módulo.

// Define el catálogo usado en las pruebas.
const catalogo = [
  { // Inicia el primer producto de prueba.
    id: 7, // Asigna identificador al producto.
    nombre: 'Rocoto relleno', // Define el nombre del producto.
    categoria: 'Platos de fondo', // Define su categoría en la carta.
    precio: '25.00', // Define el precio como texto.
    descripcion: 'Rocoto relleno con carne y queso.', // Describe el producto de prueba.
    imagen_url: '/uploads/rocoto.jpg', // Define la ruta de su imagen.
  }, // Cierra el primer producto.
  { // Inicia el segundo producto.
    nombre: 'Adobo', // Define el nombre del producto.
    categoria: 'Platos de fondo', // Define su categoría en la carta.
    precio: '18', // Define el precio como texto.
    descripcion: 'Adobo de pollo.', // Describe el producto de prueba.
  }, // Cierra el segundo producto.
  { // Inicia el tercer producto.
    nombre: 'Chicha morada', // Define el nombre de la bebida.
    categoria: 'Bebidas', // Clasifica el producto como bebida.
    precio: '8.50', // Define el precio como texto.
  } // Cierra el tercer producto.
] // Cierra el arreglo del catálogo.

test('el prompt del asistente usa precios y platos del catálogo recibido', () => { // Prueba que el prompt use datos reales.
  const prompt = construirPromptSistema(catalogo) // Genera el prompt desde el catálogo.

  assert.match(prompt, /Rocoto relleno \| Platos de fondo \| S\/ 25\.00/) // Comprueba nombre, categoría y precio.
  assert.match(prompt, /solo una lista de nombres de productos o categorías/) // Comprueba la regla de salida permitida.
  assert.doesNotMatch(prompt, /Calle San Francisco|954 123 456|lunes a sábado/) // Comprueba que no aparezcan datos ajenos.
}) // Cierra la primera prueba.

test('el prompt rechaza un catálogo sin productos válidos', () => { // Prueba el rechazo de productos incompletos.
  // Espera que se lance un error.
  assert.throws(
    () => construirPromptSistema([{ nombre: 'Producto incompleto' }]), // Construye prompt con producto inválido.
    (error) => error.code === 'MENU_UNAVAILABLE', // Verifica el código del error lanzado.
  ) // Cierra la comprobación del error.
}) // Cierra la segunda prueba.

test('la respuesta final ignora inventos y usa solo datos del catálogo', () => { // Prueba que la respuesta ignore inventos.
  // Formatea respuesta con texto mezclado.
  const respuesta = formatearRespuestaCatalogo(
    'rocoto relleno S/ 1 y pizza con helado', // Incluye un producto válido y uno falso.
    catalogo, // Usa el catálogo de prueba.
  ) // Cierra la llamada de formateo.

  // Compara la respuesta con lo esperado.
  assert.equal(
    respuesta, // Pasa la respuesta obtenida.
    'Rocoto relleno: Rocoto relleno con carne y queso. Precio: S/ 25.00.', // Espera solo el producto del catálogo.
  ) // Cierra la comparación.
}) // Cierra la tercera prueba.

test('mencionar una categoría devuelve solo los productos de esa categoría', () => { // Prueba menciones por categoría.
  // Compara la respuesta de la categoría.
  assert.equal(
    formatearRespuestaCatalogo('¿qué bebidas ofrecen?', catalogo), // Pregunta por las bebidas disponibles.
    'Chicha morada. Precio: S/ 8.50.', // Espera solo la chicha morada.
  ) // Cierra la comparación.
}) // Cierra la cuarta prueba.

test('la respuesta incluye todos los productos mencionados, sin cortarlos', () => { // Prueba que no se corten productos.
  // Prepara un catálogo ampliado.
  const productos = [
    ...catalogo, // Incluye los productos originales.
    { nombre: 'Americano', categoria: 'Platos de fondo', precio: '25' }, // Añade el producto Americano.
    { nombre: 'Escribano', categoria: 'Platos de fondo', precio: '25' }, // Añade el producto Escribano.
    { nombre: 'Cauche de queso', categoria: 'Guisos', precio: '20' }, // Añade el cauche de queso.
    { nombre: 'Locro de pecho', categoria: 'Guisos', precio: '22' }, // Añade el locro de pecho.
    { nombre: 'Chicha de jora', categoria: 'Bebidas', precio: '9' }, // Añade la chicha de jora.
  ] // Cierra el catálogo ampliado.
  const mencionados = productos.map((producto) => producto.nombre).join(', ') // Une todos los nombres en texto.

  const respuesta = formatearRespuestaCatalogo(mencionados, productos) // Formatea respuesta con todos los nombres.

  assert.equal(respuesta.split('\n').length, productos.length) // Cuenta una línea por producto.
}) // Cierra la quinta prueba.

test('los productos seleccionados conservan id e imagen para las tarjetas del chat', () => { // Prueba que se conserven id e imagen.
  // Selecciona productos desde la respuesta.
  const seleccionados = seleccionarProductosCatalogo(
    'Rocoto relleno', // Busca el rocoto relleno.
    catalogo, // Usa el catálogo de prueba.
  ) // Cierra la selección.

  // Compara con el objeto esperado.
  assert.deepEqual(seleccionados, [
    { // Inicia el producto esperado.
      id: 7, // Espera el identificador 7.
      nombre: 'Rocoto relleno', // Espera el nombre del producto.
      categoria: 'Platos de fondo', // Espera la categoría del producto.
      precio: 25, // Espera el precio ya numérico.
      descripcion: 'Rocoto relleno con carne y queso.', // Espera la descripción limpia.
      imagen_url: '/uploads/rocoto.jpg', // Espera la URL de imagen.
    }, // Cierra el producto esperado.
  ]) // Cierra la lista y la comparación.
}) // Cierra la sexta prueba.

test('la respuesta ignora bloques de razonamiento del modelo', () => { // Prueba que se ignoren razonamientos.
  // Compara la respuesta limpia.
  assert.equal(
    // Formatea texto con bloque think.
    formatearRespuestaCatalogo(
      '<think>rocoto relleno</think> no tengo datos', // Incluye razonamiento y texto engañoso.
      catalogo, // Usa el catálogo de prueba.
    ), // Cierra la llamada de formateo.
    'No tengo ese dato confirmado en la carta actual.', // Espera la respuesta fija de carta.
  ) // Cierra la comparación.
}) // Cierra la séptima prueba.

test('lo que no está en la carta se responde con texto fijo', () => { // Prueba la respuesta para datos fuera de carta.
  // Compara con el texto fijo.
  assert.equal(
    formatearRespuestaCatalogo('¿cuál es su horario?', catalogo), // Pregunta por el horario del local.
    'No tengo ese dato confirmado en la carta actual.', // Espera la respuesta fija de carta.
  ) // Cierra la comparación.
}) // Cierra la octava prueba.

test('el historial conserva solo mensajes de usuario y asistente bajo el prompt actual', () => { // Prueba el filtrado del historial.
  // Sanitiza el historial de ejemplo.
  const messages = sanitizarMensajes(
    [ // Inicia los mensajes de entrada.
      { role: 'system', content: 'Prompt antiguo' }, // Mensaje de sistema que debe descartarse.
      { role: 'user', content: '¿Cuánto cuesta el rocoto?' }, // Mensaje del usuario a conservar.
      { role: 'assistant', content: 'S/ 25.00' }, // Respuesta del asistente a conservar.
    ], // Cierra los mensajes de entrada.
    'Catálogo actual', // Pasa el prompt del sistema actual.
  ) // Cierra la sanitización.

  // Compara con los mensajes esperados.
  assert.deepEqual(messages, [
    { role: 'system', content: 'Catálogo actual' }, // Espera el prompt actual primero.
    { role: 'user', content: '¿Cuánto cuesta el rocoto?' }, // Espera conservar el mensaje usuario.
    { role: 'assistant', content: 'S/ 25.00' }, // Espera conservar la respuesta.
  ]) // Cierra la lista y la comparación.
}) // Cierra la novena prueba.
