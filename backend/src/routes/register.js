// src/routes/register.js
import express from "express";
import registerController from "../controllers/registerController.js";

const router = express.Router();

// POST /api/register → crea un nuevo usuario en la base de datos
router.route("/").post(registerController.register);

export default router;
