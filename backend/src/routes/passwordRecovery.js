// src/routes/passwordRecovery.js
import express from "express";
import passwordRecoveryController from "../controllers/passwordRecoveryController.js";

const router = express.Router();

// POST /api/password-recovery/request → envía el código de recuperación al correo
router.route("/request").post(passwordRecoveryController.requestReset);

// POST /api/password-recovery/reset → verifica el código y cambia la contraseña
router.route("/reset").post(passwordRecoveryController.resetPassword);

export default router;
