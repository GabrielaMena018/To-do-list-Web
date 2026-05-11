// =============================================
// src/routes/tasks.js - Rutas de Tareas
// =============================================
// Define los endpoints REST para el CRUD de tareas.
// Estructura IDÉNTICA al Proyecto 1 (pizza.js, branches.js):
//   router.route("/").get(...).post(...)
//   router.route("/:id").put(...).delete(...)
//
// TODAS las rutas están protegidas con authRequired:
//   - El usuario debe estar logueado para acceder
//   - Si el token expiró, el servidor responde 401

import express from "express";
import taskController from "../controllers/taskController.js";
import authRequired from "../middlewares/authRequired.js";

const router = express.Router();

// GET  /api/tasks      → listar todas las tareas del usuario
// POST /api/tasks      → crear una nueva tarea
router.route("/")
  .get(authRequired, taskController.getTasks)
  .post(authRequired, taskController.createTask);

// GET    /api/tasks/:id         → obtener una tarea específica
// PUT    /api/tasks/:id         → actualizar una tarea
// DELETE /api/tasks/:id         → eliminar una tarea
router.route("/:id")
  .get(authRequired, taskController.getTaskById)
  .put(authRequired, taskController.updateTask)
  .delete(authRequired, taskController.deleteTask);

// PATCH /api/tasks/:id/toggle  → cambiar estado completado/pendiente
router.route("/:id/toggle")
  .patch(authRequired, taskController.toggleTask);

export default router;
