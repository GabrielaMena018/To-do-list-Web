// src/routes/logout.js
import express from "express";
import logoutController from "../controllers/logoutController.js";

const router = express.Router();

// POST /api/logout → cierra la sesión borrando la cookie del Refresh Token
router.route("/").post(logoutController.logout);

export default router;
