// =============================================
// src/pages/Tasks.jsx - Dashboard Principal de Tareas
// =============================================
// Página protegida (requiere login). Es el núcleo de la aplicación.
// Aquí se muestra la lista de tareas y se gestionan todas las operaciones CRUD.
//
// COMPONENTES QUE USA:
//   - TaskCard:    cada tarjeta de tarea individual
//   - TaskForm:    modal para crear/editar tareas
//   - TaskFilters: barra de filtros (estado, prioridad)
//   - ConfirmModal: confirmación antes de eliminar
//   - Toast:       notificaciones de éxito/error
//   - Navbar:      barra superior de navegación
//
// HOOK QUE USA:
//   - useTasks(): encapsula todo el CRUD con el backend
//     · tasks[]     → array de tareas para renderizar
//     · createTask() → POST /api/tasks
//     · updateTask() → PUT /api/tasks/:id
//     · deleteTask() → DELETE /api/tasks/:id
//     · toggleTask() → PATCH /api/tasks/:id/toggle
//     · fetchTasks() → GET /api/tasks (con filtros opcionales)
//
// CÓMO SE MUESTRAN LOS DATOS:
//   1. Al montar el componente, useTasks() llama fetchTasks()
//   2. fetchTasks() hace GET /api/tasks con el token JWT
//   3. El backend filtra por owner (solo las tareas del usuario)
//   4. El hook guarda las tareas en el estado tasks[]
//   5. Tasks.jsx mapea tasks[] y renderiza un <TaskCard> por cada elemento
//
// CÓMO SE ACTUALIZA LA VISTA:
//   - Crear: se agrega la nueva tarea al inicio del array local (optimistic)
//   - Editar: se actualiza la tarea en el array local inmediatamente
//   - Eliminar: se filtra del array local inmediatamente
//   - Toggle: se invierte el completed en el array local (optimistic update)

import { useState, useCallback } from "react";
import Navbar from "../components/Navbar.jsx";
import TaskCard from "../components/tasks/TaskCard.jsx";
import TaskForm from "../components/tasks/TaskForm.jsx";
import TaskFilters from "../components/tasks/TaskFilters.jsx";
import ConfirmModal from "../components/ui/ConfirmModal.jsx";
import Toast from "../components/ui/Toast.jsx";
import useTasks from "../hooks/useTasks.jsx";

const Tasks = () => {
  const {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTasks();

  // Estado del UI
  const [showForm, setShowForm]         = useState(false);     // Modal crear/editar
  const [taskToEdit, setTaskToEdit]     = useState(null);      // Tarea que se está editando
  const [taskToDelete, setTaskToDelete] = useState(null);      // ID de tarea a eliminar
  const [toast, setToast]               = useState(null);      // Notificación toast
  const [filters, setFilters]           = useState({ completed: "", priority: "" });

  // ── Notificaciones ──────────────────────────────────────────────────────────
  const showToast = (type, message) => setToast({ type, message });

  // ── Crear tarea ─────────────────────────────────────────────────────────────
  const handleCreate = async (formData) => {
    const result = await createTask(formData);
    if (result.success) {
      showToast("success", "✨ Tarea creada correctamente");
    }
    return result;
  };

  // ── Editar tarea ────────────────────────────────────────────────────────────
  const handleUpdate = async (formData) => {
    const result = await updateTask(taskToEdit._id, formData);
    if (result.success) {
      showToast("success", "✅ Tarea actualizada correctamente");
      setTaskToEdit(null);
    }
    return result;
  };

  // ── Eliminar tarea (con confirmación) ───────────────────────────────────────
  const handleConfirmDelete = async () => {
    const result = await deleteTask(taskToDelete);
    if (result.success) {
      showToast("success", "🗑️ Tarea eliminada");
    } else {
      showToast("error", result.message);
    }
    setTaskToDelete(null);
  };

  // ── Toggle completado ───────────────────────────────────────────────────────
  const handleToggle = async (taskId) => {
    await toggleTask(taskId);
    // No mostramos toast para el toggle (ya hay feedback visual en el checkbox)
  };

  // ── Abrir modal de edición ──────────────────────────────────────────────────
  const handleOpenEdit = (task) => {
    setTaskToEdit(task);
    setShowForm(true);
  };

  // ── Cerrar modal ────────────────────────────────────────────────────────────
  const handleCloseForm = () => {
    setShowForm(false);
    setTaskToEdit(null);
  };

  // ── Cambio de filtros: recarga tareas con los nuevos parámetros ─────────────
  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
    // Construimos el objeto de filtros para el backend
    const apiFilters = {};
    if (newFilters.completed !== "") apiFilters.completed = newFilters.completed;
    if (newFilters.priority !== "")  apiFilters.priority  = newFilters.priority;
    fetchTasks(apiFilters);
  }, [fetchTasks]);

  // ── Estadísticas rápidas ────────────────────────────────────────────────────
  const totalTasks     = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks   = totalTasks - completedTasks;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }}>
      {/* Navbar superior */}
      <Navbar />

      {/* Contenido principal */}
      <main style={{
        maxWidth: "760px",
        margin: "0 auto",
        padding: "28px 20px 60px",
      }}>

        {/* ── Header del dashboard ───────────────────────────────────────────── */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px",
        }}>
          <div>
            <h1 style={{
              fontSize: "1.6rem",
              fontWeight: "700",
              color: "var(--color-text)",
              marginBottom: "4px",
            }}>
              Mis tareas
            </h1>
            <p style={{ color: "var(--color-text-light)", fontSize: "0.88rem" }}>
              {pendingTasks} pendiente{pendingTasks !== 1 ? "s" : ""} · {completedTasks} completada{completedTasks !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Botón: Nueva tarea */}
          <button
            onClick={() => { setTaskToEdit(null); setShowForm(true); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 20px",
              borderRadius: "var(--radius-md)",
              border: "none",
              background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)",
              color: "white",
              fontWeight: "600",
              fontSize: "0.9rem",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(155,114,207,0.35)",
            }}
          >
            <span style={{ fontSize: "1.1rem" }}>＋</span>
            Nueva tarea
          </button>
        </div>

        {/* ── Barra de progreso ─────────────────────────────────────────────── */}
        {totalTasks > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.78rem",
              color: "var(--color-text-light)",
              marginBottom: "6px",
            }}>
              <span>Progreso general</span>
              <span>{totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%</span>
            </div>
            {/* Track de la barra */}
            <div style={{
              height: "8px",
              backgroundColor: "var(--color-border)",
              borderRadius: "99px",
              overflow: "hidden",
            }}>
              {/* Relleno de la barra */}
              <div style={{
                height: "100%",
                width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%`,
                background: "linear-gradient(90deg, var(--color-accent-dark), var(--color-primary))",
                borderRadius: "99px",
                transition: "width 0.5s ease",
              }} />
            </div>
          </div>
        )}

        {/* ── Filtros ───────────────────────────────────────────────────────── */}
        <div style={{
          backgroundColor: "var(--color-white)",
          borderRadius: "var(--radius-md)",
          padding: "14px 18px",
          marginBottom: "20px",
          boxShadow: "var(--shadow-sm)",
          border: "1px solid var(--color-border)",
        }}>
          <TaskFilters filters={filters} onChange={handleFilterChange} />
        </div>

        {/* ── Estado de carga ───────────────────────────────────────────────── */}
        {loading && (
          <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "60px 0",
            gap: "12px",
            flexDirection: "column",
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              border: "3px solid var(--color-border)",
              borderTopColor: "var(--color-primary)",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
            }} />
            <p style={{ color: "var(--color-text-light)", fontSize: "0.9rem" }}>
              Cargando tareas...
            </p>
          </div>
        )}

        {/* ── Error de carga ────────────────────────────────────────────────── */}
        {error && !loading && (
          <div style={{
            backgroundColor: "var(--color-danger)",
            color: "var(--color-danger-dark)",
            padding: "16px 20px",
            borderRadius: "var(--radius-md)",
            fontSize: "0.9rem",
            fontWeight: "500",
            marginBottom: "16px",
            border: "1px solid var(--color-danger-dark)",
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* ── Lista de tareas ───────────────────────────────────────────────── */}
        {!loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            {/* Estado vacío */}
            {tasks.length === 0 && (
              <div style={{
                textAlign: "center",
                padding: "60px 24px",
                color: "var(--color-text-light)",
              }}>
                <div style={{ fontSize: "3.5rem", marginBottom: "16px" }}>
                  {filters.completed === "true" ? "🎉" : filters.priority ? "🔍" : "📝"}
                </div>
                <p style={{ fontWeight: "600", fontSize: "1rem", marginBottom: "6px", color: "var(--color-text)" }}>
                  {filters.completed === "true"
                    ? "No hay tareas completadas"
                    : filters.priority
                    ? `No hay tareas con prioridad ${filters.priority === "high" ? "alta" : filters.priority === "medium" ? "media" : "baja"}`
                    : "¡Aún no tienes tareas!"}
                </p>
                <p style={{ fontSize: "0.88rem" }}>
                  {!filters.completed && !filters.priority && "Crea tu primera tarea con el botón de arriba 🌸"}
                </p>
              </div>
            )}

            {/* Renderizamos cada tarea como un TaskCard */}
            {/* CÓMO SE MUESTRAN LOS DATOS: aquí se mapea el array tasks[] del hook */}
            {tasks.map((task) => (
              <TaskCard
                key={task._id}         // ID único de MongoDB
                task={task}            // Datos completos de la tarea
                onToggle={handleToggle}
                onEdit={handleOpenEdit}
                onDelete={(id) => setTaskToDelete(id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Modal de crear/editar tarea ─────────────────────────────────────── */}
      {/* Se monta cuando el usuario hace click en "Nueva tarea" o en editar */}
      {showForm && (
        <TaskForm
          onClose={handleCloseForm}
          onSubmit={taskToEdit ? handleUpdate : handleCreate}
          taskToEdit={taskToEdit}
        />
      )}

      {/* ── Modal de confirmación de eliminación ────────────────────────────── */}
      {taskToDelete && (
        <ConfirmModal
          message="La tarea se eliminará permanentemente y no podrás recuperarla."
          onConfirm={handleConfirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}

      {/* ── Toast de notificaciones ─────────────────────────────────────────── */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Tasks;
