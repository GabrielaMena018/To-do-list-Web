// =============================================
// src/App.jsx - Router Principal de la Aplicación
// =============================================
// Define todas las rutas de la aplicación y las envuelve con AuthProvider.
// Estructura IDÉNTICA al Proyecto 2 (CRUD_react):
//   - AuthProvider: provee el contexto de autenticación a toda la app
//   - Rutas públicas:   /login, /register, /forgot-password
//   - Rutas protegidas: /tasks (requieren login → ProtectedRoute)
//   - Ruta raíz /:     redirige a /tasks (si está logueado) o /login
//
// CÓMO AGREGAR UNA NUEVA PÁGINA:
//   1. Crea el componente en src/pages/MiPagina.jsx
//   2. Si requiere login, envuélvela en <ProtectedRoute>
//   3. Agrega aquí: <Route path="/mi-ruta" element={<ProtectedRoute><MiPagina /></ProtectedRoute>} />

import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/authContext.jsx";

// Páginas públicas (accesibles sin iniciar sesión)
import Login          from "./pages/Login.jsx";
import Register       from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

// Páginas protegidas (requieren autenticación)
import Tasks          from "./pages/Tasks.jsx";

// Componente guardián de rutas privadas
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const App = () => {
  return (
    // AuthProvider envuelve TODA la app → todos los componentes pueden usar useAuth()
    <AuthProvider>
      <Routes>

        {/* ── Ruta raíz: redirige automáticamente ─────────────────────────── */}
        {/* Si el usuario va a "/" lo mandamos a /tasks */}
        {/* ProtectedRoute se encargará de redirigir a /login si no está logueado */}
        <Route path="/" element={<Navigate to="/tasks" replace />} />

        {/* ── Rutas PÚBLICAS ────────────────────────────────────────────────── */}
        {/* Accesibles sin iniciar sesión */}
        <Route path="/login"           element={<Login />} />
        <Route path="/register"        element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ── Rutas PROTEGIDAS ─────────────────────────────────────────────── */}
        {/* ProtectedRoute verifica el token JWT antes de renderizar la página */}
        {/* Si no hay sesión activa, redirige automáticamente a /login */}
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />

        {/* ── Ruta 404: cualquier ruta no definida va a /login ─────────────── */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </AuthProvider>
  );
};

export default App;
