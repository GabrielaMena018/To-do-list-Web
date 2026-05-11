// =============================================
// src/controllers/taskController.js - CRUD de Tareas
// =============================================
// Contiene las funciones para todas las operaciones CRUD de tareas.
// Estructura IDÉNTICA al Proyecto 1 (pizzaController.js):
//   - taskController es un objeto con métodos
//   - Cada método es una función async que recibe (req, res)
//   - Usamos el modelo Task para interactuar con MongoDB
//   - Usamos HttpResponses para respuestas estandarizadas
//
// ENDPOINTS QUE MANEJA:
//   GET    /api/tasks          → getTasks (listar tareas del usuario)
//   GET    /api/tasks/:id      → getTaskById (obtener una tarea)
//   POST   /api/tasks          → createTask (crear nueva tarea)
//   PUT    /api/tasks/:id      → updateTask (editar una tarea)
//   DELETE /api/tasks/:id      → deleteTask (eliminar una tarea)
//   PATCH  /api/tasks/:id/toggle → toggleTask (cambiar estado completado)
//
// NOTA: Todas las rutas requieren el middleware authRequired,
//       por eso podemos confiar en que req.user.id es válido.

import Task from "../models/task.js";
import HttpResponses from "../traits/HttpResponses.js";

// Objeto controlador - igual que en el Proyecto 1
const taskController = {};

// ── GET /api/tasks ─────────────────────────────────────────────────────────────
// Obtiene TODAS las tareas del usuario autenticado
// Soporta filtros opcionales: ?completed=true, ?priority=high
// PARA MOSTRAR LAS TAREAS EN EL FRONTEND: este es el endpoint que se llama
taskController.getTasks = async (req, res) => {
  try {
    // Construimos el filtro: solo las tareas del usuario logueado
    const filter = { owner: req.user.id };

    // Filtro opcional por estado (completada / pendiente)
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === "true";
    }

    // Filtro opcional por prioridad (low, medium, high)
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    // Buscamos las tareas y las ordenamos por fecha de creación (más reciente primero)
    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    return HttpResponses.ok(res, tasks, "Tareas obtenidas correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al obtener las tareas", error.message);
  }
};

// ── GET /api/tasks/:id ─────────────────────────────────────────────────────────
// Obtiene una tarea específica por su ID de MongoDB
taskController.getTaskById = async (req, res) => {
  try {
    // Buscamos la tarea que pertenezca al usuario logueado (seguridad)
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id, // Un usuario no puede ver tareas de otro usuario
    });

    if (!task) {
      return HttpResponses.notFound(res, "Tarea no encontrada");
    }

    return HttpResponses.ok(res, task, "Tarea obtenida correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al obtener la tarea", error.message);
  }
};

// ── POST /api/tasks ────────────────────────────────────────────────────────────
// Crea una nueva tarea para el usuario autenticado
// BODY esperado: { title, description?, priority?, dueDate? }
// PARA AGREGAR NUEVOS DATOS: aquí es donde se guarda una nueva tarea
taskController.createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    // Validación básica: el título es obligatorio
    if (!title || !title.trim()) {
      return HttpResponses.badRequest(res, "El título de la tarea es obligatorio");
    }

    // Creamos la nueva tarea asignándola al usuario logueado
    const newTask = new Task({
      title: title.trim(),
      description: description?.trim() || "",
      priority: priority || "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
      owner: req.user.id, // El dueño es quien está logueado
    });

    // Guardamos en MongoDB
    const savedTask = await newTask.save();

    return HttpResponses.created(res, savedTask, "Tarea creada correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al crear la tarea", error.message);
  }
};

// ── PUT /api/tasks/:id ─────────────────────────────────────────────────────────
// Actualiza una tarea existente del usuario autenticado
// BODY esperado: { title?, description?, priority?, dueDate?, completed? }
// PARA EDITAR LO QUE SE ESTÁ GUARDANDO: este es el endpoint que se llama
taskController.updateTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, completed } = req.body;

    // Construimos el objeto de actualización solo con los campos recibidos
    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (completed !== undefined) updateData.completed = completed;

    // Actualizamos solo si la tarea pertenece al usuario logueado
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      updateData,
      { new: true }, // Retorna el documento ACTUALIZADO, no el original
    );

    if (!updatedTask) {
      return HttpResponses.notFound(res, "Tarea no encontrada");
    }

    return HttpResponses.ok(res, updatedTask, "Tarea actualizada correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al actualizar la tarea", error.message);
  }
};

// ── DELETE /api/tasks/:id ──────────────────────────────────────────────────────
// Elimina una tarea del usuario autenticado
taskController.deleteTask = async (req, res) => {
  try {
    // Eliminamos solo si la tarea pertenece al usuario logueado
    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!deletedTask) {
      return HttpResponses.notFound(res, "Tarea no encontrada");
    }

    return HttpResponses.ok(res, deletedTask, "Tarea eliminada correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al eliminar la tarea", error.message);
  }
};

// ── PATCH /api/tasks/:id/toggle ───────────────────────────────────────────────
// Cambia el estado de completitud de una tarea (pendiente ↔ completada)
// PARA ACTUALIZAR EL ESTADO EN PANTALLA: este endpoint hace el toggle
taskController.toggleTask = async (req, res) => {
  try {
    // Primero buscamos la tarea para conocer su estado actual
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!task) {
      return HttpResponses.notFound(res, "Tarea no encontrada");
    }

    // Invertimos el estado: si estaba completada → pendiente, y viceversa
    task.completed = !task.completed;
    await task.save();

    return HttpResponses.ok(res, task, `Tarea marcada como ${task.completed ? "completada" : "pendiente"}`);
  } catch (error) {
    return HttpResponses.serverError(res, "Error al cambiar el estado de la tarea", error.message);
  }
};

export default taskController;
