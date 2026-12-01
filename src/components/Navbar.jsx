// Barra superior fija: logo, enlace a la carta y botón del carrito
// con contador de unidades. También controla la apertura del CartDrawer.
import { useState } from 'react' // Importa el hook useState
import { Link } from 'react-router-dom' // Importa enlaces entre rutas
import { useCart } from '../hooks/useCart.js' // Importa el hook del carrito
import CartDrawer from './CartDrawer.jsx' // Importa el panel del carrito

export default function Navbar() { // Define la barra superior
  // Visibilidad del panel lateral del carrito.
  const [carritoAbierto, setCarritoAbierto] = useState(false) // Controla la apertura del drawer
  const { cantidad } = useCart() // Obtiene las unidades del carrito

  return ( // Devuelve la barra y el drawer
    <> {/* Fragmento raíz de la barra */}
      <header className="sticky top-0 z-40 border-b border-brand-200/80 bg-brand-50/90 backdrop-blur"> {/* Cabecera fija superior */}
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3"> {/* Navegación principal de la barra */}
          <Link to="/" className="flex items-center gap-3"> {/* Enlace al inicio */}
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-600 text-xl shadow-sm"> {/* Icono del logo */}
              {/* Emoji del local */}
              🌶️
            </span> {/* Cierra el icono */}
            <span className="leading-tight"> {/* Texto del nombre */}
              <span className="block font-display text-lg font-bold text-brand-900"> {/* Nombre del local */}
                {/* Nombre visible del local */}
                Sabor Arequipeño
              </span> {/* Cierra el nombre */}
              <span className="block text-[11px] uppercase tracking-[0.18em] text-brand-600"> {/* Subtítulo del local */}
                {/* Subtítulo visible del local */}
                Picantería Arequipeña
              </span> {/* Cierra el subtítulo */}
            </span> {/* Cierra el texto */}
          </Link> {/* Cierra el enlace */}

          <div className="flex items-center gap-2"> {/* Acciones de la barra */}
            <button /* Abre el carrito */
              type="button" /* Evita envío de formulario */
              onClick={() => setCarritoAbierto(true)} /* Abre el panel */
              className="relative grid h-11 w-11 place-items-center rounded-full bg-brand-600 text-brand-50 transition hover:bg-brand-700" /* Estilos del botón */
              aria-label="Abrir carrito de pedidos" /* Etiqueta accesible del botón */
            > {/* Fin del botón */}
              <svg /* Icono del carrito */
                xmlns="http://www.w3.org/2000/svg" /* Espacio de nombres SVG */
                viewBox="0 0 24 24" /* Define el área de dibujo */
                fill="none" /* Sin relleno en el icono */
                stroke="currentColor" /* Traza del color actual */
                strokeWidth="1.8" /* Grosor del trazo */
                className="h-5 w-5" /* Tamaño del icono */
              > {/* Fin del icono */}
                <path /* Dibuja el carrito */
                  strokeLinecap="round" /* Extremos redondeados del trazo */
                  strokeLinejoin="round" /* Uniones redondeadas del trazo */
                  d="M2.25 3h1.5l1.5 12.75h12l2.25-9H6" /* Trazos del carrito */
                /> {/* Cierra el trazo */}
                <circle cx="9" cy="20" r="1.3" /> {/* Rueda izquierda del carrito */}
                <circle cx="17.5" cy="20" r="1.3" /> {/* Rueda derecha del carrito */}
              </svg> {/* Cierra el icono */}
              {/* Insignia con el total de unidades (solo si hay productos) */}
              {cantidad > 0 && ( // Solo si hay unidades
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-leaf-600 px-1 text-[11px] font-bold text-white"> {/* Insignia contadora de unidades */}
                  {/* Total de unidades */}
                  {cantidad}
                {/* Cierra la insignia */}
                </span>
              )} {/* Fin de insignia condicional */}
            </button> {/* Cierra el botón */}
          </div> {/* Cierra las acciones */}
        </nav> {/* Cierra la navegación */}
      </header> {/* Cierra la cabecera */}

      {/* Drawer montado siempre: la animación de entrada/salida depende de `abierto` */}
      <CartDrawer abierto={carritoAbierto} onCerrar={() => setCarritoAbierto(false)} /> {/* Panel del carrito */}
    {/* Cierra el fragmento */}
    </>
  ) // Fin del retorno
} // Fin del componente
