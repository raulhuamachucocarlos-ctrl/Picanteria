// Router principal: define las rutas, el Layout compartido y el estado del carrito.
import { Navigate, Route, Routes } from 'react-router-dom' // Importa los componentes de rutas
import Layout from './components/Layout.jsx' // Importa la plantilla compartida
import { CartProvider } from './context/CartProvider.jsx' // Importa el proveedor del carrito
import Carta from './pages/Carta.jsx' // Importa la página de la carta
import Checkout from './pages/Checkout.jsx' // Importa la página de pago
import ConsultarPedido from './pages/ConsultarPedido.jsx' // Importa la consulta de pedidos
import Contacto from './pages/Contacto.jsx' // Importa la página de contacto
import Nosotros from './pages/Nosotros.jsx' // Importa la página nuestra
import NotFound from './pages/NotFound.jsx' // Importa la página 404
import Pedido from './pages/Pedido.jsx' // Importa la ficha del pedido

export default function App() { // Define el componente principal
  return ( // Devuelve el proveedor con las rutas
    <CartProvider>{/* Aporta el estado del carrito */}
      <Routes>{/* Define el conjunto de rutas */}
        {/* Ruta "madre": aporta la plantilla común y renderiza la ruta hija en <Outlet /> */}
        <Route element={<Layout />}>{/* Agrupa las rutas con plantilla */}
          <Route index element={<Carta />} />{/* Ruta inicial: la carta */}
          {/* Alias: /menu redirige a la carta digital */}
          <Route path="menu" element={<Navigate to="/" replace />} />{/* Redirige /menu al inicio */}
          <Route path="nosotros" element={<Nosotros />} />{/* Ruta de la página nuestra */}
          <Route path="contacto" element={<Contacto />} />{/* Ruta de la página de contacto */}
          {/* Checkout en 2 pasos: datos y luego pago */}
          <Route path="checkout" element={<Checkout />} />{/* Ruta del proceso de pago */}
          {/* Buscador de pedidos por código */}
          <Route path="pedido" element={<ConsultarPedido />} />{/* Ruta de consulta de pedidos */}
          {/* Ficha de un pedido concreto (estado, detalle y calificación) */}
          <Route path="pedido/:id" element={<Pedido />} />{/* Ruta del detalle de un pedido */}
          {/* Comodín: cualquier URL desconocida muestra la página 404 */}
          <Route path="*" element={<NotFound />} />{/* Ruta comodín para 404 */}
        </Route>{/* Cierra el grupo de rutas */}
      </Routes>{/* Cierra el conjunto de rutas */}
    {/* Cierra el proveedor del carrito */}
    </CartProvider>
  ) // Cierra el valor devuelto
} // Cierra la función App
