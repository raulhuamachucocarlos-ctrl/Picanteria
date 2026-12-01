// Página de contacto y reserva de mesa (ruta "/contacto").
// Formulario con validación propia; el envío es simulado (sin backend).
import { useState } from 'react' // Importa el hook useState de React.

// Tarjetas de información de contacto del restaurante.
const DATOS = [ // Define la lista de datos de contacto.
  { // Inicia la tarjeta de dirección.
    icono: '📍', // Muestra el icono de ubicación.
    titulo: 'Dirección', // Establece el título de la tarjeta.
    lineas: ['Calle San Francisco 123', 'Arequipa, Perú'], // Guarda la dirección completa.
  }, // Cierra la tarjeta de dirección.
  { // Inicia la tarjeta del teléfono.
    icono: '📞', // Muestra el icono de teléfono.
    titulo: 'Teléfono', // Establece el título de la tarjeta.
    lineas: ['+51 954 123 456', 'Atención de 12:00 a 21:00'], // Guarda teléfono y horario.
  }, // Cierra la tarjeta del teléfono.
  { // Inicia la tarjeta del correo.
    icono: '✉️', // Muestra el icono de correo.
    titulo: 'Correo', // Establece el título de la tarjeta.
    lineas: ['hola@donachela.pe', 'reservas@donachela.pe'], // Guarda ambos correos.
  }, // Cierra la tarjeta del correo.
] // Termina la lista de datos.

// Estado por defecto del formulario (todos los campos vacíos).
const VALORES_INICIALES = { // Define los valores iniciales del formulario.
  nombre: '', // Inicia el nombre vacío.
  email: '', // Inicia el correo vacío.
  telefono: '', // Inicia el teléfono vacío.
  personas: '2', // Inicia con dos personas por defecto.
  fecha: '', // Inicia la fecha vacía.
  hora: '', // Inicia la hora vacía.
  mensaje: '', // Inicia el mensaje vacío.
} // Cierra los valores iniciales.

// Devuelve un objeto con los errores campo a campo; si está vacío, todo es válido.
function validar(datos) { // Declara la función que valida los datos.
  const errores = {} // Crea el objeto que guarda los errores.
  if (datos.nombre.trim().length < 2) { // Exige al menos dos caracteres en el nombre.
    errores.nombre = 'Ingresa tu nombre.' // Registra el error del nombre.
  } // Cierra la validación del nombre.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) { // Comprueba el formato del correo.
    errores.email = 'Ingresa un correo válido.' // Registra el error del correo.
  } // Cierra la validación del correo.
  if (datos.telefono.replace(/\D/g, '').length < 6) { // Cuenta los dígitos del teléfono.
    errores.telefono = 'Ingresa un teléfono válido.' // Registra el error del teléfono.
  } // Cierra la validación del teléfono.
  if (!datos.fecha) { // Comprueba que se haya elegido fecha.
    errores.fecha = 'Elige una fecha.' // Registra el error de la fecha.
  } // Cierra la validación de la fecha.
  if (!datos.hora) { // Comprueba que se haya elegido hora.
    errores.hora = 'Elige una hora.' // Registra el error de la hora.
  } // Cierra la validación de la hora.
  return errores // Devuelve el objeto con los errores.
} // Cierra la función validar.

// Guarda las clases compartidas por los campos.
const claseInput =
  'w-full rounded-xl border border-brand-300 bg-white px-4 py-2.5 text-sm text-brand-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-300' // Define bordes, colores y estilos de enfoque.

export default function Contacto() { // Exporta el componente de contacto.
  const [datos, setDatos] = useState(VALORES_INICIALES) // Guarda los datos del formulario.
  const [errores, setErrores] = useState({}) // Guarda los errores por campo.
  // Tras enviar sin errores se muestra el mensaje de confirmación.
  const [enviado, setEnviado] = useState(false) // Indica si la reserva fue enviada.

  // Actualiza un campo y limpia su error mientras el usuario escribe.
  function handleChange(event) { // Define el manejador de cambios en los campos.
    const { name, value } = event.target // Obtiene el nombre y valor del campo.
    setDatos((prev) => ({ ...prev, [name]: value })) // Actualiza el campo modificado.
    setErrores((prev) => ({ ...prev, [name]: undefined })) // Borra el error de ese campo.
  } // Cierra el manejador de cambios.

  // Si la validación pasa, marca como enviado y reinicia el formulario.
  function handleSubmit(event) { // Define el envío del formulario.
    event.preventDefault() // Evita recargar la página al enviar.
    const nuevosErrores = validar(datos) // Calcula los errores actuales.
    setErrores(nuevosErrores) // Muestra los errores calculados.
    if (Object.keys(nuevosErrores).length === 0) { // Comprueba que no existan errores.
      setEnviado(true) // Activa el mensaje de confirmación.
      setDatos(VALORES_INICIALES) // Reinicia los campos del formulario.
    } // Cierra la comprobación de errores.
  } // Cierra el envío del formulario.

  return ( // Devuelve la interfaz de la página.
    <div className="mx-auto max-w-6xl px-4 py-12">{/* Contenedor principal con márgenes. */}
      <header className="mx-auto max-w-2xl text-center">{/* Encabezado centrado de la página. */}
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{/* Etiqueta superior en mayúsculas. */}
          {/* Texto de la etiqueta superior. */}
          Estamos para servirte
        </p>{/* Cierra la etiqueta superior. */}
        <h1 className="mt-2 font-display text-4xl font-bold text-brand-950 sm:text-5xl">{/* Título principal de la reserva. */}
          {/* Texto del título principal. */}
          Reserva tu mesa
        </h1>{/* Cierra el título principal. */}
        <p className="mt-4 text-brand-700">{/* Párrafo de instrucciones. */}
          {/* Explica el formulario y los pedidos especiales. */}
          Completa el formulario y te confirmaremos tu reserva por correo.
          También puedes escribirnos para pedidos especiales.
        </p>{/* Cierra el párrafo de instrucciones. */}
      </header>{/* Cierra el encabezado. */}

      <div className="mt-10 grid gap-8 lg:grid-cols-5">{/* Contenedor de dos columnas. */}
        {/* Columna izquierda: formulario de reserva */}
        <div className="lg:col-span-3">{/* Columna del formulario. */}
          <div className="rounded-[2rem] border border-brand-200 bg-white p-6 sm:p-8">{/* Tarjeta blanca del formulario. */}
            {/* Muestra la confirmación si se envió. */}
            {enviado && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl bg-leaf-50 p-4 text-sm text-leaf-800">{/* Aviso de reserva recibida. */}
                <span className="text-xl">✅</span>{/* Icono de éxito. */}
                <p>{/* Mensaje de confirmación. */}
                  {/* Agradece y anuncia la confirmación. */}
                  ¡Reserva recibida! Te contactaremos pronto para confirmar los
                  detalles. Gracias por elegir Picantería Sabor Arequipeño.
                </p>{/* Cierra el mensaje. */}
              </div>/* Cierra el aviso. */
            )}{/* Cierra la expresión condicional. */}

            <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">{/* Formulario de reserva. */}
              <div className="sm:col-span-2">{/* Campo del nombre. */}
                <label htmlFor="nombre" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta del nombre. */}
                  {/* Texto de la etiqueta del nombre. */}
                  Nombre completo
                </label>{/* Cierra la etiqueta del nombre. */}
                {/* Campo de texto del nombre. */}
                <input
                  id="nombre" /* Identificador del campo. */
                  name="nombre" /* Nombre del campo enviado. */
                  type="text" /* Muestra texto libre. */
                  value={datos.nombre} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al escribir. */
                  placeholder="María Fernández" /* Texto de ayuda del campo. */
                  className={claseInput} /* Aplica las clases comunes. */
                />{/* Cierra el campo de nombre. */}
                {/* Muestra el error del nombre. */}
                {errores.nombre && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errores.nombre}</p>/* Mensaje de error del nombre. */
                )}{/* Cierra el error del nombre. */}
              </div>{/* Cierra el campo del nombre. */}

              <div>{/* Campo del correo. */}
                <label htmlFor="email" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta del correo. */}
                  {/* Texto de la etiqueta del correo. */}
                  Correo electrónico
                </label>{/* Cierra la etiqueta del correo. */}
                {/* Campo de texto del correo. */}
                <input
                  id="email" /* Identificador del campo. */
                  name="email" /* Nombre del campo enviado. */
                  type="email" /* Valida formato de correo. */
                  value={datos.email} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al escribir. */
                  placeholder="maria@correo.com" /* Texto de ayuda del campo. */
                  className={claseInput} /* Aplica las clases comunes. */
                />{/* Cierra el campo de correo. */}
                {/* Muestra el error del correo. */}
                {errores.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errores.email}</p>/* Mensaje de error del correo. */
                )}{/* Cierra el error del correo. */}
              </div>{/* Cierra el campo del correo. */}

              <div>{/* Campo del teléfono. */}
                <label htmlFor="telefono" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta del teléfono. */}
                  {/* Texto de la etiqueta del teléfono. */}
                  Teléfono
                </label>{/* Cierra la etiqueta del teléfono. */}
                {/* Campo de texto del teléfono. */}
                <input
                  id="telefono" /* Identificador del campo. */
                  name="telefono" /* Nombre del campo enviado. */
                  type="tel" /* Muestra un teléfono. */
                  value={datos.telefono} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al escribir. */
                  placeholder="954 123 456" /* Texto de ayuda del campo. */
                  className={claseInput} /* Aplica las clases comunes. */
                />{/* Cierra el campo de teléfono. */}
                {/* Muestra el error del teléfono. */}
                {errores.telefono && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errores.telefono}</p>/* Mensaje de error del teléfono. */
                )}{/* Cierra el error del teléfono. */}
              </div>{/* Cierra el campo del teléfono. */}

              <div>{/* Campo de la fecha. */}
                <label htmlFor="fecha" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta de la fecha. */}
                  {/* Texto de la etiqueta de la fecha. */}
                  Fecha
                </label>{/* Cierra la etiqueta de la fecha. */}
                {/* Campo para elegir la fecha. */}
                <input
                  id="fecha" /* Identificador del campo. */
                  name="fecha" /* Nombre del campo enviado. */
                  type="date" /* Muestra un selector de fecha. */
                  value={datos.fecha} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al elegir. */
                  className={claseInput} /* Aplica las clases comunes. */
                />{/* Cierra el campo de fecha. */}
                {/* Muestra el error de la fecha. */}
                {errores.fecha && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errores.fecha}</p>/* Mensaje de error de la fecha. */
                )}{/* Cierra el error de la fecha. */}
              </div>{/* Cierra el campo de la fecha. */}

              <div>{/* Campo de la hora. */}
                <label htmlFor="hora" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta de la hora. */}
                  {/* Texto de la etiqueta de la hora. */}
                  Hora
                </label>{/* Cierra la etiqueta de la hora. */}
                {/* Campo para elegir la hora. */}
                <input
                  id="hora" /* Identificador del campo. */
                  name="hora" /* Nombre del campo enviado. */
                  type="time" /* Muestra un selector de hora. */
                  value={datos.hora} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al elegir. */
                  className={claseInput} /* Aplica las clases comunes. */
                />{/* Cierra el campo de hora. */}
                {/* Muestra el error de la hora. */}
                {errores.hora && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errores.hora}</p>/* Mensaje de error de la hora. */
                )}{/* Cierra el error de la hora. */}
              </div>{/* Cierra el campo de la hora. */}

              <div className="sm:col-span-2">{/* Campo del número de personas. */}
                <label htmlFor="personas" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta de personas. */}
                  {/* Texto de la etiqueta de personas. */}
                  Número de personas
                </label>{/* Cierra la etiqueta de personas. */}
                {/* Selector del número de comensales. */}
                <select
                  id="personas" /* Identificador del campo. */
                  name="personas" /* Nombre del campo enviado. */
                  value={datos.personas} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al elegir. */
                  className={claseInput} /* Aplica las clases comunes. */
                >{/* Inicia las opciones disponibles. */}
                  {/* Genera la lista de cantidades. */}
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((numero) => (
                    <option key={numero} value={numero}>{/* Opción de cantidad. */}
                      {numero} {numero === 1 ? 'persona' : 'personas'}{/* Texto singular o plural. */}
                    </option>/* Cierra la opción. */
                  ))}{/* Cierra el mapa de opciones. */}
                </select>{/* Cierra el selector de personas. */}
              </div>{/* Cierra el campo de personas. */}

              <div className="sm:col-span-2">{/* Campo del mensaje. */}
                <label htmlFor="mensaje" className="mb-1 block text-sm font-semibold text-brand-800">{/* Etiqueta del mensaje. */}
                  {/* Texto de la etiqueta del mensaje. */}
                  Mensaje (opcional)
                </label>{/* Cierra la etiqueta del mensaje. */}
                {/* Área para escribir el mensaje. */}
                <textarea
                  id="mensaje" /* Identificador del campo. */
                  name="mensaje" /* Nombre del campo enviado. */
                  rows="4" /* Muestra cuatro filas de texto. */
                  value={datos.mensaje} /* Valor controlado por el estado. */
                  onChange={handleChange} /* Actualiza el estado al escribir. */
                  placeholder="Cuéntanos si celebras algo especial o tienes alguna preferencia…" /* Texto de ayuda. */
                  className={`${claseInput} resize-none`} /* Añade clases y quita el redimensionado. */
                />{/* Cierra el área de texto. */}
              </div>{/* Cierra el campo de mensaje. */}

              {/* Botón para enviar la reserva. */}
              <button
                type="submit" /* Envía el formulario. */
                className="rounded-full bg-brand-600 px-7 py-3 text-sm font-semibold text-brand-50 transition hover:bg-brand-700 sm:col-span-2" /* Estilos del botón. */
              >{/* Inicia el contenido del botón. */}
                {/* Texto del botón. */}
                Enviar reserva
              </button>{/* Cierra el botón. */}
            </form>{/* Cierra el formulario. */}
          </div>{/* Cierra la tarjeta blanca. */}
        </div>{/* Cierra la columna del formulario. */}

        {/* Columna derecha: datos de contacto y horarios */}
        <div className="space-y-4 lg:col-span-2">{/* Columna de datos de contacto. */}
          {/* Recorre las tarjetas de contacto. */}
          {DATOS.map((dato) => (
            /* Tarjeta individual de contacto. */
            <div
              key={dato.titulo} /* Clave única por título. */
              className="flex gap-4 rounded-2xl border border-brand-200 bg-white p-5" /* Estilos de la tarjeta. */
            >{/* Inicia el contenido de la tarjeta. */}
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-100 text-2xl">{/* Contenedor del icono. */}
                {dato.icono}{/* Icono de la tarjeta. */}
              </span>{/* Cierra el icono. */}
              <div>{/* Textos de la tarjeta. */}
                <p className="text-sm font-semibold text-brand-900">{dato.titulo}</p>{/* Título de contacto. */}
                {/* Recorre las líneas de información. */}
                {dato.lineas.map((linea) => (
                  <p key={linea} className="text-sm text-brand-600">{/* Línea de información. */}
                    {linea}{/* Contenido de la línea. */}
                  </p>/* Cierra la línea. */
                ))}{/* Cierra el mapa de líneas. */}
              </div>{/* Cierra los textos. */}
            </div>/* Cierra la tarjeta. */
          ))}{/* Cierra el mapa de tarjetas. */}

          <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-brand-50">{/* Bloque del horario. */}
            <p className="font-display text-lg font-bold">Horario de atención</p>{/* Título del horario. */}
            <ul className="mt-3 space-y-1 text-sm text-brand-100">{/* Lista de horarios. */}
              <li className="flex justify-between gap-4">{/* Horario de lunes a sábado. */}
                <span>Lunes a sábado</span>{/* Etiqueta de días laborables. */}
                <span>12:00 – 21:00</span>{/* Horario de lunes a sábado. */}
              </li>{/* Cierra el elemento de lista. */}
              <li className="flex justify-between gap-4">{/* Horario de domingos. */}
                <span>Domingos</span>{/* Etiqueta de domingos. */}
                <span>12:00 – 17:00</span>{/* Horario dominical. */}
              </li>{/* Cierra el elemento de lista. */}
            </ul>{/* Cierra la lista de horarios. */}
          </div>{/* Cierra el bloque del horario. */}
        </div>{/* Cierra la columna derecha. */}
      </div>{/* Cierra el contenedor de columnas. */}
    </div> // Cierra el contenedor principal.
  ) // Cierra el valor devuelto.
} // Cierra el componente Contacto.
