// =============================================
// src/shared/emailService.js - Servicio de Email con Nodemailer
// =============================================
// Maneja el envío de correos electrónicos usando Nodemailer.
// Se usa para enviar el código de recuperación de contraseña.
//
// CONFIGURACIÓN NECESARIA en .env:
//   USER_EMAIL=tu_correo@gmail.com
//   USER_PASSWORD=tu_contraseña_de_aplicacion_gmail
//
// Para Gmail: necesitas crear una "Contraseña de aplicación" en:
//   Google Account → Seguridad → Verificación en 2 pasos → Contraseñas de app

import nodemailer from "nodemailer";
import { config } from "../../config.js";

/**
 * Crea el transporter de Nodemailer con las credenciales del .env.
 * El transporter es el objeto que "envía" los correos a través del servidor SMTP.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail", // Usamos Gmail como proveedor de correo
    auth: {
      user: config.email.user,     // Tu correo de Gmail
      pass: config.email.password, // Contraseña de aplicación de Gmail
    },
  });
};

/**
 * Envía el correo de recuperación de contraseña con el código OTP.
 *
 * @param {string} toEmail - Correo del destinatario
 * @param {string} resetCode - Código de 6 dígitos generado con crypto
 * @returns {Promise<void>}
 *
 * CÓMO SE USA:
 *   await sendPasswordRecoveryEmail("usuario@gmail.com", "482930");
 */
export const sendPasswordRecoveryEmail = async (toEmail, resetCode) => {
  const transporter = createTransporter();

  // Opciones del correo: de, para, asunto y cuerpo HTML
  const mailOptions = {
    from: `"To-Do List App" <${config.email.user}>`, // Remitente
    to: toEmail,                                       // Destinatario
    subject: "🔐 Recuperación de contraseña - To-Do List",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #f9f5ff; border-radius: 16px; padding: 32px;">
        <h2 style="color: #7c3aed; text-align: center; margin-bottom: 8px;">Recupera tu contraseña</h2>
        <p style="color: #6b7280; text-align: center; margin-bottom: 24px;">
          Usa el siguiente código para restablecer tu contraseña. 
          <strong>Expira en 15 minutos.</strong>
        </p>
        <div style="background: #7c3aed; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <span style="color: white; font-size: 36px; font-weight: bold; letter-spacing: 12px;">
            ${resetCode}
          </span>
        </div>
        <p style="color: #9ca3af; font-size: 13px; text-align: center;">
          Si no solicitaste este código, ignora este correo. Tu cuenta está segura.
        </p>
      </div>
    `,
  };

  // Enviamos el correo y esperamos confirmación
  await transporter.sendMail(mailOptions);
  console.log(`📧 Correo de recuperación enviado a: ${toEmail}`);
};
