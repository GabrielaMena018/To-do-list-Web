// =============================================
// src/components/ui/Toast.jsx - Notificaciones Toast
// =============================================
// Muestra notificaciones temporales (éxito, error, info) en la esquina
// de la pantalla. Se usan después de cada operación CRUD para dar feedback.
//
// CÓMO USAR desde cualquier página:
//   const [toast, setToast] = useState(null);
//
//   // Mostrar notificación
//   setToast({ type: "success", message: "Tarea creada" });
//
//   // El toast se cierra solo después de 3 segundos
//   <Toast toast={toast} onClose={() => setToast(null)} />
//
// TIPOS: "success" | "error" | "info"

import { useEffect } from "react";

const TOAST_STYLES = {
  success: {
    bg: "var(--color-accent)",
    border: "var(--color-accent-dark)",
    color: "#065f46",
    icon: "✅",
  },
  error: {
    bg: "var(--color-danger)",
    border: "var(--color-danger-dark)",
    color: "#991b1b",
    icon: "❌",
  },
  info: {
    bg: "var(--color-primary-light)",
    border: "var(--color-primary)",
    color: "#4c1d95",
    icon: "ℹ️",
  },
};

const Toast = ({ toast, onClose }) => {
  // Se cierra automáticamente después de 3.5 segundos
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;

  return (
    <div
      className="animate-slide-in"
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 999,
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        color: style.color,
        padding: "12px 18px",
        borderRadius: "var(--radius-md)",
        boxShadow: "var(--shadow-lg)",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        maxWidth: "340px",
        fontSize: "0.9rem",
        fontWeight: "500",
      }}
    >
      <span>{style.icon}</span>
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "1rem",
          color: style.color,
          opacity: 0.7,
          padding: 0,
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
