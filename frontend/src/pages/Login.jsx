// =============================================
// src/pages/Login.jsx - Página de Inicio de Sesión
// =============================================
// Página pública. Si el usuario ya está logueado, lo redirige a /tasks.
//
// FLUJO:
//   1. Usuario ingresa email + password
//   2. Se llama login() del authContext (hace fetch a POST /api/login)
//   3. El backend responde con { accessToken, user }
//   4. El contexto guarda el token y los datos del usuario
//   5. React Router redirige automáticamente a /tasks
//
// CONEXIÓN BACKEND → FRONTEND:
//   Login.jsx → useAuth().login() → authContext.jsx → POST /api/login
//   → loginController.js → verifica credenciales → retorna JWT

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext.jsx";
import FormInput from "../components/auth/FormInput.jsx";

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Si ya está logueado, redirigimos inmediatamente
  if (user) {
    navigate("/tasks", { replace: true });
    return null;
  }

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Llamamos al login del contexto → este hace el fetch al backend
    const result = await login(formData.email, formData.password);

    setLoading(false);

    if (result.success) {
      navigate("/tasks"); // Redirigimos al dashboard de tareas
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--color-bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}>
      {/* Card de login */}
      <div
        className="animate-fade-in"
        style={{
          backgroundColor: "var(--color-white)",
          borderRadius: "var(--radius-xl)",
          padding: "40px 36px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)",
        }}
      >
        {/* Logo y título */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "8px" }}>🌸</div>
          <h1 style={{
            fontSize: "1.5rem",
            fontWeight: "700",
            color: "var(--color-primary)",
            marginBottom: "4px",
          }}>
            To-Do List
          </h1>
          <p style={{ color: "var(--color-text-light)", fontSize: "0.9rem" }}>
            Inicia sesión para ver tus tareas
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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
            placeholder="Tu contraseña"
            required
            autoComplete="current-password"
          />

          {/* Enlace de recuperar contraseña */}
          <div style={{ textAlign: "right", marginTop: "-8px" }}>
            <Link
              to="/forgot-password"
              style={{
                fontSize: "0.82rem",
                color: "var(--color-primary)",
                fontWeight: "500",
              }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {/* Error del servidor */}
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

          {/* Botón de submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "var(--radius-md)",
              border: "none",
              background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)",
              color: "white",
              fontWeight: "700",
              fontSize: "0.95rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              boxShadow: "0 4px 12px rgba(155,114,207,0.35)",
              marginTop: "4px",
            }}
          >
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>

        {/* Enlace a registro */}
        <p style={{
          textAlign: "center",
          marginTop: "24px",
          fontSize: "0.88rem",
          color: "var(--color-text-light)",
        }}>
          ¿No tienes cuenta?{" "}
          <Link to="/register" style={{ color: "var(--color-primary)", fontWeight: "600" }}>
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
