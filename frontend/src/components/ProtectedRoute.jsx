// =============================================
// src/components/ProtectedRoute.jsx - Ruta Protegida
// =============================================
// Este componente envuelve las páginas que requieren autenticación.
// Si el usuario no está logueado, lo redirige a /login automáticamente.
//
// CÓMO FUNCIONA:
//   - loading: true → muestra spinner (verificando sesión)
//   - user: null → redirige a /login
//   - user: datos → renderiza los children normalmente
//
// USO en App.jsx:
//   <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />

import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext.jsx";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Mientras verificamos la sesión, mostramos un loader pastel
  if (loading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        flexDirection: "column",
        gap: "16px",
      }}>
        {/* Spinner animado con colores pastel */}
        <div style={{
          width: "48px",
          height: "48px",
          border: "4px solid var(--color-border)",
          borderTopColor: "var(--color-primary)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }} />
        <p style={{ color: "var(--color-text-light)", fontSize: "0.9rem" }}>
          Verificando sesión...
        </p>
      </div>
    );
  }

  // Si no hay usuario autenticado, redirigimos al login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // El usuario está autenticado: renderizamos la página solicitada
  return children;
};

export default ProtectedRoute;
