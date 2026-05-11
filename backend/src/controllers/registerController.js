// =============================================
// src/controllers/registerController.js - Registro de Usuarios
// =============================================
// Maneja el registro de nuevos usuarios.
//
// FLUJO:
//   1. Recibe: { name, email, password }
//   2. Verifica que el email no esté ya registrado
//   3. Encripta la contraseña con bcryptjs (10 rondas de salt)
//   4. Guarda el nuevo usuario en MongoDB
//   5. Responde con éxito (no loguea automáticamente)
//
// SEGURIDAD:
//   - La contraseña NUNCA se guarda en texto plano
//   - bcrypt.hash() es irreversible: no se puede "desencriptar"
//   - Para verificar: bcrypt.compare(passwordIngresada, hashGuardado)

import User from "../models/user.js";
import HttpResponses from "../traits/HttpResponses.js";
import bcrypt from "bcryptjs";

const registerController = {};

// ── POST /api/register ────────────────────────────────────────────────────────
// Registra un nuevo usuario en la base de datos
// BODY esperado: { name, email, password }
registerController.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validaciones básicas de campos obligatorios
    if (!name || !email || !password) {
      return HttpResponses.badRequest(res, "Nombre, email y contraseña son obligatorios");
    }

    if (password.length < 6) {
      return HttpResponses.badRequest(res, "La contraseña debe tener al menos 6 caracteres");
    }

    // Verificamos si ya existe un usuario con ese email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return HttpResponses.conflict(res, "Este email ya está registrado. Intenta iniciar sesión");
    }

    // Encriptamos la contraseña con bcryptjs
    // El número 10 son las "rondas de salt" (más alto = más seguro pero más lento)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Creamos el nuevo usuario con la contraseña encriptada
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword, // Guardamos el hash, NUNCA el texto plano
    });

    const savedUser = await newUser.save();

    // Retornamos el usuario sin la contraseña (no la enviamos al cliente)
    const { password: _, ...userWithoutPassword } = savedUser.toObject();

    return HttpResponses.created(
      res,
      userWithoutPassword,
      "Usuario registrado correctamente. Ya puedes iniciar sesión",
    );
  } catch (error) {
    return HttpResponses.serverError(res, "Error al registrar el usuario", error.message);
  }
};

export default registerController;
