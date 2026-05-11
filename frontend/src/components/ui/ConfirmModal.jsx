// =============================================
// src/components/ui/ConfirmModal.jsx - Modal de Confirmación
// =============================================
// Modal de confirmación que aparece antes de eliminar una tarea.
// Evita eliminaciones accidentales al pedir confirmación explícita.
//
// PROPS:
//   - message: texto de la pregunta (ej: "¿Eliminar esta tarea?")
//   - onConfirm(): se llama cuando el usuario confirma
//   - onCancel():  se llama cuando el usuario cancela

const ConfirmModal = ({ message, onConfirm, onCancel }) => {
  return (
    // Overlay
    <div
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.3)",
        backdropFilter: "blur(4px)",
        zIndex: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      {/* Modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in"
        style={{
          backgroundColor: "var(--color-white)",
          borderRadius: "var(--radius-lg)",
          padding: "32px 28px",
          width: "100%",
          maxWidth: "380px",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)",
          textAlign: "center",
        }}
      >
        {/* Icono */}
        <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>🗑️</div>

        {/* Mensaje */}
        <p style={{
          fontSize: "1rem",
          fontWeight: "600",
          color: "var(--color-text)",
          marginBottom: "8px",
        }}>
          ¿Eliminar tarea?
        </p>
        <p style={{
          fontSize: "0.85rem",
          color: "var(--color-text-light)",
          marginBottom: "24px",
        }}>
          {message || "Esta acción no se puede deshacer."}
        </p>

        {/* Botones */}
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button
            onClick={onCancel}
            style={{
              padding: "10px 24px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border)",
              backgroundColor: "transparent",
              color: "var(--color-text-light)",
              fontWeight: "500",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: "10px 24px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              backgroundColor: "var(--color-danger-dark)",
              color: "white",
              fontWeight: "600",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
