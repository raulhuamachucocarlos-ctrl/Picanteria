// Punto de entrada: monta la aplicación en el div #root.
// Aquí se enganchan React, el Router y los estilos globales.
import { StrictMode } from 'react' // Importa el modo estricto de React
import { createRoot } from 'react-dom/client' // Importa la función para crear la raíz
import { BrowserRouter } from 'react-router-dom' // Importa el enrutador con URL limpias
import App from './App.jsx' // Importa el componente principal
import './index.css' // Carga los estilos globales

// StrictMode detecta problemas en desarrollo; BrowserRouter habilita las rutas con URL limpias.
createRoot(document.getElementById('root')).render( // Crea la raíz en el div principal
  <StrictMode>{/* Activa las comprobaciones de desarrollo */}
    <BrowserRouter>{/* Habilita el enrutamiento por URL */}
      <App />{/* Renderiza la aplicación */}
    </BrowserRouter>{/* Cierra el enrutador */}
    {/* Cierra el contenedor de modo estricto */}
  </StrictMode>,
) // Cierra la llamada de renderizado
