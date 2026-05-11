// =============================================
// app.js - Configuración central de Express
// =============================================
// Aquí se registran todos los middlewares globales y las rutas de la API.
// Estructura IDÉNTICA al Proyecto 1 (LittleCaesars):
//   - Se importan las rutas
//   - Se configura CORS, cookieParser y express.json()
//   - Se registran los endpoints con app.use("/api/...", ruta)
//
// CÓMO AGREGAR UN NUEVO MÓDULO:
//   1. Crea tu modelo en src/models/
//   2. Crea tu controlador en src/controllers/
//   3. Crea tu ruta en src/routes/
//   4. Importa y registra la ruta aquí con app.use("/api/...", tuRuta)

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config.js";

// ── Importación de rutas ──────────────────────────────────────────────────────
import tasksRoutes from "./src/routes/tasks.js";          // CRUD de tareas
import loginRoutes from "./src/routes/login.js";           // Inicio de sesión
import logoutRoutes from "./src/routes/logout.js";         // Cierre de sesión
import registerRoutes from "./src/routes/register.js";     // Registro de usuarios
import usersRoutes from "./src/routes/users.js";           // Gestión de usuarios
import refreshRoutes from "./src/routes/refresh.js";       // Renovar Access Token
import passwordRecoveryRoutes from "./src/routes/passwordRecovery.js"; // Recuperar contraseña

// Creamos la instancia de Express
const app = express();

// ── Orígenes permitidos para CORS ─────────────────────────────────────────────
// Permite peticiones desde el frontend en desarrollo y producción
const allowedOrigins = [
  config.frontend.url,
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean); // filtramos valores undefined/null

// ── Middleware CORS ────────────────────────────────────────────────────────────
// Permite solicitudes cross-origin desde el frontend y acepta cookies/credenciales
app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir peticiones sin origin (Postman, curl, apps móviles)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origen no permitido por CORS"));
    },
    credentials: true, // Necesario para que las cookies se envíen entre dominios
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Middleware para parsear cookies ────────────────────────────────────────────
// Permite acceder a req.cookies en los controladores (útil para el Refresh Token)
app.use(cookieParser());

// ── Middleware para parsear JSON ───────────────────────────────────────────────
// Convierte el body de las peticiones JSON en objetos JavaScript (req.body)
app.use(express.json());

// ── Middleware para datos URL-encoded ──────────────────────────────────────────
// Útil para formularios HTML tradicionales (aunque usaremos JSON)
app.use(express.urlencoded({ extended: true }));

// ── Registro de rutas de la API ────────────────────────────────────────────────
// Cada ruta tiene su prefijo /api/... que el frontend usará para las peticiones
app.use("/api/tasks", tasksRoutes);                        // GET, POST, PUT, DELETE tareas
app.use("/api/login", loginRoutes);                        // POST /api/login
app.use("/api/logout", logoutRoutes);                      // POST /api/logout
app.use("/api/register", registerRoutes);                  // POST /api/register
app.use("/api/users", usersRoutes);                        // GET, PUT, DELETE usuarios
app.use("/api/refresh", refreshRoutes);                    // POST /api/refresh (renovar token)
app.use("/api/password-recovery", passwordRecoveryRoutes); // POST recuperar contraseña

export default app;
