// =============================================
// src/models/user.js - Modelo de Usuarios
// =============================================
// Define la estructura de un documento "user" en MongoDB.
// La contraseña se guarda ENCRIPTADA con bcryptjs (nunca en texto plano).
// El campo "resetToken" y "resetTokenExpiry" se usan para recuperar contraseña.
//
// FLUJO DE REGISTRO:
//   1. El usuario envía email + password
//   2. El controlador encripta la password con bcryptjs
//   3. Se guarda el documento en MongoDB
//
// FLUJO DE LOGIN:
//   1. El usuario envía email + password
//   2. Se busca el usuario por email
//   3. Se compara la password con bcrypt.compare()
//   4. Si coincide, se genera un JWT

import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    // Nombre del usuario
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },

    // Email único - se usa para iniciar sesión
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,       // No puede haber dos usuarios con el mismo email
      lowercase: true,    // Guardamos siempre en minúsculas para evitar duplicados
      trim: true,
    },

    // Contraseña encriptada con bcryptjs
    // NUNCA se guarda la contraseña en texto plano
    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
    },

    // Token para recuperación de contraseña (generado con crypto)
    // Se guarda encriptado y se borra después de usarse
    resetToken: {
      type: String,
      default: null,
    },

    // Fecha de expiración del token de recuperación (15 minutos de validez)
    resetTokenExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    // Agrega automáticamente createdAt y updatedAt a cada documento
    timestamps: true,
  },
);

// Exportamos el modelo "users" para usarlo en los controladores
export default model("users", userSchema);
