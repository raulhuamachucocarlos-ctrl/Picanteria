// Modo independiente del asistente: `npm run server`.
// En el día a día no hace falta ejecutarlo: vite.config.js ya monta el
// asistente en el propio servidor de Vite (dev y preview).
import { createServer } from 'node:http' // Importa el constructor de servidor HTTP.
import { montarAsistente } from './asistente.js' // Importa la función de montaje del asistente.

const PUERTO = Number(process.env.PORT ?? 3001) // Lee el puerto del entorno o usa el 3001.

const httpServer = createServer((_req, res) => { // Crea el servidor HTTP con respuesta simple.
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }) // Envía cabeceras de texto UTF-8.
  res.end('Asistente Sabor Arequipeño: servidor Socket.IO activo\n') // Responde con mensaje de activo.
}) // Cierra la creación del servidor HTTP.

montarAsistente(httpServer) // Monta Socket.IO sobre el servidor HTTP.

httpServer.listen(PUERTO, () => { // Escucha peticiones en el puerto elegido.
  console.log(`Asistente escuchando en http://localhost:${PUERTO}`) // Muestra la URL de escucha.
}) // Cierra la función de arranque.
