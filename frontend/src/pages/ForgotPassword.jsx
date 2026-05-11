// =============================================
// src/pages/ForgotPassword.jsx - Recuperación de Contraseña
// =============================================
// Flujo de 2 pasos para recuperar la contraseña:
//
// PASO 1 - Ingresa tu email:
//   → POST /api/password-recovery/request
//   → El backend genera un código con crypto y lo envía por email (nodemailer)
//
// PASO 2 - Ingresa el código y nueva contraseña:
//   → POST /api/password-recovery/reset
//   → El backend desencripta el código guardado y lo compara
//   → Si coincide, actualiza la contraseña con bcrypt
//   → Redirige al login

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext.jsx";
import FormInput from "../components/auth/FormInput.jsx";

const ForgotPassword = () => {
  const { API } = useAuth();
  const navigate = useNavigate();

  // Controlamos en qué paso del flujo está el usuario
  const [step, setStep]       = useState(1); // 1 = pedir email, 2 = ingresar código
  const [email, setEmail]     = useState("");
  const [code, setCode]       = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // ── PASO 1: Solicitar código de recuperación ────────────────────────────────
  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/password-recovery/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        // Pasamos al paso 2 independientemente de si el email existe
        // (el backend siempre responde igual por seguridad)
        setStep(2);
        setSuccess("Si el email está registrado, recibirás el código en tu correo.");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Error de conexión con el servidor");
    } finally {
      setLoading(false);
    }
  };

  // ── PASO 2: Restablecer contraseña con el código recibido ──────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (newPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/password-recovery/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        // Contraseña cambiada: redirigimos al login
        navigate("/login", {
          state: { message: "✅ Contraseña restablecida. Inicia sesión." }
        });
      } else {
        setError(data.message);
      }
    } catch {
      setError("Error de conexión con el servidor");
    } finally {
      setLoading(false);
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
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "8px" }}>🔐</div>
          <h1 style={{
            fontSize: "1.4rem",
            fontWeight: "700",
            color: "var(--color-primary)",
            marginBottom: "4px",
          }}>
            Recuperar contraseña
          </h1>
          <p style={{ color: "var(--color-text-light)", fontSize: "0.88rem" }}>
            {step === 1
              ? "Ingresa tu email y te enviaremos un código"
              : "Revisa tu correo e ingresa el código de 6 dígitos"}
          </p>
        </div>

        {/* Indicador de pasos */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "28px", alignItems: "center" }}>
          {[1, 2].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: "4px",
                borderRadius: "99px",
                backgroundColor: s <= step ? "var(--color-primary)" : "var(--color-border)",
                transition: "var(--transition-slow)",
              }}
            />
          ))}
        </div>

        {/* ── PASO 1: Email ──────────────────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={handleRequestCode} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <FormInput
              label="Correo electrónico"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
            />

            {error && (
              <div style={{
                backgroundColor: "var(--color-danger)",
                color: "var(--color-danger-dark)",
                padding: "10px 14px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.85rem",
                fontWeight: "500",
              }}>
                {error}
              </div>
            )}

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
              }}
            >
              {loading ? "Enviando código..." : "Enviar código"}
            </button>
          </form>
        )}

        {/* ── PASO 2: Código + Nueva contraseña ─────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Mensaje de info */}
            {success && (
              <div style={{
                backgroundColor: "var(--color-accent)",
                color: "#065f46",
                padding: "10px 14px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.85rem",
                fontWeight: "500",
              }}>
                {success}
              </div>
            )}

            {/* Código OTP */}
            <div>
              <label style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: "600",
                color: "var(--color-text-light)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "6px",
              }}>
                Código de 6 dígitos
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                maxLength={6}
                required
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: "var(--radius-sm)",
                  border: "1.5px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text)",
                  fontSize: "1.4rem",
                  fontWeight: "700",
                  letterSpacing: "0.3em",
                  textAlign: "center",
                  outline: "none",
                }}
              />
            </div>

            <FormInput
              label="Nueva contraseña"
              type="password"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
            />

            <FormInput
              label="Confirmar nueva contraseña"
              type="password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la nueva contraseña"
              required
            />

            {error && (
              <div style={{
                backgroundColor: "var(--color-danger)",
                color: "var(--color-danger-dark)",
                padding: "10px 14px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.85rem",
                fontWeight: "500",
              }}>
                {error}
              </div>
            )}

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
              }}
            >
              {loading ? "Restableciendo..." : "Restablecer contraseña"}
            </button>

            {/* Volver a pedir código */}
            <button
              type="button"
              onClick={() => { setStep(1); setError(""); setSuccess(""); }}
              style={{
                background: "none",
                border: "none",
                color: "var(--color-primary)",
                fontSize: "0.85rem",
                fontWeight: "500",
                cursor: "pointer",
                textAlign: "center",
              }}
            >
              ← Cambiar email
            </button>
          </form>
        )}

        {/* Volver al login */}
        <p style={{
          textAlign: "center",
          marginTop: "24px",
          fontSize: "0.88rem",
          color: "var(--color-text-light)",
        }}>
          <Link to="/login" style={{ color: "var(--color-primary)", fontWeight: "600" }}>
            ← Volver al inicio de sesión
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
