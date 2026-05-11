// =============================================
// src/controllers/passwordRecoveryController.js - Recuperación de Contraseña
// =============================================
// Maneja el flujo completo de recuperación de contraseña:
//
// PASO 1 - requestReset:
//   POST /api/password-recovery/request
//   { email } → genera código OTP con crypto → lo envía por correo con Nodemailer
//
// PASO 2 - verifyCode:
//   POST /api/password-recovery/verify
//   { email, code } → verifica el código y retorna un token temporal
//
// PASO 3 - resetPassword:
//   POST /api/password-recovery/reset
//   { email, code, newPassword } → verifica el código y cambia la contraseña
//
// USO DE CRYPTO:
//   - crypto.randomInt() genera un número aleatorio seguro de 6 dígitos
//   - El código se encripta con crypto antes de guardarlo en MongoDB
//   - Así si alguien accede a la BD no puede ver el código directamente

import User from "../models/user.js";
import HttpResponses from "../traits/HttpResponses.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendPasswordRecoveryEmail } from "../shared/emailService.js";
import { config } from "../../config.js";

const passwordRecoveryController = {};

/**
 * Encripta el código OTP usando AES-256-CBC con la clave del .env
 * Así el código guardado en la BD es ilegible sin la clave
 */
const encryptCode = (code) => {
  const key = Buffer.from(config.crypto.key.padEnd(32).slice(0, 32)); // 32 bytes
  const iv = crypto.randomBytes(16); // Vector de inicialización único
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([cipher.update(code, "utf8"), cipher.final()]);
  // Guardamos iv + encrypted juntos (necesitamos el iv para desencriptar)
  return iv.toString("hex") + ":" + encrypted.toString("hex");
};

/**
 * Desencripta el código OTP para compararlo con el ingresado por el usuario
 */
const decryptCode = (encryptedData) => {
  const [ivHex, encryptedHex] = encryptedData.split(":");
  const key = Buffer.from(config.crypto.key.padEnd(32).slice(0, 32));
  const iv = Buffer.from(ivHex, "hex");
  const encryptedBuffer = Buffer.from(encryptedHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  const decrypted = Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
  return decrypted.toString("utf8");
};

// ── PASO 1: Solicitar código de recuperación ──────────────────────────────────
// POST /api/password-recovery/request
// BODY: { email }
passwordRecoveryController.requestReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return HttpResponses.badRequest(res, "El email es obligatorio");
    }

    // Buscamos el usuario (respondemos igual si existe o no, por seguridad)
    const user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      // Generamos un código OTP de 6 dígitos con crypto (seguro y aleatorio)
      const resetCode = crypto.randomInt(100000, 999999).toString();

      // Encriptamos el código antes de guardarlo en MongoDB
      const encryptedCode = encryptCode(resetCode);

      // Guardamos el código encriptado con expiración de 15 minutos
      user.resetToken = encryptedCode;
      user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min
      await user.save();

      // Enviamos el código por correo con Nodemailer
      await sendPasswordRecoveryEmail(user.email, resetCode);
    }

    // Respondemos igual sin importar si el usuario existe (no revelamos si el email está registrado)
    return HttpResponses.ok(
      res,
      null,
      "Si el email está registrado, recibirás un código de recuperación",
    );
  } catch (error) {
    return HttpResponses.serverError(res, "Error al procesar la solicitud", error.message);
  }
};

// ── PASO 2: Restablecer contraseña con el código ──────────────────────────────
// POST /api/password-recovery/reset
// BODY: { email, code, newPassword }
passwordRecoveryController.resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return HttpResponses.badRequest(res, "Email, código y nueva contraseña son obligatorios");
    }

    if (newPassword.length < 6) {
      return HttpResponses.badRequest(res, "La contraseña debe tener al menos 6 caracteres");
    }

    // Buscamos el usuario con un token activo (no expirado)
    const user = await User.findOne({
      email: email.toLowerCase(),
      resetToken: { $ne: null },                          // Tiene token
      resetTokenExpiry: { $gt: new Date() },              // El token no expiró
    });

    if (!user) {
      return HttpResponses.badRequest(res, "Código inválido o expirado. Solicita uno nuevo");
    }

    // Desencriptamos el código guardado y lo comparamos con el ingresado
    const decryptedCode = decryptCode(user.resetToken);
    if (decryptedCode !== code.trim()) {
      return HttpResponses.badRequest(res, "Código incorrecto");
    }

    // Código válido: encriptamos la nueva contraseña y la guardamos
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = null;        // Borramos el token de recuperación usado
    user.resetTokenExpiry = null;  // Borramos la fecha de expiración
    await user.save();

    return HttpResponses.ok(res, null, "Contraseña restablecida correctamente. Ya puedes iniciar sesión");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al restablecer la contraseña", error.message);
  }
};

export default passwordRecoveryController;
