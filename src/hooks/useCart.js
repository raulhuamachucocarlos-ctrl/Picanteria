// Hook de acceso al carrito: centraliza el consumo del contexto
// y valida que se use dentro de un <CartProvider>.
import { useContext } from 'react' // Importa el hook para leer contextos.
import { CartContext } from '../context/cart-store.js' // Importa el contexto del carrito.

// Declara el hook de acceso al carrito.
export function useCart() {
  const context = useContext(CartContext) // Lee el valor del contexto del carrito.
  // Evita el error silencioso de "undefined" si el provider falta.
  // Comprueba que exista un proveedor de carrito.
  if (!context) {
    throw new Error('useCart debe usarse dentro de un CartProvider') // Lanza error si no hay proveedor.
  } // Cierra la validación del proveedor.
  return context // Devuelve el valor del carrito al componente.
} // Cierra la función del hook.
