// =============================================
// database.js - Conexión a MongoDB con Mongoose
// =============================================
// Este archivo gestiona la conexión a MongoDB.
// Al importarlo en index.js, Mongoose se conecta automáticamente.
// Los eventos "open", "disconnected" y "error" nos informan del estado.
// Estructura idéntica al Proyecto 1 (LittleCaesars).

import mongoose from "mongoose";
import { config } from "./config.js";

// Conectamos a la base de datos usando la URI del archivo .env
mongoose.connect(config.db.uri);

// Referencia a la conexión activa de Mongoose
const connection = mongoose.connection;

// Se dispara cuando la conexión con MongoDB se establece exitosamente
connection.once("open", () => {
  console.log("✅ Base de datos conectada:", config.db.uri);
});

// Se dispara si la conexión se pierde (caída de red, reinicio de BD, etc.)
connection.on("disconnected", () => {
  console.log("⚠️  Base de datos desconectada");
});

// Se dispara ante cualquier error de conexión
connection.on("error", (error) => {
  console.error("❌ Error en la base de datos:", error);
});
