// =============================================
// src/controllers/refreshController.js - Renovar Access Token
// =============================================
// Permite al frontend obtener un nuevo Access Token cuando el anterior expiró,
// usando el Refresh Token guardado en la cookie HttpOnly.
//
// FLUJO:
//   1. El Access Token del frontend expiró (después de 15 minutos)
//   2. El frontend llama POST /api/refresh (automáticamente con la cookie)
//   3. El servidor lee el Refresh Token de la cookie
//   4. Si el Refresh Token es válido, genera un nuevo Access Token
//   5. El frontend actualiza su Access Token sin que el usuario note nada
//   6. Si el Refresh Token también expiró → el usuario debe hacer login

import { verifyRefreshToken, generateAccessToken } from "../shared/jwt.js";
import User from "../models/user.js";
import HttpResponses from "../traits/HttpResponses.js";

const refreshController = {};

// ── POST /api/refresh ──────────────────────────────────────────────────────────
// Renueva el Access Token usando el Refresh Token de la cookie
refreshController.refresh = async (req, res) => {
  try {
    // Leemos el Refresh Token de la cookie (llega automáticamente con credentials: "include")
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return HttpResponses.unauthorized(res, "No hay sesión activa. Inicia sesión nuevamente");
    }

    // Verificamos que el Refresh Token sea válido y no haya expirado
    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded) {
      // El Refresh Token expiró o fue manipulado → forzamos nuevo login
      res.clearCookie("refreshToken");
      return HttpResponses.unauthorized(res, "Sesión expirada. Inicia sesión nuevamente");
    }

    // Verificamos que el usuario aún existe en la base de datos
    const user = await User.findById(decoded.id);
    if (!user) {
      res.clearCookie("refreshToken");
      return HttpResponses.unauthorized(res, "Usuario no encontrado");
    }

    // Generamos un nuevo Access Token fresco (15 minutos más)
    const newAccessToken = generateAccessToken({
      id: user._id,
      email: user.email,
      name: user.name,
    });

    return HttpResponses.ok(
      res,
      { accessToken: newAccessToken },
      "Token renovado correctamente",
    );
  } catch (error) {
    return HttpResponses.serverError(res, "Error al renovar el token", error.message);
  }
};

export default refreshController;
