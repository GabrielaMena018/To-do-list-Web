// =============================================
// src/main.jsx - Punto de entrada de React
// =============================================
// Aquí arranca toda la aplicación React.
// StrictMode detecta problemas en desarrollo (renderiza dos veces en dev).
// BrowserRouter proporciona el sistema de rutas a toda la app.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css"; // Estilos globales pastel

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
