// =============================================
// src/middlewares/authRequired.js - Middleware de Autenticación
// =============================================
// Este middleware protege las rutas que requieren autenticación.
// Se ejecuta ANTES del controlador en cada ruta protegida.
//
// FLUJO:
//   1. El cliente envía la petición con el header: Authorization: Bearer <token>
//   2. Este middleware extrae el token del header
//   3. Verifica que el token sea válido con verifyAccessToken()
//   4. Si es válido: guarda los datos del usuario en req.user y pasa al controlador
//   5. Si no es válido: responde con 401 Unauthorized y corta la cadena
//
// CÓMO PROTEGER UNA RUTA:
//   import authRequired from "../middlewares/authRequired.js";
//   router.route("/").get(authRequired, miControlador.miMetodo)
//
// CÓMO ACCEDER AL USUARIO EN EL CONTROLADOR:
//   const userId = req.user.id;  // ID del usuario autenticado

import { verifyAccessToken } from "../shared/jwt.js";
import HttpResponses from "../traits/HttpResponses.js";

/**
 * Middleware que valida el Access Token JWT.
 * Si el token es válido, adjunta el payload a req.user y llama a next().
 * Si el token es inválido o falta, responde con 401 Unauthorized.
 */
const authRequired = (req, res, next) => {
  // Extraemos el header Authorization de la petición
  const authHeader = req.headers["authorization"];

  // El formato debe ser: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return HttpResponses.unauthorized(
      res,
      "Token de acceso no proporcionado. Incluye el header Authorization: Bearer <token>",
    );
  }

  // Extraemos solo el token (quitamos el prefijo "Bearer ")
  const token = authHeader.split(" ")[1];

  // Verificamos y decodificamos el token
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    // El token es inválido, expirado o fue manipulado
    return HttpResponses.unauthorized(
      res,
      "Token inválido o expirado. Inicia sesión nuevamente",
    );
  }

  // Token válido: guardamos los datos del usuario en req.user
  // Así el controlador puede saber qué usuario está haciendo la petición
  req.user = decoded; // { id, email, iat, exp }

  // Pasamos al siguiente middleware o controlador
  next();
};

export default authRequired;
