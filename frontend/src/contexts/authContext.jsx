// =============================================
// src/contexts/authContext.jsx - Contexto de Autenticación Global
// =============================================
// Este contexto hace que el usuario y las funciones de auth estén disponibles
// en TODOS los componentes de la app sin pasar props manualmente.
//
// FLUJO DE DATOS:
//   AuthProvider (envuelve toda la app en App.jsx)
//     └── Cualquier componente puede usar: const { user, login, logout } = useAuth()
//
// CÓMO FUNCIONA EL TOKEN:
//   - El Access Token se guarda en sessionStorage (se borra al cerrar el navegador)
//   - El Refresh Token vive en una cookie HttpOnly (el servidor lo maneja)
//   - Al recargar la página: checkAuth() verifica el token guardado
//   - Si el Access Token expiró: se renueva automáticamente con /api/refresh
//
// AGREGAR DATOS AL CONTEXTO:
//   Si necesitas compartir más datos globalmente, agrégalos al value del Provider

import { createContext, useState, useEffect, useCallback, useContext } from "react";
import { useNavigate } from "react-router-dom";

// URL base del backend - todos los fetch del frontend apuntan aquí
const API_URL = "http://localhost:4000/api";
const TOKEN_KEY = "accessToken"; // Clave en sessionStorage

// Creamos el contexto (empieza en null, se llena en el Provider)
export const AuthContext = createContext(null);

/**
 * Hook personalizado para consumir el contexto de auth.
 * Uso: const { user, login, logout, loading } = useAuth();
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
};

/**
 * Provider que envuelve la app y provee el estado de autenticación.
 * Se coloca en App.jsx para que toda la app tenga acceso.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);          // Datos del usuario logueado
  const [accessToken, setAccessToken] = useState(null); // El JWT de acceso
  const [loading, setLoading] = useState(true);    // Cargando verificación inicial

  const navigate = useNavigate();

  // ── Helpers de almacenamiento ──────────────────────────────────────────────

  /** Guarda el Access Token en sessionStorage */
  const saveToken = useCallback((token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    setAccessToken(token);
  }, []);

  /** Obtiene el Access Token guardado */
  const getToken = useCallback(() => {
    return accessToken || sessionStorage.getItem(TOKEN_KEY);
  }, [accessToken]);

  /** Limpia la sesión local completamente */
  const clearSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  // ── Renovar Access Token ───────────────────────────────────────────────────

  /**
   * Pide un nuevo Access Token usando el Refresh Token de la cookie.
   * Se llama automáticamente cuando el Access Token expira.
   * Retorna el nuevo token o null si la sesión expiró.
   */
  const refreshAccessToken = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/refresh`, {
        method: "POST",
        credentials: "include", // Envía la cookie del Refresh Token automáticamente
      });

      if (!res.ok) return null;

      const data = await res.json();
      const newToken = data?.data?.accessToken;
      if (newToken) {
        saveToken(newToken);
        return newToken;
      }
      return null;
    } catch {
      return null;
    }
  }, [saveToken]);

  // ── Función de login ───────────────────────────────────────────────────────

  /**
   * Autentica al usuario contra el backend.
   * En éxito: guarda el token y los datos del usuario.
   * Retorna { success, message }
   */
  const login = useCallback(async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include", // Permite recibir la cookie del Refresh Token
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, message: data.message || "Error al iniciar sesión" };
      }

      // Guardamos el Access Token y los datos del usuario
      saveToken(data.data.accessToken);
      setUser(data.data.user);

      return { success: true };
    } catch {
      return { success: false, message: "Error de conexión con el servidor" };
    }
  }, [saveToken]);

  // ── Función de logout ──────────────────────────────────────────────────────

  /**
   * Cierra la sesión: llama al backend (borra la cookie) y limpia el estado local.
   */
  const logout = useCallback(async () => {
    try {
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      clearSession();
      navigate("/login");
    }
  }, [clearSession, navigate]);

  // ── Verificación inicial al cargar la app ──────────────────────────────────

  /**
   * Al montar la app, verifica si hay una sesión activa guardada.
   * Si el token expiró, intenta renovarlo con el Refresh Token.
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = sessionStorage.getItem(TOKEN_KEY);

        if (!token) {
          // No hay token guardado, el usuario no está logueado
          setLoading(false);
          return;
        }

        // Intentamos obtener el perfil del usuario con el token guardado
        const res = await fetch(`${API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });

        if (res.ok) {
          // El token sigue válido: guardamos los datos del usuario
          const data = await res.json();
          setUser(data.data);
          setAccessToken(token);
        } else if (res.status === 401) {
          // El Access Token expiró: intentamos renovarlo
          const newToken = await refreshAccessToken();
          if (newToken) {
            // Renovación exitosa: buscamos los datos del usuario con el nuevo token
            const retryRes = await fetch(`${API_URL}/users/me`, {
              headers: { Authorization: `Bearer ${newToken}` },
              credentials: "include",
            });
            if (retryRes.ok) {
              const retryData = await retryRes.json();
              setUser(retryData.data);
            } else {
              clearSession();
            }
          } else {
            // El Refresh Token también expiró: forzamos login
            clearSession();
          }
        } else {
          clearSession();
        }
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []); // Solo se ejecuta al montar el componente (una vez)

  // ── Valores expuestos al resto de la app ──────────────────────────────────

  return (
    <AuthContext.Provider
      value={{
        user,           // { id, name, email } del usuario logueado (null si no está logueado)
        setUser,        // Para actualizar los datos del usuario desde otros componentes
        accessToken,    // El JWT de acceso (para enviarlo en los headers Authorization)
        getToken,       // Función para obtener el token actual
        login,          // Función para iniciar sesión
        logout,         // Función para cerrar sesión
        refreshAccessToken, // Para renovar el token desde otros componentes
        loading,        // true mientras se verifica la sesión inicial
        API: API_URL,   // URL base del API para usarla en todos los fetches
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
