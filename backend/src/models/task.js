// =============================================
// src/models/task.js - Modelo de Tareas
// =============================================
// Define la estructura de un documento "task" en MongoDB.
// Mongoose convierte este Schema en una colección llamada "tasks".
//
// CAMPOS:
//   - title:       Título de la tarea (obligatorio)
//   - description: Descripción opcional
//   - completed:   Estado de la tarea (false = pendiente, true = completada)
//   - priority:    Prioridad ("low", "medium", "high")
//   - dueDate:     Fecha límite opcional
//   - owner:       ID del usuario al que pertenece la tarea (referencia a User)
//
// CÓMO AGREGAR UN CAMPO NUEVO:
//   1. Agrega el campo aquí en el Schema con su tipo y validación
//   2. Actualiza el controlador (taskController.js) para leer/guardar ese campo
//   3. Actualiza el formulario en el frontend (TaskForm.jsx)

import { Schema, model } from "mongoose";

const taskSchema = new Schema(
  {
    // Título de la tarea - requerido para crear una tarea
    title: {
      type: String,
      required: [true, "El título de la tarea es obligatorio"],
      trim: true,         // Elimina espacios al inicio y al final
      maxlength: [100, "El título no puede superar 100 caracteres"],
    },

    // Descripción adicional de la tarea - opcional
    description: {
      type: String,
      trim: true,
      maxlength: [500, "La descripción no puede superar 500 caracteres"],
      default: "",
    },

    // Estado de completitud - false = pendiente, true = completada
    completed: {
      type: Boolean,
      default: false,
    },

    // Prioridad de la tarea (usada para filtrar/ordenar en el frontend)
    priority: {
      type: String,
      enum: ["low", "medium", "high"], // Solo estos valores son válidos
      default: "medium",
    },

    // Fecha límite opcional para completar la tarea
    dueDate: {
      type: Date,
      default: null,
    },

    // Referencia al usuario propietario de la tarea
    // Cada usuario solo puede ver/editar sus propias tareas
    owner: {
      type: Schema.Types.ObjectId,
      ref: "users",       // Hace referencia al modelo "users"
      required: true,
    },
  },
  {
    // timestamps: true crea automáticamente los campos createdAt y updatedAt
    timestamps: true,
  },
);

// Exportamos el modelo "tasks" para usarlo en los controladores
export default model("tasks", taskSchema);
