// =============================================
// src/controllers/loginController.js - Inicio de Sesión
// =============================================
// Maneja la autenticación de usuarios con JWT.
//
// FLUJO:
//   1. Recibe: { email, password }
//   2. Busca el usuario en MongoDB por email
//   3. Compara la password ingresada con el hash guardado (bcrypt.compare)
//   4. Si todo está bien:
//      a. Genera un Access Token (15 min) con generateAccessToken()
//      b. Genera un Refresh Token (7 días) con generateRefreshToken()
//      c. Envía el Refresh Token como cookie HttpOnly (más seguro)
//      d. Envía el Access Token en el body de la respuesta
//   5. El frontend guarda el Access Token y lo envía en cada petición protegida
//
// SEGURIDAD:
//   - La cookie HttpOnly no puede ser accedida por JavaScript del cliente
//   - Esto protege el Refresh Token de ataques XSS
//   - El Access Token de corta duración limita el daño si es robado

import User from "../models/user.js";
import HttpResponses from "../traits/HttpResponses.js";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken } from "../shared/jwt.js";

const loginController = {};

// ── POST /api/login ───────────────────────────────────────────────────────────
// Autentica al usuario y devuelve los tokens JWT
// BODY esperado: { email, password }
loginController.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validación básica
    if (!email || !password) {
      return HttpResponses.badRequest(res, "Email y contraseña son obligatorios");
    }

    // Buscamos el usuario por email (insensible a mayúsculas)
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Mensaje genérico para no revelar si el email existe o no
      return HttpResponses.unauthorized(res, "Credenciales incorrectas");
    }

    // Comparamos la contraseña ingresada con el hash guardado en MongoDB
    // bcrypt.compare() retorna true/false
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return HttpResponses.unauthorized(res, "Credenciales incorrectas");
    }

    // Payload que irá dentro del JWT (no incluimos datos sensibles como la contraseña)
    const tokenPayload = {
      id: user._id,
      email: user.email,
      name: user.name,
    };

    // Generamos ambos tokens
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken({ id: user._id });

    // El Refresh Token se envía como cookie HttpOnly (NO accesible desde JS)
    // Duración: 7 días = 7 * 24 * 60 * 60 * 1000 ms
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,    // No accesible desde JavaScript del cliente (protege contra XSS)
      secure: process.env.NODE_ENV === "production", // Solo HTTPS en producción
      sameSite: "strict", // Protege contra CSRF
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en milisegundos
    });

    // Enviamos el Access Token en el body (el frontend lo guarda en memoria/sessionStorage)
    return HttpResponses.ok(
      res,
      {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      "Inicio de sesión exitoso",
    );
  } catch (error) {
    return HttpResponses.serverError(res, "Error al iniciar sesión", error.message);
  }
};

export default loginController;
