// =============================================
// src/hooks/useTasks.jsx - Hook para CRUD de Tareas
// =============================================
// Este hook encapsula TODA la lógica de comunicación con el backend de tareas.
// Los componentes solo llaman funciones como: createTask(), deleteTask(), toggleTask()
// Sin preocuparse de fetch, headers, tokens, etc.
//
// CÓMO CONECTA FRONTEND CON BACKEND:
//   - Cada función hace un fetch al endpoint correspondiente del backend
//   - Siempre incluye el Authorization: Bearer <token> en el header
//   - Si el servidor responde 401 (token expirado), intenta renovar el token
//   - Los datos se guardan en el estado local "tasks" para renderizar en pantalla
//
// CÓMO SE MUESTRAN LOS DATOS:
//   const { tasks, loading } = useTasks();
//   → tasks es el array de tareas del usuario, listo para mapear en el JSX
//
// CÓMO SE AGREGAN NUEVOS DATOS:
//   const { createTask } = useTasks();
//   await createTask({ title: "Mi tarea", priority: "high" });
//
// CÓMO SE EDITA LO QUE SE ESTÁ GUARDANDO:
//   const { updateTask } = useTasks();
//   await updateTask("id_de_la_tarea", { title: "Nuevo título" });

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/authContext.jsx";

const useTasks = () => {
  const { getToken, refreshAccessToken, logout, API } = useAuth();

  const [tasks, setTasks] = useState([]);       // Array de tareas del usuario
  const [loading, setLoading] = useState(true); // Cargando la lista inicial
  const [error, setError] = useState(null);     // Mensaje de error si algo falla

  // ── Helper: hacer fetch autenticado ───────────────────────────────────────

  /**
   * Wrapper sobre fetch que agrega automáticamente el Authorization header.
   * Si el servidor responde 401, intenta renovar el token una vez.
   * Si falla la renovación, hace logout automático.
   */
  const authFetch = useCallback(async (url, options = {}) => {
    let token = getToken();

    const makeRequest = async (tkn) => {
      return fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tkn}`,
          ...options.headers,
        },
        credentials: "include",
      });
    };

    let res = await makeRequest(token);

    // Si el token expiró (401), intentamos renovarlo automáticamente
    if (res.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        res = await makeRequest(newToken); // Reintentamos con el nuevo token
      } else {
        // El Refresh Token también expiró → forzamos logout
        await logout();
        return null;
      }
    }

    return res;
  }, [getToken, refreshAccessToken, logout]);

  // ── Obtener todas las tareas ───────────────────────────────────────────────

  /**
   * Carga todas las tareas del usuario desde el backend.
   * Se llama automáticamente al montar el componente que use este hook.
   * PARA MOSTRAR/ACTUALIZAR LA LISTA: llama fetchTasks() después de cada operación.
   */
  const fetchTasks = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      // Construimos los query params opcionales
      const params = new URLSearchParams();
      if (filters.completed !== undefined) params.set("completed", filters.completed);
      if (filters.priority) params.set("priority", filters.priority);

      const res = await authFetch(`${API}/tasks?${params.toString()}`);
      if (!res) return;

      const data = await res.json();

      if (res.ok) {
        setTasks(data.data || []); // Actualizamos el estado con las tareas del servidor
      } else {
        setError(data.message || "Error al cargar las tareas");
      }
    } catch {
      setError("Error de conexión. Verifica que el servidor esté corriendo");
    } finally {
      setLoading(false);
    }
  }, [authFetch, API]);

  // Cargamos las tareas cuando el hook se monta
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ── Crear nueva tarea ──────────────────────────────────────────────────────

  /**
   * Crea una nueva tarea en el backend.
   * PARA AGREGAR NUEVOS DATOS: llama esta función con los datos del formulario.
   * @param {{ title, description, priority, dueDate }} taskData
   * @returns {{ success, message, data }}
   */
  const createTask = async (taskData) => {
    try {
      const res = await authFetch(`${API}/tasks`, {
        method: "POST",
        body: JSON.stringify(taskData),
      });
      if (!res) return { success: false, message: "Error de sesión" };

      const data = await res.json();

      if (res.ok) {
        // Agregamos la nueva tarea al inicio del array local (sin recargar todo)
        setTasks((prev) => [data.data, ...prev]);
        return { success: true, message: data.message };
      }

      return { success: false, message: data.message };
    } catch {
      return { success: false, message: "Error al crear la tarea" };
    }
  };

  // ── Actualizar una tarea ───────────────────────────────────────────────────

  /**
   * Actualiza los datos de una tarea existente.
   * PARA EDITAR LO QUE SE ESTÁ GUARDANDO: llama esta función con los nuevos datos.
   * @param {string} taskId - ID de MongoDB de la tarea
   * @param {object} updates - Campos a actualizar
   */
  const updateTask = async (taskId, updates) => {
    try {
      const res = await authFetch(`${API}/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
      if (!res) return { success: false, message: "Error de sesión" };

      const data = await res.json();

      if (res.ok) {
        // Actualizamos la tarea en el array local sin recargar todo
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? data.data : t))
        );
        return { success: true, message: data.message };
      }

      return { success: false, message: data.message };
    } catch {
      return { success: false, message: "Error al actualizar la tarea" };
    }
  };

  // ── Eliminar una tarea ─────────────────────────────────────────────────────

  /**
   * Elimina una tarea por su ID.
   * @param {string} taskId - ID de MongoDB de la tarea a eliminar
   */
  const deleteTask = async (taskId) => {
    try {
      const res = await authFetch(`${API}/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!res) return { success: false, message: "Error de sesión" };

      const data = await res.json();

      if (res.ok) {
        // Quitamos la tarea del array local inmediatamente
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        return { success: true, message: data.message };
      }

      return { success: false, message: data.message };
    } catch {
      return { success: false, message: "Error al eliminar la tarea" };
    }
  };

  // ── Cambiar estado completado ──────────────────────────────────────────────

  /**
   * Alterna el estado completado/pendiente de una tarea.
   * PARA ACTUALIZAR EN PANTALLA: este es el método del checkbox de cada tarea.
   * @param {string} taskId - ID de MongoDB de la tarea
   */
  const toggleTask = async (taskId) => {
    // Actualizamos el estado local inmediatamente (optimistic update)
    // para que la UI responda rápido sin esperar al servidor
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, completed: !t.completed } : t))
    );

    try {
      const res = await authFetch(`${API}/tasks/${taskId}/toggle`, {
        method: "PATCH",
      });
      if (!res) return;

      const data = await res.json();

      if (!res.ok) {
        // Si el servidor falló, revertimos el cambio optimista
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, completed: !t.completed } : t))
        );
        setError(data.message);
      }
    } catch {
      // Revertimos si hay error de red
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, completed: !t.completed } : t))
      );
    }
  };

  return {
    tasks,        // Array de tareas para renderizar
    loading,      // true mientras se cargan las tareas
    error,        // Mensaje de error (null si todo bien)
    fetchTasks,   // Para recargar la lista (útil después de filtrar)
    createTask,   // Crear tarea
    updateTask,   // Actualizar tarea
    deleteTask,   // Eliminar tarea
    toggleTask,   // Cambiar estado completado
  };
};

export default useTasks;
