// =============================================
// src/controllers/logoutController.js - Cierre de Sesión
// =============================================
// Maneja el cierre de sesión limpiando la cookie del Refresh Token.
//
// FLUJO:
//   1. El frontend llama POST /api/logout
//   2. El servidor borra la cookie "refreshToken"
//   3. El frontend borra el Access Token de su almacenamiento
//   4. El usuario queda desautenticado

import HttpResponses from "../traits/HttpResponses.js";

const logoutController = {};

// ── POST /api/logout ──────────────────────────────────────────────────────────
// Cierra la sesión borrando la cookie del Refresh Token
logoutController.logout = (req, res) => {
  try {
    // Limpiamos la cookie del Refresh Token
    // clearCookie con las mismas opciones que se creó (importante para que funcione)
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return HttpResponses.ok(res, null, "Sesión cerrada correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al cerrar sesión", error.message);
  }
};

export default logoutController;
