// <CartProvider>: estado global del carrito basado en useReducer.
// - Persiste los items en localStorage para que sobrevivan a un refresco.
// - Expone items, totales y las acciones (agregar/quitar/eliminar/vaciar) por contexto.
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react' // Importa los hooks de React necesarios.
import { CartContext } from './cart-store.js' // Importa el contexto compartido del carrito.

// Clave de almacenamiento en localStorage del navegador.
const STORAGE_KEY = 'chela-cart' // Define la clave de guardado del carrito.

// Lee el carrito guardado; ante JSON corrupto devuelve una lista vacía.
// Declara la lectura inicial del carrito guardado.
function leerCarritoInicial() {
  // Intenta leer el carrito almacenado.
  try {
    const guardado = localStorage.getItem(STORAGE_KEY) // Obtiene el carrito guardado del navegador.
    return guardado ? JSON.parse(guardado) : [] // Devuelve el carrito parseado o uno vacío.
  // Captura errores de lectura o de JSON inválido.
  } catch {
    return [] // Devuelve una lista vacía si falla la lectura.
  } // Cierra el bloque de manejo de errores.
} // Cierra la función de lectura inicial.

// Declara la lectura del token de mesa.
function leerTokenMesaInicial() {
  // Intenta obtener la mesa desde la URL.
  try {
    // Prepara la búsqueda del token en la URL.
    const urlToken =
      // Toma la mesa de los parámetros de consulta.
      new URLSearchParams(window.location.search).get('mesa') ||
      // Toma la mesa del hash si no está en la consulta.
      new URLSearchParams(window.location.hash.slice(1)).get('mesa')
    return urlToken || sessionStorage.getItem('chela-table-token') // Devuelve la mesa de la URL o de la sesión.
  // Captura errores al leer la mesa.
  } catch {
    return null // Devuelve null si no se puede leer la mesa.
  } // Cierra el manejo de errores.
} // Cierra la función de lectura del token.

// Reducer puro: cada acción devuelve un nuevo arreglo de items.
// No se muta el estado, solo se sustituye.
// Declara el reducer que actualiza el carrito.
function reducer(state, action) {
  // Elige la acción a aplicar sobre el carrito.
  switch (action.type) {
    // Si el plato ya existe, sube la cantidad; si no, lo agrega con cantidad 1.
    // Inicia el bloque para agregar un plato.
    case 'agregar': {
      const existe = state.find((item) => item.id === action.plato.id) // Busca si el plato ya está en el carrito.
      // Comprueba si el plato ya fue agregado.
      if (existe) {
        // Recorre los items para incrementar la cantidad.
        return state.map((item) =>
          // Compara cada item con el plato agregado.
          item.id === action.plato.id
            // Aumenta en uno la cantidad del plato existente.
            ? { ...item, cantidad: item.cantidad + 1 }
            : item, // Deja sin cambios los demás platos.
        ) // Cierra la transformación de la lista.
      } // Cierra la condición del plato existente.
      return [...state, { ...action.plato, cantidad: 1 }] // Agrega el plato nuevo con cantidad uno.
    } // Cierra el bloque de la acción agregar.
    // Resta una unidad y elimina el item si llega a 0.
    // Inicia el bloque para quitar una unidad.
    case 'quitar': {
      return state // Devuelve la lista transformada de items.
        // Recorre los items para reducir cantidades.
        .map((item) =>
          // Compara cada item con el plato indicado.
          item.id === action.id
            // Reduce en uno la cantidad del plato.
            ? { ...item, cantidad: item.cantidad - 1 }
            : item, // Mantiene los otros items sin cambios.
        ) // Cierra la transformación del mapa.
        .filter((item) => item.cantidad > 0) // Elimina los items que llegaron a cero.
    } // Cierra el bloque de la acción quitar.
    // Quita el plato del carrito sin importar su cantidad.
    case 'eliminar': // Elimina por completo un plato del carrito.
      return state.filter((item) => item.id !== action.id) // Filtra el plato indicado del carrito.
    // Vuelve al carrito vacío.
    case 'vaciar': // Prepara el vaciado del carrito.
      return [] // Devuelve un carrito vacío.
    default: // Atiende cualquier acción desconocida.
      return state // Conserva el estado ante acciones desconocidas.
  } // Cierra la estructura switch.
} // Cierra la función reducer.

// Declara el proveedor global del carrito.
export function CartProvider({ children }) {
  // El tercer argumento es el inicializador lazy: solo se ejecuta una vez.
  const [items, dispatch] = useReducer(reducer, undefined, leerCarritoInicial) // Inicia items con el carrito guardado.
  const [tableToken, setTableTokenState] = useState(leerTokenMesaInicial) // Inicia el token de mesa de la sesión.

  // Crea la función memoizada para cambiar de mesa.
  const setTableToken = useCallback((token) => {
    setTableTokenState(token) // Actualiza el token de mesa en el estado.
    // Intenta guardar el token en la sesión.
    try {
      if (token) sessionStorage.setItem('chela-table-token', token) // Guarda el token de mesa en sessionStorage.
      else sessionStorage.removeItem('chela-table-token') // Borra el token si no hay mesa.
    // Captura errores al guardar en la sesión.
    } catch (error) {
      console.warn('No se pudo guardar la mesa de esta sesión:', error) // Avisa por consola del fallo al guardar.
    } // Cierra el manejo de errores.
  }, []) // Cierra la función memoizada sin dependencias.

  // Cada cambio de items se regraba en localStorage.
  // Registra el efecto de persistencia del carrito.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) // Guarda el carrito en localStorage.
  }, [items]) // Repite el efecto cuando cambian los items.

  // useMemo evita re-renderizar consumidores cuando nada cambió.
  // Memoiza el valor compartido por el contexto.
  const value = useMemo(() => {
    // Calcula el total sumando precio por cantidad.
    const total = items.reduce(
      (acc, item) => acc + item.precio * item.cantidad, // Acumula el importe de cada plato.
      0, // Establece cero como valor inicial.
    ) // Cierra el cálculo del total.
    const cantidad = items.reduce((acc, item) => acc + item.cantidad, 0) // Cuenta el total de platos del carrito.
    // Devuelve el objeto con datos y acciones.
    return {
      items, // Expone la lista de platos del carrito.
      total, // Expone el importe total del carrito.
      cantidad, // Expone la cantidad total de unidades.
      tableToken, // Expone el token de la mesa actual.
      setTableToken, // Expone la acción para cambiar de mesa.
      // Acciones: simplemente despachan al reducer.
      agregar: (plato) => dispatch({ type: 'agregar', plato }), // Despacha la acción de agregar un plato.
      quitar: (id) => dispatch({ type: 'quitar', id }), // Despacha la acción de quitar una unidad.
      eliminar: (id) => dispatch({ type: 'eliminar', id }), // Despacha la acción de eliminar un plato.
      vaciar: () => dispatch({ type: 'vaciar' }), // Despacha la acción de vaciar el carrito.
    } // Cierra el objeto de valor del contexto.
  }, [items, tableToken, setTableToken]) // Recalcula el valor si cambian sus dependencias.

  return <CartContext.Provider value={value}>{children}</CartContext.Provider> // Devuelve el proveedor envolviendo a los hijos.
} // Cierra el componente CartProvider.
