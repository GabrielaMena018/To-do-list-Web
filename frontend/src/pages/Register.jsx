// =============================================
// src/pages/Register.jsx - Página de Registro
// =============================================
// Página pública para crear una nueva cuenta.
//
// FLUJO:
//   1. Usuario ingresa nombre, email y contraseña
//   2. Se hace fetch a POST /api/register
//   3. El backend valida, encripta la contraseña con bcryptjs y guarda en MongoDB
//   4. En éxito: redirige al login con un mensaje de bienvenida
//
// CONEXIÓN BACKEND:
//   Register.jsx → POST /api/register → registerController.js
//   → bcrypt.hash(password) → User.save() → responde 201

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext.jsx";
import FormInput from "../components/auth/FormInput.jsx";

const Register = () => {
  const { API, user } = useAuth();
  const navigate = useNavigate();

  // Si ya está logueado, redirigimos
  if (user) {
    navigate("/tasks", { replace: true });
    return null;
  }

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validación en frontend antes de enviar al servidor
    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      // Hacemos el fetch directamente al endpoint de registro
      // No usamos el authContext porque el registro no requiere token
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:     formData.name.trim(),
          email:    formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Registro exitoso: redirigimos al login
        // El usuario tendrá que iniciar sesión manualmente
        navigate("/login", {
          state: { message: "¡Cuenta creada! Ya puedes iniciar sesión." }
        });
      } else {
        setError(data.message || "Error al registrar la cuenta");
      }
    } catch {
      setError("Error de conexión. Verifica que el servidor esté corriendo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--color-bg-2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}>
      {/* Card de registro */}
      <div
        className="animate-fade-in"
        style={{
          backgroundColor: "var(--color-white)",
          borderRadius: "var(--radius-xl)",
          padding: "40px 36px",
          width: "100%",
          maxWidth: "440px",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)",
        }}
      >
        {/* Logo y título */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "8px" }}>✨</div>
          <h1 style={{
            fontSize: "1.5rem",
            fontWeight: "700",
            color: "var(--color-primary)",
            marginBottom: "4px",
          }}>
            Crear cuenta
          </h1>
          <p style={{ color: "var(--color-text-light)", fontSize: "0.9rem" }}>
            Empieza a organizar tus tareas hoy
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <FormInput
            label="Nombre"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Tu nombre"
            required
            autoComplete="name"
          />

          <FormInput
            label="Correo electrónico"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="tu@correo.com"
            required
            autoComplete="email"
          />

          <FormInput
            label="Contraseña"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Mínimo 6 caracteres"
            required
            autoComplete="new-password"
          />

          <FormInput
            label="Confirmar contraseña"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Repite tu contraseña"
            required
            autoComplete="new-password"
          />

          {/* Error */}
          {error && (
            <div style={{
              backgroundColor: "var(--color-danger)",
              color: "var(--color-danger-dark)",
              padding: "10px 14px",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.85rem",
              fontWeight: "500",
              border: "1px solid var(--color-danger-dark)",
            }}>
              {error}
            </div>
          )}

          {/* Botón */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "var(--radius-md)",
              border: "none",
              background: "linear-gradient(135deg, var(--color-secondary-dark) 0%, var(--color-primary) 100%)",
              color: "white",
              fontWeight: "700",
              fontSize: "0.95rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              boxShadow: "0 4px 12px rgba(236,72,153,0.25)",
              marginTop: "4px",
            }}
          >
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        {/* Enlace al login */}
        <p style={{
          textAlign: "center",
          marginTop: "24px",
          fontSize: "0.88rem",
          color: "var(--color-text-light)",
        }}>
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" style={{ color: "var(--color-primary)", fontWeight: "600" }}>
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
