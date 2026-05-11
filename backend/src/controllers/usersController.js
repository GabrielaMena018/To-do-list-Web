// =============================================
// src/controllers/usersController.js - Gestión de Usuarios
// =============================================
// Maneja las operaciones sobre el perfil del usuario autenticado.
// Todas las rutas aquí requieren el middleware authRequired.
//
// ENDPOINTS:
//   GET    /api/users/me        → getProfile (ver mi perfil)
//   PUT    /api/users/me        → updateProfile (actualizar mi nombre)
//   DELETE /api/users/me        → deleteAccount (eliminar mi cuenta y tareas)

import User from "../models/user.js";
import Task from "../models/task.js";
import HttpResponses from "../traits/HttpResponses.js";
import bcrypt from "bcryptjs";

const usersController = {};

// ── GET /api/users/me ─────────────────────────────────────────────────────────
// Retorna el perfil del usuario autenticado (sin la contraseña)
usersController.getProfile = async (req, res) => {
  try {
    // req.user.id viene del token JWT verificado en authRequired
    const user = await User.findById(req.user.id).select("-password -resetToken -resetTokenExpiry");
    // .select("-password") excluye el campo password de la respuesta

    if (!user) {
      return HttpResponses.notFound(res, "Usuario no encontrado");
    }

    return HttpResponses.ok(res, user, "Perfil obtenido correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al obtener el perfil", error.message);
  }
};

// ── PUT /api/users/me ─────────────────────────────────────────────────────────
// Actualiza el nombre del usuario autenticado
// BODY esperado: { name?, currentPassword?, newPassword? }
usersController.updateProfile = async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const updateData = {};

    // Actualizamos el nombre si se proporcionó
    if (name) {
      updateData.name = name.trim();
    }

    // Actualizar contraseña (requiere verificar la contraseña actual)
    if (newPassword) {
      if (!currentPassword) {
        return HttpResponses.badRequest(res, "Debes proporcionar tu contraseña actual para cambiarla");
      }

      // Buscamos al usuario para comparar la contraseña actual
      const user = await User.findById(req.user.id);
      const isValid = await bcrypt.compare(currentPassword, user.password);

      if (!isValid) {
        return HttpResponses.unauthorized(res, "La contraseña actual es incorrecta");
      }

      if (newPassword.length < 6) {
        return HttpResponses.badRequest(res, "La nueva contraseña debe tener al menos 6 caracteres");
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true },
    ).select("-password -resetToken -resetTokenExpiry");

    return HttpResponses.ok(res, updatedUser, "Perfil actualizado correctamente");
  } catch (error) {
    return HttpResponses.serverError(res, "Error al actualizar el perfil", error.message);
  }
};

export default usersController;
