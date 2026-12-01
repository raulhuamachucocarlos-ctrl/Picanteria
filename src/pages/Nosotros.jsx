// Página institucional (ruta "/nosotros"): historia, valores y línea de tiempo.
import { Link } from 'react-router-dom' // Importa el componente de enlace.

// Tarjetas de los valores del restaurante.
const VALORES = [ // Define la lista de valores de la picantería.
  { // Inicia el valor de la tradición.
    icono: '🏡', // Muestra el icono de tradición.
    titulo: 'Tradición', // Establece el título del valor.
    texto: 'Seguimos las recetas que la abuela Chela escribió a mano.', // Explica las recetas heredadas.
  }, // Cierra el valor de la tradición.
  { // Inicia el valor de la familia.
    icono: '🤝', // Muestra el icono de familia.
    titulo: 'Familia', // Establece el título del valor.
    texto: 'Somos un negocio familiar que atiende como en casa.', // Describe el trato familiar.
  }, // Cierra el valor de la familia.
  { // Inicia el valor de la sostenibilidad.
    icono: '🌱', // Muestra el icono de sostenibilidad.
    titulo: 'Sostenibilidad', // Establece el título del valor.
    texto: 'Compramos a agricultores y productores de la región.', // Explica la compra local.
  }, // Cierra el valor de la sostenibilidad.
] // Termina la lista de valores.

// Hitos ordenados cronológicamente de la línea de tiempo.
const HITOS = [ // Define los hitos de la historia.
  { // Inicia el hito de fundación.
    anio: '1985', // Indica el año de fundación.
    titulo: 'Nace la picantería', // Establece el título del hito.
    texto: 'La abuela Chela abre una pequeña picantería en el corazón de Arequipa.', // Narra la apertura del local.
  }, // Cierra el hito de fundación.
  { // Inicia el hito de la segunda generación.
    anio: '2003', // Indica el año del relevo.
    titulo: 'Segunda generación', // Establece el título del hito.
    texto: 'Sus hijos toman la posta y amplían la cocina sin cambiar el sabor.', // Narra la ampliación de la cocina.
  }, // Cierra el hito de la segunda generación.
  { // Inicia el hito de los pedidos en línea.
    anio: '2020', // Indica el año del servicio en línea.
    titulo: 'Pedidos en línea', // Establece el título del hito.
    texto: 'Llevamos el sabor arequipeño a la puerta de tu casa.', // Narra el servicio a domicilio.
  }, // Cierra el hito de los pedidos en línea.
] // Termina la lista de hitos.

export default function Nosotros() { // Exporta la página institucional.
  return ( // Devuelve la interfaz de la página.
    <div className="mx-auto max-w-6xl px-4 py-12">{/* Contenedor principal con márgenes. */}
      <header className="mx-auto max-w-2xl text-center">{/* Encabezado centrado de la página. */}
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{/* Etiqueta superior en mayúsculas. */}
          {/* Texto de la etiqueta superior. */}
          Nuestra historia
        </p>{/* Cierra la etiqueta superior. */}
        <h1 className="mt-2 font-display text-4xl font-bold text-brand-950 sm:text-5xl">{/* Título principal de la página. */}
          {/* Texto del título principal. */}
          Tres generaciones de sabor
        </h1>{/* Cierra el título principal. */}
        <p className="mt-4 text-brand-700">{/* Párrafo de presentación. */}
          {/* Presenta la cocina y la herencia familiar. */}
          Desde 1985 cocinamos con leña, ollas de barro y el sazón
          arequipeño que se hereda en familia.
        </p>{/* Cierra el párrafo de presentación. */}
      </header>{/* Cierra el encabezado. */}

      {/* Sección 1: la receta de la abuela */}
      <section className="mt-12 grid items-center gap-8 rounded-[2rem] border border-brand-200 bg-white p-6 sm:p-10 lg:grid-cols-2">{/* Sección de la receta. */}
        <div className="grid grid-cols-2 gap-4">{/* Cuadrícula de imágenes decorativas. */}
          <div className="col-span-2 grid h-40 place-items-center rounded-2xl bg-gradient-to-br from-brand-200 to-brand-100 text-7xl">{/* Recuadro de la abuela. */}
            {/* Icono de la abuela. */}
            👵
          </div>{/* Cierra el recuadro de la abuela. */}
          <div className="grid h-32 place-items-center rounded-2xl bg-gradient-to-br from-amber-200 to-yellow-100 text-5xl">{/* Recuadro de la olla. */}
            {/* Icono de la olla. */}
            🥘
          </div>{/* Cierra el recuadro de la olla. */}
          <div className="grid h-32 place-items-center rounded-2xl bg-gradient-to-br from-green-200 to-lime-100 text-5xl">{/* Recuadro de las hierbas. */}
            {/* Icono de las hierbas. */}
            🌿
          </div>{/* Cierra el recuadro de las hierbas. */}
        </div>{/* Cierra la cuadrícula de imágenes. */}
        <div>{/* Textos de la sección. */}
          <h2 className="font-display text-2xl font-bold text-brand-950">{/* Título de la receta. */}
            {/* Texto del título de la receta. */}
            La receta no se cambia
          </h2>{/* Cierra el título de la receta. */}
          <p className="mt-3 text-brand-700">{/* Origen de la receta. */}
            {/* Narra el inicio y la continuidad de la receta. */}
            Todo empezó con una olla de barro y una receta de rocoto relleno
            heredada de la abuela. Hoy preparamos los mismos platos, con los
            mismos tiempos y el mismo cariño.
          </p>{/* Cierra el párrafo del origen. */}
          <p className="mt-3 text-brand-700">{/* Presentación del equipo. */}
            {/* Describe a las cocineras y cocineros. */}
            Nuestro equipo está formado por cocineras y cocineros arequipeños
            que crecieron con el aroma del adobo y la chicha de jora.
          </p>{/* Cierra el párrafo del equipo. */}
          {/* Enlace hacia la carta. */}
          <Link
            to="/" /* Ruta de destino del enlace. */
            className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-brand-50 transition hover:bg-brand-700" /* Estilos del enlace. */
          >{/* Inicia el contenido del enlace. */}
            {/* Texto del enlace. */}
            Ver la carta
          </Link>{/* Cierra el enlace. */}
        </div>{/* Cierra los textos de la sección. */}
      </section>{/* Cierra la sección de la receta. */}

      {/* Sección 2: valores */}
      <section className="mt-12">{/* Sección de los valores. */}
        <div className="grid gap-6 sm:grid-cols-3">{/* Cuadrícula de tarjetas de valores. */}
          {/* Recorre cada valor de la lista. */}
          {VALORES.map((valor) => (
            /* Tarjeta individual del valor. */
            <div
              key={valor.titulo} /* Clave única por título. */
              className="rounded-3xl border border-brand-200 bg-white p-6" /* Estilos de la tarjeta. */
            >{/* Inicia el contenido de la tarjeta. */}
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-3xl">{/* Contenedor del icono. */}
                {valor.icono}{/* Icono del valor. */}
              </span>{/* Cierra el icono. */}
              <h3 className="mt-4 font-display text-xl font-bold text-brand-900">{/* Título del valor. */}
                {valor.titulo}{/* Nombre del valor. */}
              </h3>{/* Cierra el título. */}
              <p className="mt-2 text-sm leading-relaxed text-brand-700">{/* Descripción del valor. */}
                {valor.texto}{/* Texto descriptivo. */}
              </p>{/* Cierra la descripción. */}
            </div>/* Cierra la tarjeta del valor. */
          ))}{/* Cierra el mapa de valores. */}
        </div>{/* Cierra la cuadrícula de valores. */}
      </section>{/* Cierra la sección de valores. */}

      {/* Sección 3: línea de tiempo */}
      <section className="mt-12 rounded-[2rem] bg-brand-950 p-6 text-brand-50 sm:p-10">{/* Sección de la línea de tiempo. */}
        <h2 className="font-display text-2xl font-bold">Nuestro camino</h2>{/* Título de la línea de tiempo. */}
        <div className="mt-6 grid gap-6 sm:grid-cols-3">{/* Cuadrícula de hitos. */}
          {/* Recorre cada hito de la historia. */}
          {HITOS.map((hito) => (
            <div key={hito.anio} className="relative border-l-2 border-brand-700 pl-4">{/* Tarjeta del hito. */}
              <p className="font-display text-3xl font-bold text-brand-300">{/* Año del hito. */}
                {hito.anio}{/* Año mostrado. */}
              </p>{/* Cierra el año. */}
              <h3 className="mt-1 font-semibold text-brand-50">{hito.titulo}</h3>{/* Título del hito. */}
              <p className="mt-1 text-sm text-brand-300">{hito.texto}</p>{/* Descripción del hito. */}
            </div>/* Cierra la tarjeta del hito. */
          ))}{/* Cierra el mapa de hitos. */}
        </div>{/* Cierra la cuadrícula de hitos. */}
      </section>{/* Cierra la sección de la línea de tiempo. */}
    </div> // Cierra el contenedor principal.
  ) // Cierra el valor devuelto.
} // Cierra el componente Nosotros.
