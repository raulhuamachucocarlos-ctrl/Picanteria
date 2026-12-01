// Panel lateral (drawer) del carrito: lista de productos, control de cantidades,
// total y accesos al checkout. Se desliza desde la derecha y se cierra
// con clic en el fondo o con la tecla Escape.
import { useEffect } from 'react' // Importa el hook useEffect
import { useNavigate } from 'react-router-dom' // Importa el hook de navegación
import { useCart } from '../hooks/useCart.js' // Importa el hook del carrito
import { obtenerImagenProducto } from '../utils/productImage.js' // Importa la utilidad de imágenes

// abierto: controla la animación | onCerrar: callback del padre (Navbar).
export default function CartDrawer({ abierto, onCerrar }) { // Define el componente del drawer
  const { items, total, agregar, quitar, eliminar, vaciar } = useCart() // Obtiene datos y acciones del carrito
  const navigate = useNavigate() // Prepara la navegación entre rutas

  // Escape cierra el drawer mientras esté abierto (con su limpieza al desmontar).
  useEffect(() => { // Registra el efecto de la tecla Escape
    if (!abierto) return undefined // Sale si el drawer está cerrado
    const onKey = (event) => { // Define el manejador de teclado
      if (event.key === 'Escape') onCerrar() // Cierra al pulsar Escape
    } // Cierra el manejador de teclado
    document.addEventListener('keydown', onKey) // Escucha los eventos de teclado
    return () => document.removeEventListener('keydown', onKey) // Limpia el listener al desmontar
  }, [abierto, onCerrar]) // Repite el efecto si cambian dependencias

  // Cierra el drawer y navega; siempre en ese orden para evitar parpadeos.
  function irACheckout() { // Define la acción de ir a pagar
    onCerrar() // Cierra el drawer antes de navegar
    navigate('/checkout') // Navega a la página de pago
  } // Fin de irACheckout

  function irACarta() { // Define la acción de ver la carta
    onCerrar() // Cierra el drawer antes de navegar
    navigate('/') // Navega a la página principal
  } // Fin de irACarta

  return ( // Devuelve la interfaz del drawer
    <div /* Contenedor fijo del drawer */
      /* Clases según si está abierto */
      className={`fixed inset-0 z-50 ${abierto ? '' : 'pointer-events-none'}`}
      aria-hidden={!abierto} /* Oculta el panel del árbol */
    > {/* Fin de la etiqueta contenedora */}
      {/* Capa semitransparente de fondo: al hacer clic se cierra el carrito */}
      <div /* Capa semitransparente de fondo */
        onClick={onCerrar} /* Cierra al hacer clic */
        /* Clases de opacidad según apertura */
        className={`absolute inset-0 bg-brand-950/40 backdrop-blur-sm transition-opacity duration-300 ${
          abierto ? 'opacity-100' : 'opacity-0' // Muestra el fondo solo con el carrito abierto.
        }`}
      /> {/* Cierra la capa de fondo */}

      {/* Panel lateral: translate-x-full lo mantiene fuera de pantalla al cerrar */}
      <aside /* Panel lateral del carrito */
        role="dialog" /* Define el panel como diálogo */
        aria-label="Carrito de pedidos" /* Etiqueta accesible del diálogo */
        /* Clases de deslizamiento del panel */
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-brand-50 shadow-2xl transition-transform duration-300 ${
          abierto ? 'translate-x-0' : 'translate-x-full' // Desliza el panel dentro o fuera de pantalla.
        }`}
      > {/* Fin de la etiqueta del panel */}
        <div className="flex items-center justify-between border-b border-brand-200 px-5 py-4"> {/* Cabecera del carrito */}
          <div> {/* Agrupa título y subtítulo */}
            <h2 className="font-display text-xl font-bold text-brand-900"> {/* Título del pedido */}
              {/* Texto del título */}
              Tu pedido
            </h2> {/* Cierra el título */}
            <p className="text-sm text-brand-600"> {/* Subtítulo con conteo */}
              {items.length === 0 // Comprueba si está vacío
                ? 'Aún no agregaste nada' // Texto sin productos
                : `${items.length} producto(s) en el carrito`} {/* Cantidad de productos */}
            </p> {/* Cierra el subtítulo */}
          </div> {/* Cierra el grupo de texto */}
          <button /* Botón para cerrar */
            type="button" /* Evita envío de formulario */
            onClick={onCerrar} /* Cierra el carrito */
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-200 text-brand-900 transition hover:bg-brand-300" /* Estilos del botón */
            aria-label="Cerrar carrito" /* Etiqueta accesible del botón */
          > {/* Fin del botón de cierre */}
            <svg /* Icono de cierre */
              xmlns="http://www.w3.org/2000/svg" /* Espacio de nombres SVG */
              viewBox="0 0 24 24" /* Define el área de dibujo */
              fill="none" /* Sin relleno en el icono */
              stroke="currentColor" /* Traza del color actual */
              strokeWidth="2" /* Grosor del trazo */
              className="h-5 w-5" /* Tamaño del icono */
            > {/* Fin del icono */}
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> {/* Traza la equis */}
            </svg> {/* Cierra el icono */}
          </button> {/* Cierra el botón */}
        </div> {/* Cierra la cabecera */}

        {/* Estado vacío: invita a volver a la carta */}
        <div className="flex-1 overflow-y-auto px-5 py-4"> {/* Zona desplazable del carrito */}
          {items.length === 0 ? ( // Evalúa si no hay productos
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center"> {/* Estado vacío del carrito */}
              <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-200 text-3xl"> {/* Icono decorativo del plato */}
                {/* Emoji del plato */}
                🍽️
              </span> {/* Cierra el icono */}
              <p className="max-w-xs text-sm text-brand-700"> {/* Mensaje de carrito vacío */}
                {/* Texto invitando a elegir platos */}
                Tu carrito está vacío. Pasea por el menú y agrega tus platos
                favoritos.
              </p> {/* Cierra el mensaje */}
              <button /* Botón de la carta */
                type="button" /* Evita envío de formulario */
                onClick={irACarta} /* Navega a la carta */
                className="mt-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-brand-50 transition hover:bg-brand-700" /* Estilos del botón */
              > {/* Fin del botón */}
                {/* Texto del botón */}
                Ver la carta
              </button> {/* Cierra el botón */}
            {/* Cierra el estado vacío */}
            </div>
          ) : ( // Rama con productos
            // Listado de productos con selector de cantidad por unidad
            <ul className="flex flex-col gap-3"> {/* Lista de productos */}
              {items.map((item) => ( // Recorre cada producto
                <li /* Fila de un producto */
                  key={item.id} /* Clave única por id */
                  className="flex gap-3 rounded-2xl border border-brand-200 bg-white p-3" /* Estilos de la fila */
                > {/* Fin de la etiqueta del producto */}
                  <div /* Miniatura del producto */
                    /* Fondo con el color del plato */
                    className={`relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br ${item.color} text-2xl`}
                  > {/* Cierra la miniatura */}
                    <span aria-hidden="true">{item.emoji}</span> {/* Emoji de respaldo */}
                    {(item.imagen_url || obtenerImagenProducto(item.nombre)) && ( // Muestra imagen si existe
                      <img /* Imagen del producto */
                        src={item.imagen_url || obtenerImagenProducto(item.nombre)} /* URL de la imagen */
                        alt="" /* Texto alternativo vacío */
                        aria-hidden="true" /* Imagen decorativa de respaldo */
                        /* Maneja error de carga */
                        onError={(event) => {
                          event.currentTarget.style.display = 'none' /* Oculta la imagen */
                        }} /* Cierra el manejador */
                        className="absolute inset-0 h-full w-full object-cover" /* Cubre la miniatura */
                        /* Cierra la imagen */
                      />
                    )} {/* Fin de imagen condicional */}
                  </div> {/* Cierra la miniatura */}
                  <div className="min-w-0 flex-1"> {/* Datos del producto */}
                    <div className="flex items-start justify-between gap-2"> {/* Nombre y botón quitar */}
                      <p className="truncate text-sm font-semibold text-brand-900"> {/* Nombre del plato */}
                        {item.nombre} {/* Texto del nombre */}
                      </p> {/* Cierra el nombre */}
                      <button /* Quita el producto */
                        type="button" /* Evita envío de formulario */
                        onClick={() => eliminar(item.id)} /* Elimina del carrito */
                        className="text-xs text-brand-500 transition hover:text-red-600" /* Estilos del botón */
                        aria-label={`Eliminar ${item.nombre}`} /* Etiqueta accesible del botón */
                      > {/* Fin del botón quitar */}
                        {/* Texto del botón */}
                        Quitar
                      </button> {/* Cierra el botón */}
                    </div> {/* Cierra nombre y quitar */}
                    <p className="text-xs text-brand-600"> {/* Precio unitario del plato */}
                      {/* Precio por unidad */}
                      S/ {item.precio.toFixed(2)} c/u
                    </p> {/* Cierra el precio */}
                    <div className="mt-2 flex items-center justify-between"> {/* Cantidad y subtotal */}
                      <div className="flex items-center gap-2"> {/* Controles de cantidad */}
                        <button /* Resta una unidad */
                          type="button" /* Evita envío de formulario */
                          onClick={() => quitar(item.id)} /* Quita una unidad */
                          className="grid h-7 w-7 place-items-center rounded-full bg-brand-200 text-brand-900 transition hover:bg-brand-300" /* Estilos del botón */
                          aria-label={`Quitar una unidad de ${item.nombre}`} /* Etiqueta accesible del botón */
                        > {/* Fin del botón restar */}
                          {/* Signo menos de la resta */}
                          −
                        </button> {/* Cierra el botón */}
                        <span className="w-6 text-center text-sm font-semibold"> {/* Muestra la cantidad */}
                          {item.cantidad} {/* Unidades elegidas del plato */}
                        </span> {/* Cierra la cantidad */}
                        <button /* Suma una unidad */
                          type="button" /* Evita envío de formulario */
                          onClick={() => agregar(item)} /* Agrega una unidad */
                          className="grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-brand-50 transition hover:bg-brand-700" /* Estilos del botón */
                          aria-label={`Agregar una unidad de ${item.nombre}`} /* Etiqueta accesible del botón */
                        > {/* Fin del botón sumar */}
                          {/* Signo más de la suma */}
                          +
                        </button> {/* Cierra el botón */}
                      </div> {/* Cierra los controles */}
                      <span className="text-sm font-bold text-brand-900"> {/* Subtotal del producto */}
                        {/* Precio por la cantidad */}
                        S/ {(item.precio * item.cantidad).toFixed(2)}
                      </span> {/* Cierra el subtotal */}
                    </div> {/* Cierra cantidad y subtotal */}
                  </div> {/* Cierra los datos */}
                {/* Cierra el producto */}
                </li>
              ))} {/* Cierra la lista mapeada */}
            {/* Cierra la lista */}
            </ul>
          )} {/* Fin del contenido condicional */}
        </div> {/* Cierra la zona desplazable */}

        {/* Resumen (solo con productos): total y acciones de pago */}
        {items.length > 0 && ( // Solo si hay productos
          <div className="border-t border-brand-200 bg-white px-5 py-4"> {/* Resumen del pedido */}
            <div className="mb-3 flex items-center justify-between"> {/* Fila del total */}
              <span className="text-sm text-brand-700">Total</span> {/* Etiqueta del total general */}
              <span className="font-display text-2xl font-bold text-brand-900"> {/* Importe total del pedido */}
                {/* Monto con dos decimales */}
                S/ {total.toFixed(2)}
              </span> {/* Cierra el importe */}
            </div> {/* Cierra la fila */}
            <button /* Botón de pago */
              type="button" /* Evita envío de formulario */
              onClick={irACheckout} /* Navega al pago */
              className="w-full rounded-full bg-leaf-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-leaf-700" /* Estilos del botón */
            > {/* Fin del botón pagar */}
              {/* Texto del botón */}
              Ir a pagar
            </button> {/* Cierra el botón */}
            <button /* Vacía el carrito */
              type="button" /* Evita envío de formulario */
              onClick={vaciar} /* Elimina todos los productos */
              className="mt-2 w-full rounded-full px-6 py-2 text-xs font-semibold text-brand-600 transition hover:text-red-600" /* Estilos del botón */
            > {/* Fin del botón vaciar */}
              {/* Texto del botón */}
              Vaciar carrito
            </button> {/* Cierra el botón */}
          {/* Cierra el resumen */}
          </div>
        )} {/* Fin del resumen condicional */}
      </aside> {/* Cierra el panel */}
    {/* Cierra el contenedor */}
    </div>
  ) // Fin del retorno
} // Fin del componente
