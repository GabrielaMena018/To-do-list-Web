// =============================================
// config.js - Configuración global del backend
// =============================================
// Este archivo centraliza todas las variables de entorno
// en un solo objeto exportable, igual que en el Proyecto 1.
// Al importar "config" en cualquier archivo, tienes acceso
// a todos los valores de .env sin llamar dotenv.config() múltiples veces.

import dotenv from "dotenv";

// Cargamos las variables de entorno desde el archivo .env
dotenv.config();

export const config = {
  // Puerto donde correrá el servidor
  server: {
    port: process.env.PORT || 4000,
  },

  // Configuración de la base de datos MongoDB
  db: {
    uri: process.env.MONGO_URI || "mongodb://localhost:27017/todolistDB",
  },

  // Tokens JWT: acceso y refresco
  jwt: {
    secret: process.env.JWT_SECRET,           // Firma el Access Token
    refreshSecret: process.env.JWT_REFRESH_SECRET, // Firma el Refresh Token
  },

  // Configuración de email para Nodemailer (recuperación de contraseña)
  email: {
    user: process.env.USER_EMAIL,
    password: process.env.USER_PASSWORD,
  },

  // URL del frontend permitida en CORS
  frontend: {
    url: process.env.FRONTEND_URL || "http://localhost:5173",
  },

  // Clave para encriptar/desencriptar datos con la librería crypto
  crypto: {
    key: process.env.CRYPTO_KEY,
  },
};
