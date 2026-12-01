
import { useEffect, useMemo, useState } from 'react' // Importa hooks de React para la carta.
import { useLocation } from 'react-router-dom' // Importa el hook de ubicación de la ruta.
import ProductCard from '../components/ProductCard.jsx' // Importa la tarjeta de cada producto.
import { useCart } from '../hooks/useCart.js' // Importa el hook del carrito.

// Define emojis y colores por categoría.
const ESTILO_CATEGORIA = {
  Entradas: { emoji: '🥗', color: 'from-green-200 to-lime-100' }, // Estilo visual de las entradas.
  'Platos de fondo': { emoji: '🍲', color: 'from-orange-200 to-rose-100' }, // Estilo de los platos de fondo.
  Guisos: { emoji: '🥘', color: 'from-amber-200 to-orange-100' }, // Estilo de los guisos.
  Bebidas: { emoji: '🥤', color: 'from-purple-200 to-fuchsia-100' }, // Estilo de las bebidas.
  Postres: { emoji: '🍰', color: 'from-sky-200 to-blue-100' }, // Estilo de los postres.
} // Cierra el mapa de estilos.

function normalizarTexto(texto) { // Normaliza texto para comparar sin tildes.
  // Convierte el valor a cadena segura.
  return String(texto ?? '')
    .normalize('NFD') // Descompone los acentos en caracteres.
    .replace(/[\u0300-\u036f]/g, '') // Elimina las marcas de acento.
    .toLowerCase() // Convierte todo a minúsculas.
    .trim() // Quita espacios en los extremos.
} // Termina la normalización.

export default function Carta() { // Define la página de la carta digital.
  const location = useLocation() // Obtiene la ubicación actual de la ruta.
  const { setTableToken } = useCart() // Obtiene la función para fijar la mesa.
  const [categoria, setCategoria] = useState('Todos') // Controla la categoría seleccionada.
  const [busqueda, setBusqueda] = useState('') // Guarda el texto de búsqueda.
  const [productos, setProductos] = useState([]) // Guarda los productos cargados.
  const [categorias, setCategorias] = useState([]) // Guarda las categorías del menú.
  const [cargando, setCargando] = useState(true) // Indica si la carta está cargando.
  const [error, setError] = useState('') // Guarda el error de carga, si hay.
  const [mesaQr, setMesaQr] = useState(null) // Guarda la mesa validada por QR.
  const [errorQr, setErrorQr] = useState('') // Guarda el error del QR, si hay.

  useEffect(() => { // Valida la mesa del QR al cambiar la ruta.
    let active = true // Evita actualizar tras desmontar.
    // Lee el token de mesa de la URL.
    const token =
      new URLSearchParams(location.search).get('mesa') || // Busca el token en la consulta.
      new URLSearchParams(location.hash.slice(1)).get('mesa') // O en el fragmento de la URL.

    // Si no hay token, limpia la mesa.
    if (!token) {
      setTableToken(null) // Quita el token de mesa del carrito.
      setMesaQr(null) // Limpia la mesa mostrada.
      setErrorQr('') // Limpia el error del QR.
      // Devuelve la limpieza del efecto.
      return () => {
        active = false // Marca el efecto como inactivo.
      } // Cierra la limpieza.
    } // Cierra el bloque sin token.

    setTableToken(token) // Guarda el token en el carrito.
    setMesaQr(null) // Limpia la mesa anterior.
    setErrorQr('') // Limpia errores previos del QR.

    // Pide al servidor que valide el QR.
    fetch('/api/storefront/tables/resolve', {
      method: 'POST', // Usa el método POST.
      headers: { 'Content-Type': 'application/json' }, // Indica que envía JSON.
      body: JSON.stringify({ token }), // Envía el token como JSON.
    }) // Cierra la configuración de la petición.
      .then(async (response) => { // Procesa la respuesta de validación.
        const data = await response.json().catch(() => ({})) // Lee el JSON, o un objeto vacío.
        // Si falla, lanza un error.
        if (!response.ok) {
          throw new Error(data.message || 'No se pudo validar el QR de esta mesa.') // Informa del motivo del fallo.
        } // Cierra la comprobación de error.
        return data // Devuelve los datos de la mesa.
      }) // Cierra el primer then.
      .then((table) => { // Recibe la mesa validada.
        if (active) setMesaQr(table) // Muestra la mesa si sigue montado.
      }) // Cierra el segundo then.
      .catch((err) => { // Captura errores de la validación.
        // Solo informa si sigue montado.
        if (active) {
          setErrorQr(err.message || 'No se pudo validar el QR de esta mesa.') // Guarda el error del QR.
        } // Cierra la condición activa.
      }) // Cierra el bloque catch.

    return () => { // Devuelve la limpieza del efecto.
      active = false // Invalida actualizaciones pendientes.
    } // Cierra la limpieza.
  }, [location.hash, location.search, setTableToken]) // Se ejecuta al cambiar la URL.

  async function cargarCarta() { // Carga los productos desde la API.
    setCargando(true) // Activa el estado de carga.
    setError('') // Limpia errores anteriores.

    try { // Prepara el bloque de carga segura.
      const respuesta = await fetch('/api/storefront/products') // Pide el menú al servidor.

      // Si la respuesta falla, lanza error.
      if (!respuesta.ok) {
        throw new Error('No se pudo consultar el menú.') // Informa que no se pudo consultar.
      } // Cierra la comprobación de respuesta.

      const datos = await respuesta.json() // Lee los datos JSON del menú.

      const productosAdaptados = (datos.products ?? []).map((producto) => { // Adapta cada producto para la vista.
        // Busca el estilo de su categoría.
        const estilo = ESTILO_CATEGORIA[producto.categoria] ?? {
          emoji: '🍽️', // Emoji por defecto si no hay estilo.
          color: 'from-amber-200 to-yellow-100', // Color por defecto del producto.
        } // Cierra el estilo alternativo.

        // Devuelve el producto adaptado.
        return {
          id: producto.id, // Copia el identificador.
          nombre: producto.nombre, // Copia el nombre.
          descripcion: producto.descripcion ?? '', // Copia la descripción o vacío.
          categoria: producto.categoria, // Copia la categoría.
          precio: Number(producto.precio), // Convierte el precio a número.
          imagen_url: producto.imagen_url ?? null, // Copia la imagen o nulo.
          emoji: estilo.emoji, // Asigna el emoji del estilo.
          color: estilo.color, // Asigna el color del estilo.
          etiqueta: producto.destacado ? 'Destacado' : '', // Marca destacados con etiqueta.
        } // Cierra el producto adaptado.
      }) // Cierra el mapeo de productos.

      setProductos(productosAdaptados) // Guarda los productos adaptados.
      setCategorias((datos.categories ?? []).map((item) => item.nombre)) // Guarda los nombres de categorías.
    } catch (err) { // Captura fallos al cargar la carta.
      setError(err.message || 'Ocurrió un error al cargar la carta.') // Muestra el error de carga.
    } finally { // Se ejecuta siempre al terminar.
      setCargando(false) // Desactiva el estado de carga.
    } // Cierra el bloque try/catch.
  } // Termina cargarCarta.

  useEffect(() => { // Carga la carta al montar.
    cargarCarta() // Inicia la carga inicial.
  }, []) // Ejecuta una sola vez.

  const categoriasDisponibles = useMemo(() => { // Calcula las categorías disponibles.
    const nombres = new Set(productos.map((plato) => plato.categoria)) // Obtiene categorías únicas de los platos.
    // Crea un mapa por texto normalizado.
    const porNombre = new Map(
      [...nombres].map((nombre) => [normalizarTexto(nombre), nombre]), // Asocia texto normalizado al nombre.
    ) // Cierra la creación del mapa.
    const orden = categorias.length ? categorias : [...nombres] // Usa el orden de la API o el encontrado.

    // Devuelve las categorías ordenadas.
    return orden
      .map((nombre) => porNombre.get(normalizarTexto(nombre))) // Busca el nombre real normalizado.
      .filter(Boolean) // Descarta categorías inexistentes.
  }, [productos, categorias]) // Recalcula al cambiar productos.

  const opcionesCategoria = ['Todos', ...categoriasDisponibles] // Añade la opción Todos al inicio.

  const platosFiltrados = useMemo(() => { // Calcula los platos filtrados.
    const terminos = normalizarTexto(busqueda).split(/\s+/).filter(Boolean) // Divide la búsqueda en términos.

    return productos.filter((plato) => { // Filtra los productos visibles.
      // Comprueba la categoría elegida.
      const coincideCategoria =
        categoria === 'Todos' || plato.categoria === categoria // Coincide si es Todos o la misma.

      // Campos donde se buscará el texto.
      const campos = [
        normalizarTexto(plato.nombre), // Texto normalizado del nombre.
        normalizarTexto(plato.descripcion), // Texto normalizado de la descripción.
        normalizarTexto(plato.categoria), // Texto normalizado de la categoría.
      ] // Cierra la lista de campos.
      // Comprueba que todos los términos coincidan.
      const coincideBusqueda =
        terminos.length === 0 || // Sin términos, todo coincide.
        terminos.every((termino) => // Cada término debe encontrarse.
          campos.some((campo) => campo.includes(termino)), // En al menos uno de los campos.
        ) // Cierra la comprobación de términos.

      return coincideCategoria && coincideBusqueda // Exige categoría y búsqueda válidas.
    }) // Cierra el filtro de productos.
  }, [productos, categoria, busqueda]) // Recalcula al cambiar filtros.

  return ( // Devuelve la interfaz de la carta.
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">{/* Contenedor principal de la carta. */}
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">{/* Cabecera con el título. */}
        <div>{/* Grupo del título. */}
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{/* Subtítulo de la marca. */}
            {/* Texto del subtítulo. */}
            Sabor Arequipeño
          </p>{/* Cierra el subtítulo. */}
          <h1 className="mt-2 font-display text-4xl font-bold text-brand-950 sm:text-5xl">{/* Título principal de la carta. */}
            {/* Texto del título. */}
            Carta Digital
          </h1>{/* Cierra el título. */}
        </div>{/* Cierra el grupo del título. */}
      </header>{/* Cierra la cabecera. */}

      {mesaQr && ( // Muestra la mesa si viene del QR.
        // Párrafo con el número de mesa.
        <p className="mb-6 rounded-2xl border border-leaf-200 bg-leaf-50 px-5 py-3 text-sm font-semibold text-leaf-800">
          {/* Muestra número y zona de la mesa. */}
          Carta de la mesa {mesaQr.numero}{mesaQr.zona ? ` · ${mesaQr.zona}` : ''}
        </p> // Cierra el aviso de mesa.
      )}{/* Cierra el aviso de mesa. */}
      {errorQr && ( // Muestra el error del QR si hay.
        // Muestra el error y el aviso al usuario.
        <p className="mb-6 rounded-2xl border border-red-200 bg-white px-5 py-3 text-sm text-red-700" role="alert">
          {/* Texto del error del QR. */}
          {errorQr} El pedido no se asociará a otra mesa automáticamente.
        </p> // Cierra el aviso de error.
      )}{/* Cierra el bloque de error QR. */}

      {/* Sección de filtros de la carta. */}
      <section
        /* Etiqueta accesible de filtros. */
        aria-label="Filtros de la carta"
        /* Clases de la sección de filtros. */
        className="mb-8 rounded-3xl border border-brand-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5"
      >{/* Cierra la apertura de filtros. */}
        <div className="relative">{/* Contenedor del buscador. */}
          <label className="sr-only" htmlFor="buscar-plato">{/* Etiqueta oculta del buscador. */}
            {/* Texto de la etiqueta accesible. */}
            Buscar plato
          </label>{/* Cierra la etiqueta. */}
          {/* Icono de lupa. */}
          <svg
            /* Espacio de nombres SVG. */
            xmlns="http://www.w3.org/2000/svg"
            /* Define el área de dibujo. */
            viewBox="0 0 24 24"
            /* Sin relleno en el icono. */
            fill="none"
            /* Trazo del color actual. */
            stroke="currentColor"
            /* Grosor del trazo. */
            strokeWidth="2"
            /* Clases de posición de la lupa. */
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-500"
          >{/* Cierra la apertura del SVG. */}
            <circle cx="11" cy="11" r="7" />{/* Dibuja el círculo de la lupa. */}
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />{/* Dibuja el mango de la lupa. */}
          </svg>{/* Cierra la lupa. */}
          {/* Campo de búsqueda. */}
          <input
            /* Identifica el campo de búsqueda. */
            id="buscar-plato"
            /* Define el tipo de búsqueda. */
            type="search"
            /* Muestra el texto buscado. */
            value={busqueda}
            /* Actualiza la búsqueda al escribir. */
            onChange={(event) => setBusqueda(event.target.value)}
            /* Texto de ayuda del buscador. */
            placeholder="Buscar por plato, categoría o ingrediente…"
            /* Clases del campo de búsqueda. */
            className="w-full rounded-2xl border border-brand-300 bg-white py-3.5 pl-12 pr-12 text-sm text-brand-900 outline-none transition placeholder:text-brand-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-200"
          />{/* Cierra el buscador. */}
          {busqueda && ( // Muestra el botón de limpiar.
            // Botón para borrar la búsqueda.
            <button
              /* Define el tipo de botón. */
              type="button"
              /* Vacía la búsqueda al hacer clic. */
              onClick={() => setBusqueda('')}
              /* Etiqueta accesible de limpieza. */
              aria-label="Limpiar búsqueda"
              /* Clases del botón de limpiar. */
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-brand-500 transition hover:bg-brand-100 hover:text-brand-800"
            >{/* Cierra la apertura del botón. */}
              {/* Icono de la equis. */}
              <svg
                /* Espacio de nombres SVG. */
                xmlns="http://www.w3.org/2000/svg"
                /* Define el área de dibujo. */
                viewBox="0 0 24 24"
                /* Sin relleno en el icono. */
                fill="none"
                /* Trazo del color actual. */
                stroke="currentColor"
                /* Grosor del trazo. */
                strokeWidth="2"
                /* Tamaño del icono. */
                className="h-4 w-4"
              >{/* Cierra la apertura del SVG. */}
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />{/* Dibuja la equis de cierre. */}
              </svg>{/* Cierra la equis. */}
            </button> // Cierra el botón de limpiar.
          )}{/* Cierra el botón de limpiar. */}
        </div>{/* Cierra el contenedor del buscador. */}

        {/* Contenedor de categorías. */}
        <div
          /* Clases de la lista de categorías. */
          className="mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-2"
          /* Define el grupo de botones. */
          role="group"
          /* Etiqueta accesible del grupo. */
          aria-label="Categorías de la carta"
        >{/* Cierra la apertura del grupo. */}
          {opcionesCategoria.map((opcion) => { // Recorre las opciones de categoría.
            const activa = categoria === opcion // Comprueba si está seleccionada.
            return ( // Devuelve el botón de la opción.
              // Botón para elegir la categoría.
              <button
                /* Clave única por opción. */
                key={opcion}
                /* Define el tipo de botón. */
                type="button"
                /* Indica si está pulsado. */
                aria-pressed={activa}
                /* Selecciona la categoría al clic. */
                onClick={() => setCategoria(opcion)}
                /* Clases del botón de categoría. */
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
                  activa // Comprueba si esta categoría está seleccionada.
                    ? 'border-brand-600 bg-brand-600 text-brand-50 shadow' // Estilo de la categoría activa.
                    : 'border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-400 hover:bg-brand-100' // Estilo de la categoría inactiva.
                }`} /* Cierra las clases de categoría. */
              >{/* Cierra la apertura del botón. */}
                {opcion}{/* Muestra el nombre de la opción. */}
              </button> // Cierra el botón de categoría.
            ) // Cierra el retorno del botón.
          })}{/* Cierra el mapa de categorías. */}
        </div>{/* Cierra el grupo de categorías. */}
      </section>{/* Cierra la sección de filtros. */}

      {cargando ? ( // Muestra esqueletos si está cargando.
        // Rejilla de tarjetas de carga.
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, indice) => ( // Crea seis tarjetas de esqueleto.
            // Tarjeta de carga temporal.
            <div
              /* Clave por índice del esqueleto. */
              key={indice}
              /* Clases animadas del esqueleto. */
              className="animate-pulse overflow-hidden rounded-3xl border border-brand-200 bg-white"
            >{/* Cierra la apertura del esqueleto. */}
              <div className="h-48 bg-brand-100" />{/* Espacio de la imagen. */}
              <div className="space-y-3 p-5">{/* Bloque de líneas de texto. */}
                <div className="h-4 w-2/3 rounded bg-brand-100" />{/* Esqueleto del título. */}
                <div className="h-3 w-1/3 rounded bg-brand-100" />{/* Esqueleto de la categoría. */}
                <div className="h-3 w-full rounded bg-brand-100" />{/* Esqueleto de una línea. */}
                <div className="h-3 w-4/5 rounded bg-brand-100" />{/* Esqueleto de otra línea. */}
                <div className="h-10 rounded-full bg-brand-100" />{/* Esqueleto del botón. */}
              </div>{/* Cierra el bloque de texto. */}
            </div> // Cierra la tarjeta de esqueleto.
          ))}{/* Cierra los esqueletos. */}
        </div> // Cierra la rejilla de carga.
      ) : error ? ( // Si hay error, muestra mensaje.
        // Panel de error de carga.
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
          {/* Título del error. */}
          <p className="font-display text-xl font-bold text-brand-900">
            {/* Texto del error. */}
            No pudimos cargar la carta
          </p>{/* Cierra el título del error. */}
          <p className="mt-2 text-sm text-brand-600">{error}</p>{/* Muestra el detalle del error. */}
          {/* Botón para reintentar. */}
          <button
            /* Define el tipo de botón. */
            type="button"
            /* Reintenta la carga al clic. */
            onClick={cargarCarta}
            /* Clases del botón de reintento. */
            className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-brand-50 transition hover:bg-brand-700"
          >{/* Cierra la apertura del botón. */}
            {/* Texto del botón. */}
            Intentar nuevamente
          </button>{/* Cierra el botón de reintento. */}
        </div> // Cierra el panel de error.
      ) : ( // Si no, muestra los platos.
        <>{/* Inicia el fragmento de platos. */}
          {platosFiltrados.length === 0 ? ( // Si no hay platos, muestra aviso.
            // Panel de sin resultados.
            <div className="rounded-3xl border border-dashed border-brand-300 bg-white/60 py-16 text-center">
              {/* Lupa de sin resultados. */}
              <p className="text-4xl">🔎</p>
              <p className="mt-3 font-display text-xl font-bold text-brand-900">{/* Título de sin resultados. */}
                {/* Texto del aviso. */}
                No encontramos ese plato
              </p>{/* Cierra el título. */}
              <p className="mt-1 text-sm text-brand-600">{/* Explicación del aviso. */}
                {/* Consejo para el usuario. */}
                Prueba con otra búsqueda o cambia de categoría.
              </p>{/* Cierra el consejo. */}
              {/* Botón para ver toda la carta. */}
              <button
                /* Define el tipo de botón. */
                type="button"
                /* Restablece filtros al clic. */
                onClick={() => {
                  setCategoria('Todos') // Selecciona todas las categorías.
                  setBusqueda('') // Borra la búsqueda.
                }} /* Termina el manejador. */
                /* Clases del botón de ver todo. */
                className="mt-5 rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-brand-50 transition hover:bg-brand-700"
              >{/* Cierra la apertura del botón. */}
                {/* Texto del botón. */}
                Ver toda la carta
              </button>{/* Cierra el botón de ver todo. */}
            </div> // Cierra el panel sin resultados.
          ) : ( // Si hay platos, muestra la rejilla.
            // Rejilla de tarjetas de platos.
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {platosFiltrados.map((plato) => ( // Recorre cada plato filtrado.
                <ProductCard key={plato.id} plato={plato} /> // Renderiza la tarjeta del plato.
              ))}{/* Cierra el mapa de platos. */}
            </div> // Cierra la rejilla de platos.
          )}{/* Cierra el bloque de platos. */}
        </> // Cierra el fragmento de platos.
      )}{/* Cierra el condicional principal. */}
    {/* Cierra el contenedor principal. */}
    </div>
  ) // Cierra el retorno de la carta.
} // Termina el componente Carta.

