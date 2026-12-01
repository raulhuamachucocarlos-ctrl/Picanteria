import tailwindcss from '@tailwindcss/vite' // Importa el plugin de Tailwind
import react from '@vitejs/plugin-react' // Importa el plugin de React
import { defineConfig } from 'vite' // Importa la utilidad de configuración
import { montarAsistente } from './server/asistente.js' // Importa el montaje del asistente

function asistente() { // Define el plugin del asistente
  return { // Devuelve la configuración del plugin
    name: 'asistente-ollama', // Nombre identificador del plugin
    configureServer(servidor) { // Configura el servidor de desarrollo
      montarAsistente(servidor.httpServer) // Monta el asistente en el servidor
    }, // Cierra la configuración del servidor
    configurePreviewServer(servidor) { // Configura el servidor de vista previa
      montarAsistente(servidor.httpServer) // Monta el asistente en la vista previa
    }, // Cierra la configuración de vista previa
  } // Cierra el objeto del plugin
} // Cierra la función asistente

const proxyApi = { // Define los proxys de la API
  '/api': { // Proxy para las rutas de API
    target: 'http://localhost:4000', // Destino del servidor backend
    changeOrigin: true, // Ajusta el origen de la petición
  }, // Cierra la regla del proxy API
  '/uploads': { // Proxy para archivos subidos
    target: 'http://localhost:4000', // Destino del servidor de archivos
    changeOrigin: true, // Ajusta el origen de la petición
  }, // Cierra la regla de uploads
} // Cierra el objeto de proxys

export default defineConfig({ // Exporta la configuración de Vite
  plugins: [react(), tailwindcss(), asistente()], // Activa React, Tailwind y el asistente
  server: { // Configuración del servidor de desarrollo
    host: '0.0.0.0', // Escucha en todas las interfaces
    proxy: proxyApi, // Aplica los proxys definidos
  }, // Cierra la configuración del servidor
  preview: { // Configuración de la vista previa
    proxy: proxyApi, // Aplica los proxys en vista previa
  }, // Cierra la configuración de vista previa
}) // Cierra la configuración exportada
