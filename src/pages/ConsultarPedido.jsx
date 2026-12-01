
import { useEffect, useState } from 'react' // Importa los hooks de React
import { Link } from 'react-router-dom' // Importa el enlace de navegación

export default function ConsultarPedido() { // Define la página de consulta
  const [ultimoPedido, setUltimoPedido] = useState(null) // Guarda el último pedido local

  useEffect(() => { // Lee el pedido guardado al montar
    try { // Prepara la captura de errores
      const guardado = localStorage.getItem('chela-ultimo-pedido') // Lee el pedido guardado

      if (guardado) { // Comprueba si hay datos guardados
        const datos = JSON.parse(guardado) // Convierte el texto en objeto

        if (datos.codigo && datos.trackingCode) { // Valida código y seguimiento
          setUltimoPedido(datos) // Guarda el pedido en el estado
        } // Cierra la validación de campos
      } // Cierra la condición de datos
    } catch { // Captura errores de lectura
      setUltimoPedido(null) // Deja el estado sin pedido
    } // Cierra la captura de errores
  }, []) // Ejecuta el efecto solo al montar

  return ( // Devuelve la interfaz de consulta
    <main className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-10">{/* Centra la página */}
      <section className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">{/* Tarjeta de consulta */}
        <div className="text-5xl mb-4">📋</div>{/* Muestra el icono de portapapeles */}

        <h1 className="text-2xl font-bold text-gray-800">{/* Encabezado principal */}
          {/* Título de la consulta */}
          Consultar mi pedido
        </h1>{/* Cierra el encabezado */}

        <p className="text-gray-600 mt-3">{/* Texto introductorio */}
          {/* Explica la función de la página */}
          Consulta el estado actualizado de tu pedido en Sabor Arequipeño.
        </p>{/* Cierra el texto introductorio */}

        {ultimoPedido ? ( // Muestra el pedido si existe
          <div className="mt-7">{/* Contenedor del pedido */}
            <p className="text-sm text-gray-500">{/* Explica el resultado */}
              {/* Indica que se encontró el pedido */}
              Encontramos tu último pedido en este dispositivo.
            </p>{/* Cierra la explicación */}

            <p className="text-xl font-bold text-orange-700 mt-2">{/* Resalta el código */}
              {ultimoPedido.codigo}{/* Muestra el código del pedido */}
            </p>{/* Cierra el código resaltado */}

            {/* Enlace al estado del pedido */}
            <Link
              /* Enlaza con el seguimiento del pedido */
              to={`/pedido/${ultimoPedido.trackingCode}`}
              /* Aplica estilo al botón */
              className="block mt-5 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3 rounded-xl"
            >{/* Cierra la etiqueta del enlace */}
              {/* Texto del enlace al seguimiento */}
              Ver estado de mi pedido
            </Link>{/* Cierra el enlace */}
          {/* Cierra el contenedor del pedido */}
          </div>
        ) : ( // Muestra el mensaje alternativo
          <div className="mt-7 bg-orange-50 rounded-xl p-5">{/* Aviso sin pedido */}
            <p className="font-semibold text-gray-800">{/* Mensaje destacado */}
              {/* Informa que no hay pedido */}
              No encontramos un pedido reciente.
            </p>{/* Cierra el mensaje destacado */}
            <p className="text-sm text-gray-600 mt-2">{/* Texto de ayuda */}
              {/* Explica cómo usar el enlace de seguimiento */}
              Si realizaste tu pedido desde otro dispositivo o navegador,
              necesitarás el enlace de seguimiento que recibiste al finalizarlo.
            </p>{/* Cierra el texto de ayuda */}
          {/* Cierra el aviso sin pedido */}
          </div>
        )}{/* Cierra el condicional */}

        {/* Enlace para volver al inicio */}
        <Link
          /* Ruta de inicio */
          to="/"
          /* Estilo del enlace */
          className="inline-block mt-7 text-orange-700 font-semibold hover:underline"
        >{/* Cierra la etiqueta */}
          {/* Texto para volver al inicio */}
          Volver al inicio
        </Link>{/* Cierra el enlace al inicio */}
      </section>{/* Cierra la tarjeta */}
    {/* Cierra la página */}
    </main>
  ) // Cierra el valor devuelto
} // Cierra el componente
