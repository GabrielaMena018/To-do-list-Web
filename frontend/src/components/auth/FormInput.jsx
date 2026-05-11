// =============================================
// src/components/auth/FormInput.jsx - Input Reutilizable
// =============================================
// Input estilizado con colores pastel para los formularios de Login y Register.
// Reutilizable: recibe label, type, name, value, onChange, placeholder, etc.
//
// CÓMO USAR:
//   <FormInput
//     label="Correo electrónico"
//     type="email"
//     name="email"
//     value={email}
//     onChange={(e) => setEmail(e.target.value)}
//     placeholder="tu@correo.com"
//   />

import { useState } from "react";

const FormInput = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder = "",
  required = false,
  autoComplete = "off",
}) => {
  const [focused, setFocused] = useState(false);
  // Para password: permite ver/ocultar la contraseña
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {/* Label */}
      {label && (
        <label style={{
          fontSize: "0.8rem",
          fontWeight: "600",
          color: focused ? "var(--color-primary)" : "var(--color-text-light)",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          transition: "var(--transition)",
        }}>
          {label}
        </label>
      )}

      {/* Input wrapper (para el botón de mostrar/ocultar en passwords) */}
      <div style={{ position: "relative" }}>
        <input
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: isPassword ? "11px 44px 11px 14px" : "11px 14px",
            borderRadius: "var(--radius-sm)",
            border: `1.5px solid ${focused ? "var(--color-primary)" : "var(--color-border)"}`,
            backgroundColor: "var(--color-bg)",
            color: "var(--color-text)",
            fontSize: "0.9rem",
            transition: "var(--transition)",
            boxShadow: focused ? "0 0 0 3px rgba(155,114,207,0.15)" : "none",
            outline: "none",
          }}
        />

        {/* Botón para mostrar/ocultar contraseña */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            style={{
              position: "absolute",
              right: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem",
              color: "var(--color-text-lighter)",
              padding: "2px",
            }}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        )}
      </div>
    </div>
  );
};

export default FormInput;
