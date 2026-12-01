// Página 404: se muestra con el comodín "*" para rutas inexistentes.
import { Link } from 'react-router-dom' // Importa el enlace de navegación

export default function NotFound() { // Define la página de error
  return ( // Devuelve el contenido de la página
    <div className="mx-auto grid max-w-2xl place-items-center px-4 py-24 text-center">{/* Centra el contenido */}
      <p className="text-7xl">🌶️</p>{/* Muestra un ají decorativo */}
      <h1 className="mt-4 font-display text-4xl font-bold text-brand-950">{/* Encabezado del error */}
        {/* Texto del encabezado */}
        Página no encontrada
      </h1>{/* Cierra el encabezado */}
      <p className="mt-3 text-brand-700">{/* Explica el error */}
        {/* Describe la página ausente */}
        Parece que este plato no está en la carta. Vuelve al inicio para seguir
        disfrutando.
      </p>{/* Cierra la explicación */}
      {/* Enlace para volver al inicio */}
      <Link
        /* Ruta de inicio */
        to="/"
        /* Estilo del enlace */
        className="mt-6 rounded-full bg-brand-600 px-7 py-3 text-sm font-semibold text-brand-50 transition hover:bg-brand-700"
      >{/* Cierra la etiqueta */}
        {/* Texto del enlace */}
        Volver al inicio
      </Link>{/* Cierra el enlace */}
    {/* Cierra el contenedor */}
    </div>
  ) // Cierra el valor devuelto
} // Cierra el componente
