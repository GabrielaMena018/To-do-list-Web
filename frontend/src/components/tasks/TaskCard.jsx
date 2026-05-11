// =============================================
// src/components/tasks/TaskCard.jsx - Tarjeta de Tarea
// =============================================
// Muestra una tarea individual con todas sus acciones.
// Se renderiza para cada elemento del array tasks en la página Tasks.
//
// PROPS:
//   - task: objeto de tarea { _id, title, description, completed, priority, dueDate }
//   - onToggle(id): función para marcar como completada/pendiente
//   - onEdit(task): función para abrir el modal de edición con esta tarea
//   - onDelete(id): función para eliminar la tarea

// Colores por prioridad (paleta pastel)
const PRIORITY_COLORS = {
  low:    { bg: "var(--color-accent)",    text: "#065f46",  label: "Baja" },
  medium: { bg: "var(--color-warning)",   text: "#92400e",  label: "Media" },
  high:   { bg: "var(--color-secondary)", text: "#9d174d",  label: "Alta" },
};

/**
 * Formatea una fecha ISO a formato legible en español.
 * Ejemplo: "2025-12-25" → "25 dic 2025"
 */
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Verifica si una fecha ya pasó (para mostrar aviso de vencida).
 */
const isOverdue = (dateStr) => {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date() && !dateStr.startsWith("undefined");
};

const TaskCard = ({ task, onToggle, onEdit, onDelete }) => {
  const priority = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;
  const dueFormatted = formatDate(task.dueDate);
  const overdue = isOverdue(task.dueDate) && !task.completed;

  return (
    <div
      className="animate-fade-in"
      style={{
        backgroundColor: "var(--color-card)",
        borderRadius: "var(--radius-md)",
        padding: "16px 20px",
        boxShadow: "var(--shadow-sm)",
        border: `1px solid ${task.completed ? "var(--color-accent)" : "var(--color-border)"}`,
        opacity: task.completed ? 0.75 : 1,
        transition: "var(--transition)",
        display: "flex",
        gap: "14px",
        alignItems: "flex-start",
      }}
    >
      {/* ── Checkbox de completado ─────────────────────────────────────────── */}
      <button
        onClick={() => onToggle(task._id)}
        title={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
        style={{
          width: "22px",
          height: "22px",
          minWidth: "22px",
          borderRadius: "50%",
          border: `2px solid ${task.completed ? "var(--color-accent-dark)" : "var(--color-border)"}`,
          backgroundColor: task.completed ? "var(--color-accent-dark)" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          marginTop: "2px",
          transition: "var(--transition)",
        }}
      >
        {task.completed && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {/* ── Contenido de la tarea ─────────────────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Título */}
        <p style={{
          fontWeight: "600",
          fontSize: "0.95rem",
          color: task.completed ? "var(--color-text-lighter)" : "var(--color-text)",
          textDecoration: task.completed ? "line-through" : "none",
          marginBottom: "4px",
          wordBreak: "break-word",
        }}>
          {task.title}
        </p>

        {/* Descripción */}
        {task.description && (
          <p style={{
            fontSize: "0.85rem",
            color: "var(--color-text-light)",
            marginBottom: "8px",
            wordBreak: "break-word",
          }}>
            {task.description}
          </p>
        )}

        {/* Badges: prioridad y fecha */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {/* Badge de prioridad */}
          <span style={{
            backgroundColor: priority.bg,
            color: priority.text,
            borderRadius: "99px",
            padding: "2px 10px",
            fontSize: "0.75rem",
            fontWeight: "600",
          }}>
            {priority.label}
          </span>

          {/* Fecha límite */}
          {dueFormatted && (
            <span style={{
              fontSize: "0.75rem",
              color: overdue ? "var(--color-danger-dark)" : "var(--color-text-lighter)",
              fontWeight: overdue ? "600" : "400",
            }}>
              📅 {dueFormatted} {overdue && "· Vencida"}
            </span>
          )}
        </div>
      </div>

      {/* ── Botones de acción ─────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
        {/* Editar */}
        <button
          onClick={() => onEdit(task)}
          title="Editar tarea"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border)",
            backgroundColor: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--color-text-light)",
            fontSize: "0.9rem",
            transition: "var(--transition)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--color-primary-light)";
            e.currentTarget.style.borderColor = "var(--color-primary)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.borderColor = "var(--color-border)";
            e.currentTarget.style.color = "var(--color-text-light)";
          }}
        >
          ✏️
        </button>

        {/* Eliminar */}
        <button
          onClick={() => onDelete(task._id)}
          title="Eliminar tarea"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border)",
            backgroundColor: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--color-text-light)",
            fontSize: "0.9rem",
            transition: "var(--transition)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--color-danger)";
            e.currentTarget.style.borderColor = "var(--color-danger-dark)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.borderColor = "var(--color-border)";
          }}
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
