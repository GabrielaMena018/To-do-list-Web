// =============================================
// src/components/tasks/TaskFilters.jsx - Filtros de Tareas
// =============================================
// Barra de filtros para filtrar tareas por estado y prioridad.
// Cuando el usuario cambia un filtro, el componente padre (Tasks.jsx)
// llama a fetchTasks({ completed, priority }) para obtener las tareas filtradas.
//
// PROPS:
//   - filters: { completed, priority } - estado actual de los filtros
//   - onChange(newFilters): actualiza los filtros en el componente padre

const PRIORITY_OPTIONS = [
  { value: "",       label: "Todas las prioridades" },
  { value: "high",   label: "🔴 Alta" },
  { value: "medium", label: "🟡 Media" },
  { value: "low",    label: "🟢 Baja" },
];

const STATUS_OPTIONS = [
  { value: "",      label: "Todas" },
  { value: "false", label: "⏳ Pendientes" },
  { value: "true",  label: "✅ Completadas" },
];

const TaskFilters = ({ filters, onChange }) => {

  const btnBase = {
    padding: "6px 14px",
    borderRadius: "99px",
    border: "1px solid var(--color-border)",
    backgroundColor: "transparent",
    fontSize: "0.8rem",
    fontWeight: "500",
    cursor: "pointer",
    transition: "var(--transition)",
    color: "var(--color-text-light)",
    whiteSpace: "nowrap",
  };

  const btnActive = {
    ...btnBase,
    backgroundColor: "var(--color-primary)",
    borderColor: "var(--color-primary)",
    color: "white",
  };

  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
      alignItems: "center",
    }}>

      {/* Filtro por estado */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ ...filters, completed: opt.value })}
            style={filters.completed === opt.value ? btnActive : btnBase}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Separador visual */}
      <div style={{ width: "1px", height: "20px", backgroundColor: "var(--color-border)", margin: "0 4px" }} />

      {/* Filtro por prioridad */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {PRIORITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ ...filters, priority: opt.value })}
            style={filters.priority === opt.value ? btnActive : btnBase}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TaskFilters;
