
import { useRef, useState } from 'react' // Importa hooks de React para estado y referencias
import { Link, useNavigate } from 'react-router-dom' // Importa enlaces y navegación del enrutador
import { useCart } from '../hooks/useCart.js' // Importa el hook para acceder al carrito

// Define las clases visuales de los campos
const claseInput =
  'w-full rounded-xl border border-brand-300 bg-white px-4 py-2.5 text-sm text-brand-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-300' // Aplica bordes, fondo y foco al campo

const claseEtiqueta = 'mb-1 block text-sm font-semibold text-brand-800' // Define el estilo de las etiquetas

function generarClaveIdempotencia() { // Genera una clave única para el pedido
  const cryptoApi = globalThis.crypto // Obtiene el objeto criptográfico del navegador
  if (typeof cryptoApi?.randomUUID === 'function') { // Comprueba si randomUUID está disponible
    return cryptoApi.randomUUID() // Devuelve un UUID nativo seguro
  } // Cierra la comprobación de randomUUID

  if (typeof cryptoApi?.getRandomValues !== 'function') { // Verifica que exista generación aleatoria
    throw new Error( // Lanza un error si no hay entropía
      'Este navegador no permite generar la clave segura del pedido. Actualiza el navegador e inténtalo nuevamente.', // Explica al usuario que actualice el navegador
    ) // Cierra la llamada a Error
  } // Cierra la comprobación de entropía

  const bytes = cryptoApi.getRandomValues(new Uint8Array(16)) // Genera 16 bytes aleatorios
  bytes[6] = (bytes[6] & 0x0f) | 0x40 // Ajusta la versión del UUID
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // Ajusta la variante del UUID
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')) // Convierte bytes a hexadecimal

  return [ // Inicia el UUID en partes
    hex.slice(0, 4).join(''), // Toma los primeros ocho caracteres
    hex.slice(4, 6).join(''), // Toma los siguientes cuatro caracteres
    hex.slice(6, 8).join(''), // Toma otros cuatro caracteres
    hex.slice(8, 10).join(''), // Toma cuatro caracteres más
    hex.slice(10, 16).join(''), // Toma los últimos doce caracteres
  ].join('-') // Une las partes con guiones
} // Cierra la generación de clave

export default function Checkout() { // Define el componente de checkout
  const { items, vaciar, tableToken } = useCart() // Obtiene carrito y token de mesa
  const navigate = useNavigate() // Prepara la navegación entre rutas

  const [comprobante, setComprobante] = useState('boleta') // Guarda el tipo de comprobante
  const [metodoPago, setMetodoPago] = useState('yape') // Guarda el método de pago elegido
  const [tipoTarjeta, setTipoTarjeta] = useState('credito') // Guarda el tipo de tarjeta
  const [celularYape, setCelularYape] = useState('') // Guarda el celular de Yape
  const [titularTarjeta, setTitularTarjeta] = useState('') // Guarda el titular de la tarjeta
  const [numeroTarjeta, setNumeroTarjeta] = useState('') // Guarda el número de tarjeta
  const [cliente, setCliente] = useState({ // Guarda los datos del cliente
    nombre: '', // Inicializa el nombre vacío
    razonSocial: '', // Inicializa la razón social
    ruc: '', // Inicializa el RUC
  }) // Cierra el estado del cliente
  const [errores, setErrores] = useState({}) // Guarda errores del formulario
  const [erroresPago, setErroresPago] = useState({}) // Guarda errores de pago
  const [errorPedido, setErrorPedido] = useState('') // Guarda el error general del pedido
  const [procesando, setProcesando] = useState(false) // Indica si el pedido está en proceso

  // La clave se conserva durante los reintentos.
  // Solo se limpia después de confirmar el registro exitoso.
  const claveIdempotencia = useRef(null) // Mantiene la clave entre reintentos

  function handleCliente(event) { // Actualiza los datos del cliente
    const { name, value } = event.target // Extrae campo y valor del evento
    setCliente((prev) => ({ ...prev, [name]: value })) // Copia el cliente con el campo cambiado
    setErrores((prev) => ({ ...prev, [name]: '' })) // Limpia el error de ese campo
  } // Cierra el manejo del cliente

  function validarPaso1() { // Valida los datos del cliente
    const nuevos = {} // Prepara un objeto de errores

    if (cliente.nombre.trim().length < 2) { // Comprueba nombre demasiado corto
      nuevos.nombre = 'Ingresa el nombre completo del contacto.' // Marca el error del nombre
    } // Cierra la validación del nombre

    if (comprobante === 'factura') { // Aplica reglas solo para factura
      if (cliente.razonSocial.trim().length < 3) { // Comprueba razón social corta
        nuevos.razonSocial = 'Ingresa la razón social.' // Marca error de razón social
      } // Cierra validación de razón social

      if (!/^\d{11}$/.test(cliente.ruc)) { // Valida que el RUC tenga 11 dígitos
        nuevos.ruc = 'El RUC debe tener 11 dígitos.' // Marca el error del RUC
      } // Cierra validación del RUC
    } // Cierra las reglas de factura

    setErrores(nuevos) // Guarda los errores encontrados
    return Object.keys(nuevos).length === 0 // Indica si pasó la validación
  } // Cierra validarPaso1

  function validarDatosPago() { // Valida los datos del pago
    const nuevos = {} // Prepara errores de pago

    if (metodoPago === 'yape' && !/^\d{9}$/.test(celularYape)) { // Valida celular de Yape de 9 dígitos
      nuevos.celularYape = 'Ingresa un celular de demostración de 9 dígitos.' // Marca error del celular
    } // Cierra validación de Yape

    if (metodoPago !== 'yape') { // Aplica reglas de tarjeta
      if (titularTarjeta.trim().length < 3) { // Comprueba titular demasiado corto
        nuevos.titularTarjeta = 'Ingresa el nombre ficticio del titular.' // Marca error del titular
      } // Cierra validación del titular
      if (!/^\d{16}$/.test(numeroTarjeta)) { // Valida número de 16 dígitos
        nuevos.numeroTarjeta = 'Ingresa un número de prueba de 16 dígitos.' // Marca error del número
      } // Cierra validación del número
    } // Cierra reglas de tarjeta

    setErroresPago(nuevos) // Guarda errores de pago
    return Object.keys(nuevos).length === 0 // Indica si el pago es válido
  } // Cierra validarDatosPago

  async function crearOrden(event) { // Registra y paga el pedido
    event.preventDefault() // Evita recargar la página
    setErrorPedido('') // Limpia errores previos del pedido

    if (items.length === 0 || procesando) return // Evita pedidos vacíos o duplicados
    if (!validarPaso1()) return // Detiene si faltan datos del cliente
    if (!validarDatosPago()) return // Detiene si el pago es inválido

    setProcesando(true) // Activa el estado de proceso

    const datosCliente = { // Prepara los datos enviados del cliente
      nombre: cliente.nombre.trim(), // Envía el nombre sin espacios
      tipoDocumento: comprobante === 'factura' ? 'RUC' : 'DNI', // Define RUC o DNI según comprobante
      documento: comprobante === 'factura' ? cliente.ruc : null, // Envía el RUC solo para factura
      // Agrega datos extra cuando es factura
      ...(comprobante === 'factura'
        ? { // Inicia el objeto de la factura
            razonSocial: cliente.razonSocial.trim(), // Incluye la razón social recortada
          } // Cierra el objeto de factura
        : {}), // Omite datos si no es factura
    } // Cierra los datos del cliente

    try { // Inicia el bloque de registro
      if (!claveIdempotencia.current) { // Genera la clave si no existe
        claveIdempotencia.current = generarClaveIdempotencia() // Guarda la clave de idempotencia
      } // Cierra la creación de clave

      const respuesta = await fetch('/api/storefront/orders', { // Envía la orden al servidor
        method: 'POST', // Usa el método POST
        headers: { // Prepara las cabeceras
          'Content-Type': 'application/json', // Indica cuerpo JSON
          'Idempotency-Key': claveIdempotencia.current, // Envía la clave de idempotencia
        }, // Cierra las cabeceras
        body: JSON.stringify({ // Serializa el cuerpo de la orden
          items: items.map((item) => ({ // Convierte los items del carrito
            product_id: item.id, // Envía el identificador del producto
            cantidad: item.cantidad, // Envía la cantidad solicitada
          })), // Cierra la lista de items
          cliente: datosCliente, // Incluye los datos del cliente
          comprobante, // Incluye el tipo de comprobante
          paymentMethod: metodoPago === 'yape' ? 'yape' : 'tarjeta', // Define el método de pago
          ...(tableToken ? { tableToken } : {}), // Agrega el token de mesa si existe
        }), // Cierra el cuerpo JSON
      }) // Cierra la petición fetch

      const datos = await respuesta.json().catch(() => ({})) // Lee la respuesta como JSON

      if (!respuesta.ok) { // Detecta respuestas de error
        throw new Error( // Lanza el error del servidor
          // Prefiere el mensaje del servidor
          datos.message ||
            // Usa el error alternativo
            datos.error ||
            'No se pudo registrar el pedido. Revisa los datos e inténtalo nuevamente.', // Mensaje de respaldo
        ) // Cierra el error lanzado
      } // Cierra el manejo de error

      if (!datos.trackingCode || !datos.codigo) { // Verifica los datos de seguimiento
        throw new Error( // Lanza error por datos incompletos
          'El servidor no devolvió los datos de seguimiento del pedido.', // Explica la falta de seguimiento
        ) // Cierra el error lanzado
      } // Cierra la verificación

      const respuestaPago = await fetch( // Simula el pago del pedido
        `/api/storefront/orders/${encodeURIComponent(datos.trackingCode)}/simulate-payment`, // Construye la URL de simulación
        { // Inicia las opciones de la petición
          method: 'POST', // Usa el método POST
          headers: { // Prepara las cabeceras
            'Content-Type': 'application/json', // Indica cuerpo JSON
          }, // Cierra las cabeceras
          body: JSON.stringify({ resultado: 'aprobado' }), // Aprobación simulada del pago
        }, // Cierra opciones de la petición
      ) // Cierra la petición de pago

      const datosPago = await respuestaPago.json().catch(() => ({})) // Lee la respuesta del pago

      if (!respuestaPago.ok) { // Detecta errores en el pago
        throw new Error( // Lanza error del pago
          datosPago.message || 'No se pudo procesar el pago simulado.', // Explica el fallo del pago
        ) // Cierra el error lanzado
      } // Cierra la verificación del pago
      const resultadoPago = datosPago.resultado // Guarda el resultado del pago
      const etiquetaMetodoPago = // Prepara la etiqueta del método
        // Compara si el método es Yape
        metodoPago === 'yape'
          // Etiqueta simple para Yape
          ? 'Yape'
          : `Tarjeta de ${tipoTarjeta === 'credito' ? 'crédito' : 'débito'}` // Etiqueta de tarjeta según tipo

      // Guardamos el código de seguimiento sin mostrarlo públicamente.
      localStorage.setItem( // Guarda el último pedido localmente
        'chela-ultimo-pedido', // Clave del almacenamiento local
        JSON.stringify({ // Serializa los datos guardados
          codigo: datos.codigo, // Guarda el código del pedido
          trackingCode: datos.trackingCode, // Guarda el código de seguimiento
          metodoPago: etiquetaMetodoPago, // Guarda la etiqueta del método
        }), // Cierra los datos serializados
      ) // Cierra setItem

      // El pedido fue confirmado por el servidor.
      claveIdempotencia.current = null // Libera la clave usada

      setCelularYape('') // Limpia el celular de Yape
      setTitularTarjeta('') // Limpia el titular de tarjeta
      setNumeroTarjeta('') // Limpia el número de tarjeta
      vaciar() // Vacía el carrito

      navigate(`/pedido/${datos.trackingCode}`, { // Navega a la página del pedido
        state: { // Prepara el estado de navegación
          codigo: datos.codigo, // Pasa el código del pedido
          resultadoPago, // Pasa el resultado del pago
          datosComprobante: { // Prepara datos del comprobante
            tipo: comprobante, // Pasa el tipo de comprobante
            cliente: datosCliente, // Pasa los datos del cliente
          }, // Cierra datos del comprobante
          metodoPago: etiquetaMetodoPago, // Pasa la etiqueta del método
        }, // Cierra el estado enviado
      }) // Cierra la navegación
    } catch (error) { // Captura errores del registro
      setErrorPedido( // Muestra el error al usuario
        error.message || 'Ocurrió un error al registrar el pedido.', // Usa mensaje de error o respaldo
      ) // Cierra setErrorPedido
      setProcesando(false) // Desactiva el estado de proceso
    } // Cierra el bloque try
  } // Cierra crearOrden

  if (items.length === 0 && !procesando) { // Muestra aviso si el carrito está vacío
    return ( // Inicia el JSX del aviso
      <div className="mx-auto grid max-w-xl place-items-center px-4 py-24 text-center">{/* Centra el mensaje del carrito */}
        <p className="text-6xl">🛒</p>{/* Muestra el icono del carrito */}
        <h1 className="mt-4 font-display text-3xl font-bold text-brand-950">{/* Inicia el título del aviso */}
          {/* Texto del aviso vacío */}
          Tu carrito está vacío
        </h1>{/* Cierra el título */}
        <p className="mt-2 text-brand-700">{/* Inicia el texto de ayuda */}
          {/* Instrucción para agregar platos */}
          Agrega algunos platos del menú antes de continuar.
        </p>{/* Cierra el texto de ayuda */}
        {/* Enlace hacia la carta */}
        <Link
          /* Ruta de la carta */
          to="/"
          /* Estilos del enlace */
          className="mt-6 rounded-full bg-brand-600 px-7 py-3 text-sm font-semibold text-brand-50"
        >{/* Cierra la etiqueta del enlace */}
          {/* Texto del enlace */}
          Ir a la carta
        </Link>{/* Cierra el enlace */}
      </div> // Cierra el contenedor del aviso
    ) // Cierra el retorno del aviso
  } // Cierra la condición del carrito vacío

  return ( // Inicia el JSX principal
    <div className="mx-auto max-w-6xl px-4 py-12">{/* Contenedor principal de la página */}
      <header className="mb-8">{/* Encabezado de la página */}
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{/* Inicia el subtítulo */}
          {/* Texto del subtítulo */}
          Finaliza tu pedido
        </p>{/* Cierra el subtítulo */}
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-950">{/* Inicia el título principal */}
          {/* Texto del título */}
          Confirmación de pedido
        </h1>{/* Cierra el título principal */}
      </header>{/* Cierra el encabezado */}

      <div className="mx-auto max-w-3xl">{/* Limita el ancho del formulario */}
        <form
          /* Maneja el envío del formulario */
          onSubmit={crearOrden}
          /* Desactiva validación nativa */
          noValidate
          /* Estilos del formulario */
          className="rounded-[2rem] border border-brand-200 bg-white p-6 sm:p-8"
        >{/* Cierra la apertura del formulario */}
              <h2 className="font-display text-xl font-bold text-brand-900">{/* Inicia título de comprobante */}
                {/* Texto del comprobante */}
                Comprobante
              </h2>{/* Cierra título de comprobante */}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">{/* Opciones de comprobante */}
                {[ // Lista de comprobantes
                  { // Define opción boleta
                    id: 'boleta', // Identificador de boleta
                    titulo: 'Boleta', // Texto de boleta
                  }, // Cierra la opción boleta
                  { // Define opción factura
                    id: 'factura', // Identificador de factura
                    titulo: 'Factura', // Texto de factura
                  }, // Cierra la opción factura
                ].map((opcion) => ( // Recorre cada opción
                  // Botón para elegir comprobante
                  <button
                    /* Clave única del botón */
                    key={opcion.id}
                    /* Evita enviar el formulario */
                    type="button"
                    /* Selecciona el comprobante */
                    onClick={() => {
                      setComprobante(opcion.id) // Guarda la opción elegida
                      setErrores({}) // Limpia errores anteriores
                    /* Cierra el manejador de clic */
                    }}
                    /* Estilos del botón activo */
                    className={`rounded-2xl border-2 p-4 text-left ${
                      comprobante === opcion.id // Resalta la opción elegida
                        ? 'border-brand-600 bg-brand-100/60' // Estilo cuando está elegido
                        : 'border-brand-200' // Estilo cuando no está elegido
                    /* Cierra los estilos dinámicos */
                    }`}
                  >{/* Cierra la apertura del botón */}
                    <p className="font-semibold text-brand-900">{/* Texto de la opción */}
                      {opcion.titulo}{/* Muestra el título de la opción */}
                    </p>{/* Cierra el texto */}
                    {/* Cierra el botón */}
                  </button>
                ))}{/* Cierra la lista de opciones */}
              </div>{/* Cierra las opciones */}

              <h2 className="mt-8 font-display text-xl font-bold text-brand-900">{/* Inicia título de datos */}
                {/* Texto del título */}
                Datos del cliente
              </h2>{/* Cierra el título */}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">{/* Campos del cliente */}
                <div className="sm:col-span-2">{/* Campo de nombre */}
                  <label htmlFor="nombre" className={claseEtiqueta}>{/* Etiqueta del nombre */}
                    {/* Texto de la etiqueta */}
                    Nombre completo del contacto
                  </label>{/* Cierra la etiqueta */}
                  <input
                    /* Identificador del campo */
                    id="nombre"
                    /* Nombre del campo */
                    name="nombre"
                    /* Valor controlado */
                    value={cliente.nombre}
                    /* Actualiza al escribir */
                    onChange={handleCliente}
                    /* Estilos del campo */
                    className={claseInput}
                    /* Texto de ejemplo */
                    placeholder="María Fernández"
                  />{/* Cierra el campo de nombre */}
                  {errores.nombre && ( // Muestra error si existe
                    <p className="mt-1 text-xs text-red-600">{/* Mensaje de error */}
                      {errores.nombre}{/* Muestra el error */}
                    </p> // Cierra el error
                  )}{/* Cierra el error del nombre */}
                </div>{/* Cierra el campo de nombre */}

                {comprobante === 'factura' ? ( // Muestra campos de factura
                  <>{/* Fragmento de factura */}
                    <div className="sm:col-span-2">{/* Campo de razón social */}
                      <label htmlFor="razonSocial" className={claseEtiqueta}>{/* Etiqueta de razón social */}
                        {/* Texto de la etiqueta */}
                        Razón social
                      </label>{/* Cierra la etiqueta */}
                      <input
                        /* Identificador del campo */
                        id="razonSocial"
                        /* Nombre del campo */
                        name="razonSocial"
                        /* Valor controlado */
                        value={cliente.razonSocial}
                        /* Actualiza al escribir */
                        onChange={handleCliente}
                        /* Estilos del campo */
                        className={claseInput}
                        /* Texto de ejemplo */
                        placeholder="Empresa S.A.C."
                      />{/* Cierra el campo */}
                      {errores.razonSocial && ( // Muestra error si existe
                        <p className="mt-1 text-xs text-red-600">{/* Mensaje de error */}
                          {errores.razonSocial}{/* Muestra el error */}
                        </p>// Cierra el error
                      )}{/* Cierra el error */}
                    </div>{/* Cierra razón social */}

                    <div className="sm:col-span-2">{/* Campo de RUC */}
                      <label htmlFor="ruc" className={claseEtiqueta}>{/* Etiqueta del RUC */}
                        {/* Texto de la etiqueta */}
                        RUC
                      </label>{/* Cierra la etiqueta */}
                      <input
                        /* Identificador del campo */
                        id="ruc"
                        /* Nombre del campo */
                        name="ruc"
                        /* Teclado numérico */
                        inputMode="numeric"
                        /* Limita a 11 dígitos */
                        maxLength={11}
                        /* Valor controlado */
                        value={cliente.ruc}
                        /* Actualiza al escribir */
                        onChange={handleCliente}
                        /* Estilos del campo */
                        className={claseInput}
                        /* Texto de ejemplo */
                        placeholder="20123456789"
                      />{/* Cierra el campo de RUC */}
                      {errores.ruc && ( // Muestra error si existe
                        <p className="mt-1 text-xs text-red-600">{/* Mensaje de error */}
                          {errores.ruc}{/* Muestra el error */}
                        </p>// Cierra el error
                      )}{/* Cierra el error del RUC */}
                    </div>{/* Cierra el campo de RUC */}
                  </>// Cierra el fragmento
                ) : null}{/* Cierra campos de factura */}
              </div>{/* Cierra datos del cliente */}

              <h2 className="mt-8 font-display text-xl font-bold text-brand-900">{/* Inicia título de pago */}
                {/* Texto del título */}
                Método de pago
              </h2>{/* Cierra el título */}

              <fieldset className="mt-5 grid gap-3 sm:grid-cols-3">{/* Opciones de pago */}
                <legend className="sr-only">{/* Leyenda oculta */}
                  {/* Texto de la leyenda */}
                  Método de pago
                </legend>{/* Cierra la leyenda */}
                {[ // Lista de métodos de pago
                  { // Define opción Yape
                    id: 'yape', // Identificador de Yape
                    titulo: 'Yape', // Texto de Yape
                  }, // Cierra la opción Yape
                  { // Define opción crédito
                    id: 'tarjeta_credito', // Identificador de crédito
                    titulo: 'Tarjeta de crédito', // Texto de crédito
                  }, // Cierra la opción crédito
                  { // Define opción débito
                    id: 'tarjeta_debito', // Identificador de débito
                    titulo: 'Tarjeta de débito', // Texto de débito
                  }, // Cierra la opción débito
                ].map((opcion) => ( // Recorre los métodos
                  // Etiqueta de cada método
                  <label
                    /* Clave única de la opción */
                    key={opcion.id}
                    /* Estilos de la opción */
                    className={`cursor-pointer rounded-2xl border-2 p-4 text-left focus-within:ring-2 focus-within:ring-brand-500 ${
                      metodoPago === opcion.id // Compara la opción elegida
                        ? 'border-brand-600 bg-brand-100/60' // Estilo activo
                        : 'border-brand-200' // Estilo inactivo
                    /* Cierra estilos dinámicos */
                    }`}
                  >{/* Cierra la etiqueta */}
                    {/* Campo de selección */}
                    <input
                      /* Tipo radial */
                      type="radio"
                      /* Grupo de opciones */
                      name="metodoPago"
                      /* Valor de la opción */
                      value={opcion.id}
                      /* Oculta el radio */
                      className="sr-only"
                      /* Marca la opción activa */
                      checked={metodoPago === opcion.id}
                      /* Actualiza el método elegido */
                      onChange={() => {
                        setMetodoPago(opcion.id) // Guarda el método elegido
                        if (opcion.id === 'tarjeta_credito') { // Detecta tarjeta de crédito
                          setTipoTarjeta('credito') // Marca tipo crédito
                        } else if (opcion.id === 'tarjeta_debito') { // Detecta tarjeta de débito
                          setTipoTarjeta('debito') // Marca tipo débito
                        } // Cierra la condición
                        setErroresPago({}) // Limpia errores de pago
                      /* Cierra el manejador */
                      }}
                    />{/* Cierra el radio */}
                    <span className="font-semibold text-brand-900">{/* Texto del método */}
                      {opcion.titulo}{/* Muestra el nombre */}
                    </span>{/* Cierra el texto */}
                  </label>// Cierra la etiqueta
                ))}{/* Cierra los métodos */}
              </fieldset>{/* Cierra opciones de pago */}

              {metodoPago === 'yape' ? ( // Muestra campos de Yape
                <div className="mt-4">{/* Contenedor de Yape */}
                  <label htmlFor="celularYape" className={claseEtiqueta}>{/* Etiqueta del celular */}
                    {/* Texto de la etiqueta */}
                    Celular asociado a Yape (9 dígitos)
                  </label>{/* Cierra la etiqueta */}
                  <input
                    /* Identificador del campo */
                    id="celularYape"
                    /* Nombre del campo */
                    name="celularYape"
                    /* Tipo teléfono */
                    type="tel"
                    /* Teclado numérico */
                    inputMode="numeric"
                    /* Desactiva autocompletado */
                    autoComplete="off"
                    /* Limita a 9 dígitos */
                    maxLength={9}
                    /* Valor controlado */
                    value={celularYape}
                    /* Filtra solo dígitos */
                    onChange={(event) => {
                      setCelularYape(event.target.value.replace(/\D/g, '').slice(0, 9)) // Guarda hasta 9 dígitos
                      setErroresPago((prev) => ({ ...prev, celularYape: '' })) // Limpia el error del celular
                    /* Cierra el manejador */
                    }}
                    /* Estilos del campo */
                    className={claseInput}
                    /* Texto de ejemplo */
                    placeholder="000000000"
                  />{/* Cierra el campo */}
                  {erroresPago.celularYape && ( // Muestra error si existe
                    <p role="alert">{erroresPago.celularYape}</p>// Muestra el error
                  )}{/* Cierra el error */}
                </div>// Cierra campos de Yape
              ) : ( // Muestra campos de tarjeta
                <div className="mt-4 space-y-4">{/* Contenedor de tarjeta */}
                  <div>{/* Campo del titular */}
                    <label htmlFor="titularTarjeta" className={claseEtiqueta}>{/* Etiqueta del titular */}
                      {/* Texto de la etiqueta */}
                      Titular ficticio
                    </label>{/* Cierra la etiqueta */}
                    <input
                      /* Identificador del campo */
                      id="titularTarjeta"
                      /* Nombre del campo */
                      name="titularTarjeta"
                      /* Tipo de texto */
                      type="text"
                      /* Desactiva autocompletado */
                      autoComplete="off"
                      /* Valor controlado */
                      value={titularTarjeta}
                      /* Actualiza el titular */
                      onChange={(event) => {
                        setTitularTarjeta(event.target.value) // Guarda el titular
                        setErroresPago((prev) => ({ ...prev, titularTarjeta: '' })) // Limpia el error del titular
                      /* Cierra el manejador */
                      }}
                      /* Estilos del campo */
                      className={claseInput}
                      /* Texto de ejemplo */
                      placeholder="Cliente de prueba"
                    />{/* Cierra el campo */}
                  </div>{/* Cierra el campo del titular */}
                  {erroresPago.titularTarjeta && ( // Muestra error si existe
                    <p role="alert">{erroresPago.titularTarjeta}</p>// Muestra el error
                  )}{/* Cierra el error */}

                  <div>{/* Campo del número */}
                    <label htmlFor="numeroTarjeta" className={claseEtiqueta}>{/* Etiqueta del número */}
                      {/* Texto de la etiqueta */}
                      Número de tarjeta de prueba
                    </label>{/* Cierra la etiqueta */}
                    <input
                      /* Identificador del campo */
                      id="numeroTarjeta"
                      /* Nombre del campo */
                      name="numeroTarjeta"
                      /* Tipo de texto */
                      type="text"
                      /* Teclado numérico */
                      inputMode="numeric"
                      /* Desactiva autocompletado */
                      autoComplete="off"
                      /* Limita visualmente a 19 */
                      maxLength={19}
                      /* Agrupa en bloques de cuatro */
                      value={numeroTarjeta.replace(/(.{4})/g, '$1 ').trim()}
                      /* Filtra solo dígitos */
                      onChange={(event) => {
                        setNumeroTarjeta(event.target.value.replace(/\D/g, '').slice(0, 16)) // Guarda hasta 16 dígitos
                        setErroresPago((prev) => ({ ...prev, numeroTarjeta: '' })) // Limpia el error del número
                      /* Cierra el manejador */
                      }}
                      /* Estilos del campo */
                      className={claseInput}
                      /* Texto de ejemplo */
                      placeholder="0000 0000 0000 0000"
                    />{/* Cierra el campo */}
                  </div>{/* Cierra el campo del número */}
                  {erroresPago.numeroTarjeta && ( // Muestra error si existe
                    <p role="alert">{erroresPago.numeroTarjeta}</p>// Muestra el error
                  )}{/* Cierra el error */}
                </div>// Cierra los campos de tarjeta
              )}{/* Cierra campos de pago */}

              {errorPedido && ( // Muestra error general si existe
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{/* Aviso de error */}
                  {/* Muestra el error del pedido */}
                  ⚠️ {errorPedido}
                  <p className="mt-2 text-xs">{/* Texto adicional */}
                    {/* Consejo ante fallos de conexión */}
                    Si el error fue de conexión, vuelve a intentar el mismo
                    {/* Continúa el consejo */}
                    pedido sin cambiar sus datos.
                  </p>{/* Cierra el consejo */}
                </div>// Cierra el aviso
              )}{/* Cierra el error general */}

              <div className="mt-6 flex justify-end">{/* Alinea el botón */}
                <button
                  /* Envía el formulario */
                  type="submit"
                  /* Desactiva mientras procesa */
                  disabled={procesando}
                  /* Estilos del botón */
                  className="w-full rounded-full bg-leaf-600 px-7 py-3 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-60 sm:w-auto"
                >{/* Cierra la apertura */}
                  {/* Texto del botón */}
                  Pagar
                </button>{/* Cierra el botón */}
              </div>{/* Cierra contenedor del botón */}
        </form>{/* Cierra el formulario */}
      </div>{/* Cierra el contenedor del formulario */}

      {procesando && ( // Muestra carga si está procesando
        <div className="fixed inset-0 z-50 grid place-items-center bg-brand-950/60 backdrop-blur-sm">{/* Fondo de la pantalla de carga */}
          <div className="mx-4 w-full max-w-sm rounded-[2rem] bg-brand-50 p-8 text-center shadow-2xl">{/* Tarjeta del aviso */}
            <span className="mx-auto block h-14 w-14 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />{/* Indicador giratorio */}
            <h2 className="mt-5 font-display text-xl font-bold text-brand-900">{/* Inicia el título de carga */}
              {/* Texto del título */}
              Procesando pago de demostración
            </h2>{/* Cierra el título */}
            <p className="mt-2 text-sm text-brand-600">{/* Inicia el mensaje */}
              {/* Aviso de no cerrar */}
              Estamos registrando el pago y el pedido. No cierres esta ventana.
            </p>{/* Cierra el mensaje */}
          </div>{/* Cierra la tarjeta */}
        </div>// Cierra la pantalla de carga
      )}{/* Cierra el estado de carga */}
    </div>// Cierra el contenedor principal
  ) // Cierra el retorno principal
} // Cierra el componente Checkout

