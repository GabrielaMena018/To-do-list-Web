// =============================================
// src/shared/jwt.js - Manejo de Tokens JWT
// =============================================
// Centraliza la creación y verificación de tokens JWT.
//
// FLUJO DE TOKENS:
//   - Access Token: Vida corta (15 minutos). Se envía en el header Authorization.
//     El frontend lo guarda en memoria o sessionStorage.
//   - Refresh Token: Vida larga (7 días). Se envía como cookie HttpOnly segura.
//     El frontend lo usa para renovar el Access Token sin pedir login de nuevo.
//
// CÓMO FUNCIONA:
//   1. Login exitoso → generateAccessToken() + generateRefreshToken()
//   2. Access Token expira → frontend llama /api/refresh con el Refresh Token
//   3. El servidor verifica el Refresh Token y emite un nuevo Access Token
//   4. Logout → el Refresh Token en cookie se borra

import jwt from "jsonwebtoken";
import { config } from "../../config.js";

// ── Access Token ──────────────────────────────────────────────────────────────

/**
 * Genera un Access Token JWT con los datos del usuario.
 * @param {object} payload - Datos a incluir (id, email)
 * @returns {string} Token firmado con expiración de 15 minutos
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: "15m" });
};

/**
 * Verifica y decodifica un Access Token.
 * @param {string} token - El JWT a verificar
 * @returns {object|null} Payload decodificado o null si es inválido/expirado
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    return null; // Token inválido, expirado o mal formado
  }
};

// ── Refresh Token ─────────────────────────────────────────────────────────────

/**
 * Genera un Refresh Token JWT de larga duración.
 * @param {object} payload - Datos del usuario (generalmente solo el id)
 * @returns {string} Token firmado con expiración de 7 días
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: "7d" });
};

/**
 * Verifica y decodifica un Refresh Token.
 * @param {string} token - El Refresh Token a verificar
 * @returns {object|null} Payload decodificado o null si es inválido/expirado
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret);
  } catch {
    return null; // Refresh Token inválido o expirado → debe hacer login de nuevo
  }
};
