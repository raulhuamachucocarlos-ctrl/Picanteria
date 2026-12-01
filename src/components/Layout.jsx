// Plantilla compartida por todas las páginas con navbar, contenido y asistente.
import { useEffect } from 'react' // Importa el hook useEffect
import { Outlet, useLocation } from 'react-router-dom' // Importa salida y ubicación
import Asistente from './Asistente.jsx' // Importa el asistente virtual
import Navbar from './Navbar.jsx' // Importa la barra superior

// Al cambiar de ruta, vuelve al inicio de la página (las rutas comparten scroll).
function ScrollToTop() { // Define el desplazamiento al inicio
  const { pathname } = useLocation() // Obtiene la ruta actual
  useEffect(() => { // Aplica el efecto al cambiar de ruta
    window.scrollTo({ top: 0, behavior: 'instant' }) // Sube al inicio sin animación
  }, [pathname]) // Depende de la ruta activa
  return null // No renderiza elementos
} // Fin de ScrollToTop

export default function Layout() { // Define la plantilla general
  return ( // Devuelve la estructura común
    <div className="flex min-h-screen flex-col"> {/* Contenedor principal de la página */}
      <ScrollToTop /> {/* Desplaza al inicio */}
      <Navbar /> {/* Muestra la barra superior */}
      <main className="flex-1"> {/* Área del contenido */}
        <Outlet /> {/* Renderiza la página activa */}
      </main> {/* Cierra el contenido */}
      {/* Asistente virtual (Socket.IO + Ollama), disponible en todas las rutas */}
      <Asistente /> {/* Muestra el asistente */}
    {/* Cierra el contenedor */}
    </div>
  ) // Fin del retorno
} // Fin de Layout
