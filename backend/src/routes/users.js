// src/routes/users.js
import express from "express";
import usersController from "../controllers/usersController.js";
import authRequired from "../middlewares/authRequired.js";

const router = express.Router();

// GET /api/users/me → ver perfil del usuario autenticado
// PUT /api/users/me → actualizar nombre/contraseña
router.route("/me")
  .get(authRequired, usersController.getProfile)
  .put(authRequired, usersController.updateProfile);

export default router;
