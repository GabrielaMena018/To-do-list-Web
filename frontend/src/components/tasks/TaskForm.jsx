// =============================================
// src/components/tasks/TaskForm.jsx - Formulario de Tarea (Crear / Editar)
// =============================================
// Modal con formulario para crear una nueva tarea o editar una existente.
// Se reutiliza para ambos casos: si recibe "taskToEdit" es edición, si no es creación.
//
// PROPS:
//   - onClose():               cierra el modal
//   - onSubmit(data):          función del hook useTasks (createTask o updateTask)
//   - taskToEdit (opcional):   tarea a editar. Si es null → modo creación
//
// CÓMO AGREGAR UN NUEVO CAMPO:
//   1. Agrega el campo al estado inicial (formData)
//   2. Agrega el input en el JSX del formulario
//   3. Actualiza el modelo task.js en el backend con el nuevo campo
//   4. Actualiza taskController.js para leer/guardar ese campo

import { useState } from "react";

const TaskForm = ({ onClose, onSubmit, taskToEdit = null }) => {
  const isEditing = !!taskToEdit; // true si estamos editando, false si creando

  // Estado del formulario - se inicializa con los datos de la tarea si editamos
  const [formData, setFormData] = useState({
    title:       taskToEdit?.title       || "",
    description: taskToEdit?.description || "",
    priority:    taskToEdit?.priority    || "medium",
    // Formateamos la fecha a YYYY-MM-DD para el input type="date"
    dueDate:     taskToEdit?.dueDate
      ? new Date(taskToEdit.dueDate).toISOString().split("T")[0]
      : "",
  });

  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  // Actualiza el estado cuando el usuario escribe en cualquier campo
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Envía el formulario al controlador correspondiente
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("El título es obligatorio");
      return;
    }

    setLoading(true);
    const result = await onSubmit(formData); // createTask() o updateTask()
    setLoading(false);

    if (result?.success) {
      onClose(); // Cerramos el modal al éxito
    } else {
      setError(result?.message || "Error al guardar la tarea");
    }
  };

  // Estilos reutilizables
  const labelStyle = {
    display: "block",
    fontSize: "0.8rem",
    fontWeight: "600",
    color: "var(--color-text-light)",
    marginBottom: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--color-border)",
    backgroundColor: "var(--color-bg)",
    color: "var(--color-text)",
    fontSize: "0.9rem",
    transition: "var(--transition)",
  };

  return (
    // ── Overlay oscuro detrás del modal ───────────────────────────────────────
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.3)",
        backdropFilter: "blur(4px)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      {/* ── Modal ─────────────────────────────────────────────────────────── */}
      <div
        onClick={(e) => e.stopPropagation()} // Evita cerrar al hacer click dentro
        className="animate-scale-in"
        style={{
          backgroundColor: "var(--color-white)",
          borderRadius: "var(--radius-lg)",
          padding: "28px",
          width: "100%",
          maxWidth: "480px",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)",
        }}
      >
        {/* Título del modal */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h2 style={{ fontSize: "1.15rem", fontWeight: "700", color: "var(--color-text)" }}>
            {isEditing ? "✏️  Editar tarea" : "✨  Nueva tarea"}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.3rem",
              cursor: "pointer",
              color: "var(--color-text-lighter)",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

          {/* Título */}
          <div>
            <label style={labelStyle}>Título *</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="¿Qué necesitas hacer?"
              style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = "var(--color-primary)"; e.target.style.boxShadow = "0 0 0 3px rgba(155,114,207,0.15)"; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--color-border)"; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {/* Descripción */}
          <div>
            <label style={labelStyle}>Descripción (opcional)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Detalles adicionales..."
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
              onFocus={(e) => { e.target.style.borderColor = "var(--color-primary)"; e.target.style.boxShadow = "0 0 0 3px rgba(155,114,207,0.15)"; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--color-border)"; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {/* Prioridad y Fecha en la misma fila */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            {/* Prioridad */}
            <div>
              <label style={labelStyle}>Prioridad</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                style={{ ...inputStyle, cursor: "pointer" }}
              >
                <option value="low">🟢 Baja</option>
                <option value="medium">🟡 Media</option>
                <option value="high">🔴 Alta</option>
              </select>
            </div>

            {/* Fecha límite */}
            <div>
              <label style={labelStyle}>Fecha límite</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                style={{ ...inputStyle, cursor: "pointer" }}
                onFocus={(e) => { e.target.style.borderColor = "var(--color-primary)"; }}
                onBlur={(e) => { e.target.style.borderColor = "var(--color-border)"; }}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p style={{
              backgroundColor: "var(--color-danger)",
              color: "var(--color-danger-dark)",
              padding: "10px 14px",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.85rem",
              fontWeight: "500",
            }}>
              {error}
            </p>
          )}

          {/* Botones */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border)",
                backgroundColor: "transparent",
                color: "var(--color-text-light)",
                fontWeight: "500",
                fontSize: "0.9rem",
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 24px",
                borderRadius: "var(--radius-sm)",
                border: "none",
                backgroundColor: "var(--color-primary)",
                color: "white",
                fontWeight: "600",
                fontSize: "0.9rem",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear tarea"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
