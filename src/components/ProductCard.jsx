// Tarjeta de un plato dentro de la carta: imagen (emoji + gradiente),
// precio, descripción y botón "Agregar al pedido" con feedback momentáneo.
import { useState } from 'react' // Importa el hook useState
import { useCart } from '../hooks/useCart.js' // Importa el hook del carrito
import { obtenerImagenProducto } from '../utils/productImage.js' // Importa la utilidad de imágenes

// plato: objeto del catálogo (src/data/menu.js)
export default function ProductCard({ plato }) { // Define la tarjeta de un plato
  const { agregar } = useCart() // Obtiene la acción de agregar
  // Muestra "¡Agregado! ✓" durante 1.2 s después del clic.
  const [agregado, setAgregado] = useState(false) // Estado del aviso de agregado
  const [imagenSubidaFallida, setImagenSubidaFallida] = useState(false) // Controla fallo de imagen remota
  const [imagenLocalFallida, setImagenLocalFallida] = useState(false) // Controla fallo de imagen local
  const imagenLocal = obtenerImagenProducto(plato.nombre) // Busca imagen local del plato
  // Selecciona la imagen que se mostrará
  const imagen =
    plato.imagen_url && !imagenSubidaFallida ? plato.imagen_url : imagenLocal // Prefiere la remota si no falló

  function handleAgregar() { // Maneja el clic de agregar
    agregar(plato) // Añade el plato al carrito
    setAgregado(true) // Activa el aviso visual
    window.setTimeout(() => setAgregado(false), 1200) // Quita el aviso tras 1.2 s
  } // Fin de handleAgregar

  return ( // Devuelve la tarjeta
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-brand-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"> {/* Tarjeta del plato */}
      <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${plato.color}`}> {/* Área de imagen */}
        {imagen && !imagenLocalFallida ? ( // Muestra imagen disponible
          <img /* Imagen del plato */
            src={imagen} /* Fuente de la imagen */
            alt={plato.nombre} /* Texto alternativo de la imagen */
            loading="lazy" /* Carga diferida de la imagen */
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /* Ajusta y anima la imagen */
            /* Cambia la imagen si falla */
            onError={() => {
              /* Comprueba si falló la imagen remota */
              if (plato.imagen_url && !imagenSubidaFallida) {
                setImagenSubidaFallida(true) /* Marca fallo remoto */
              } else { /* Si no, usa la imagen local */
                setImagenLocalFallida(true) /* Marca fallo local */
              } /* Cierra el condicional */
            }} /* Cierra el manejador */
            /* Cierra la imagen */
          />
        ) : ( // Rama sin imagen
          <div className="grid h-full place-items-center text-6xl transition-transform duration-500 group-hover:scale-110"> {/* Emoji de respaldo */}
            {/* Emoji del plato */}
            {plato.emoji}
          {/* Cierra el emoji */}
          </div>
        )} {/* Fin de la imagen */}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-950/25 to-transparent" /> {/* Degradado inferior de la imagen */}

        {plato.etiqueta && ( // Muestra la etiqueta opcional
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-800 shadow-sm backdrop-blur"> {/* Etiqueta destacada del plato */}
            {/* Texto de la etiqueta */}
            {plato.etiqueta}
          {/* Cierra la etiqueta */}
          </span>
        )} {/* Fin de etiqueta condicional */}

        <span className="absolute bottom-3 right-3 rounded-full bg-brand-950/85 px-3 py-1.5 text-sm font-bold text-brand-50 shadow-lg backdrop-blur"> {/* Precio destacado del plato */}
          {/* Precio con dos decimales */}
          S/ {Number(plato.precio).toFixed(2)}
        </span> {/* Cierra el precio */}
      </div> {/* Cierra el área de imagen */}

      <div className="flex flex-1 flex-col p-5"> {/* Contenido de la tarjeta */}
        <span className="mb-2 w-fit rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700"> {/* Categoría del plato */}
          {/* Nombre de la categoría */}
          {plato.categoria}
        </span> {/* Cierra la categoría */}
        <h3 className="font-display text-xl font-bold leading-snug text-brand-900"> {/* Nombre del plato */}
          {/* Texto del nombre */}
          {plato.nombre}
        </h3> {/* Cierra el nombre */}
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-brand-700"> {/* Descripción del plato */}
          {/* Texto descriptivo del plato */}
          {plato.descripcion}
        </p> {/* Cierra la descripción */}

        <button /* Botón de agregar */
          type="button" /* Evita envío de formulario */
          onClick={handleAgregar} /* Agrega al hacer clic */
          aria-label={`Agregar ${plato.nombre} al pedido`} /* Etiqueta accesible del botón */
          /* Estilos según el estado */
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
            agregado // Comprueba si el plato ya está en el pedido.
              ? 'bg-leaf-600 text-white' // Estilo verde cuando está agregado.
              : 'bg-brand-600 text-brand-50 hover:bg-brand-700 active:scale-[0.98]' // Estilo para agregar el plato.
          }`}
        > {/* Fin del botón */}
          {agregado ? ( // Muestra la confirmación
            <> {/* Fragmento de confirmación */}
              <svg /* Icono de check */
                xmlns="http://www.w3.org/2000/svg" /* Espacio de nombres SVG */
                viewBox="0 0 24 24" /* Define el área de dibujo */
                fill="none" /* Sin relleno en el icono */
                stroke="currentColor" /* Traza del color actual */
                strokeWidth="2" /* Grosor del trazo */
                className="h-4 w-4" /* Tamaño del icono */
              > {/* Fin del icono */}
                <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" /> {/* Traza el check */}
              </svg> {/* Cierra el icono */}
              {/* Texto de confirmación */}
              ¡Agregado!
              {/* Cierra el fragmento */}
            </>
          ) : ( // Rama normal del botón
            <> {/* Fragmento del botón */}
              <svg /* Icono de suma */
                xmlns="http://www.w3.org/2000/svg" /* Espacio de nombres SVG */
                viewBox="0 0 24 24" /* Define el área de dibujo */
                fill="none" /* Sin relleno en el icono */
                stroke="currentColor" /* Traza del color actual */
                strokeWidth="2" /* Grosor del trazo */
                className="h-4 w-4" /* Tamaño del icono */
              > {/* Fin del icono */}
                <path strokeLinecap="round" d="M12 5v14M5 12h14" /> {/* Traza la cruz */}
              </svg> {/* Cierra el icono */}
              {/* Texto del botón */}
              Agregar al pedido
              {/* Cierra el fragmento */}
            </>
          )} {/* Fin del contenido del botón */}
        </button> {/* Cierra el botón */}
      </div> {/* Cierra el contenido */}
    {/* Cierra la tarjeta */}
    </article>
  ) // Fin del retorno
} // Fin del componente
