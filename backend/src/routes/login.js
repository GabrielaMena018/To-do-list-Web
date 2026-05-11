// src/routes/login.js
import express from "express";
import loginController from "../controllers/loginController.js";

const router = express.Router();

// POST /api/login → autentica al usuario y devuelve los tokens JWT
router.route("/").post(loginController.login);

export default router;
