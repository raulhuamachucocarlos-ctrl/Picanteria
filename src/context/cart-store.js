// Crea el contexto del carrito.
// Se mantiene en un archivo aparte para poder importarlo desde el provider
// y desde el hook sin generar dependencias circulares.
import { createContext } from 'react' // Importa la función para crear contextos.

// value = null: si nadie envuelve el árbol con <CartProvider>, useCart lanzará error.
export const CartContext = createContext(null) // Crea el contexto del carrito sin valor inicial.
