// =============================================
// src/components/Navbar.jsx - Barra de Navegación
// =============================================
// Navbar superior con el nombre del usuario y botón de logout.
// Solo se muestra en páginas protegidas (dentro del layout autenticado).

import { useAuth } from "../contexts/authContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav style={{
      backgroundColor: "var(--color-white)",
      borderBottom: "1px solid var(--color-border)",
      padding: "0 24px",
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      boxShadow: "var(--shadow-sm)",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo / Título */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "1.5rem" }}>🌸</span>
        <span style={{
          fontWeight: "700",
          fontSize: "1.1rem",
          color: "var(--color-primary)",
          letterSpacing: "-0.02em",
        }}>
          To-Do List
        </span>
      </div>

      {/* Info del usuario + logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Avatar con inicial del nombre */}
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          backgroundColor: "var(--color-primary-light)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--color-white)",
          fontWeight: "600",
          fontSize: "0.9rem",
        }}>
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>

        {/* Nombre del usuario */}
        <span style={{
          color: "var(--color-text)",
          fontWeight: "500",
          fontSize: "0.9rem",
        }}>
          Hola, {user?.name || "Usuario"}
        </span>

        {/* Botón de cerrar sesión */}
        <button
          onClick={logout}
          style={{
            backgroundColor: "transparent",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            padding: "6px 14px",
            color: "var(--color-text-light)",
            fontSize: "0.85rem",
            fontWeight: "500",
            cursor: "pointer",
            transition: "var(--transition)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--color-danger)";
            e.currentTarget.style.borderColor = "var(--color-danger-dark)";
            e.currentTarget.style.color = "var(--color-danger-dark)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.borderColor = "var(--color-border)";
            e.currentTarget.style.color = "var(--color-text-light)";
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
