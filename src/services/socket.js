// Conexión WebSocket con el asistente.
// Por defecto usa el mismo origen que la página: vite.config.js monta
// Socket.IO en el servidor de Vite, así que `npm run dev` ya lo trae activo.
// (Se puede forzar otra URL definiendo VITE_ASISTENTE_URL en un .env.)
import { io } from 'socket.io-client' // Importa el cliente de Socket.IO.

const URL_ASISTENTE = import.meta.env.VITE_ASISTENTE_URL // Lee la URL del asistente desde el entorno.

// Define la configuración de la conexión.
const OPCIONES = {
  autoConnect: false, // Evita conectar automáticamente al cargar.
  // Reintenta de forma indefinida con backoff corto: si el servidor se
  // reinicia, el chat se reconecta solo y sin avisos.
  reconnection: true, // Habilita la reconexión automática del chat.
  reconnectionDelay: 500, // Espera medio segundo antes de reintentar.
  reconnectionDelayMax: 3000, // Limita la espera máxima a tres segundos.
  timeout: 4000, // Establece cuatro segundos de tiempo de espera.
} // Cierra la configuración de la conexión.

export const socket = URL_ASISTENTE ? io(URL_ASISTENTE, OPCIONES) : io(OPCIONES) // Crea y exporta el socket según la URL configurada.
