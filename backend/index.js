// =============================================
// index.js - Punto de entrada del servidor
// =============================================
// Este es el archivo que arranca todo:
// 1. Importa app.js (donde están los middlewares y rutas)
// 2. Importa database.js (activa la conexión a MongoDB)
// 3. Levanta el servidor en el puerto configurado
// Idéntico en estructura al Proyecto 1 (LittleCaesars).

import app from "./app.js";
import "./database.js"; // Al importar este archivo se ejecuta la conexión a MongoDB
import { config } from "./config.js";

// Función principal que inicia el servidor Express
async function main() {
  const PORT = config.server.port;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📋 To-Do List API lista para recibir peticiones`);
  });
}

// Ejecutamos la función principal
main();
