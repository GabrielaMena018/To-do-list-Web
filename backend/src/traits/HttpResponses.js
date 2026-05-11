// =============================================
// src/traits/HttpResponses.js - Respuestas HTTP Estandarizadas
// =============================================
// Este archivo centraliza todas las respuestas HTTP del servidor.
// En lugar de llamar res.status(200).json({...}) en cada controlador,
// usamos métodos como HttpResponses.ok(res, data, message).
//
// VENTAJA: Si cambiamos el formato de respuesta, solo lo cambiamos aquí.
// CÓMO USAR en un controlador:
//   import HttpResponses from "../traits/HttpResponses.js";
//   return HttpResponses.ok(res, misDatos, "Operación exitosa");

const HttpResponses = {

  // 200 OK - Operación exitosa (GET, PUT, DELETE exitosos)
  ok: (res, data = null, message = "Operación exitosa") => {
    return res.status(200).json({
      success: true,
      message,
      data,
    });
  },

  // 201 Created - Recurso creado exitosamente (POST exitoso)
  created: (res, data = null, message = "Recurso creado correctamente") => {
    return res.status(201).json({
      success: true,
      message,
      data,
    });
  },

  // 400 Bad Request - Datos inválidos o faltantes en la petición
  badRequest: (res, message = "Solicitud inválida", errors = null) => {
    return res.status(400).json({
      success: false,
      message,
      errors,
    });
  },

  // 401 Unauthorized - No autenticado (sin token o token inválido)
  unauthorized: (res, message = "No autorizado. Inicia sesión primero") => {
    return res.status(401).json({
      success: false,
      message,
    });
  },

  // 403 Forbidden - Autenticado pero sin permisos suficientes
  forbidden: (res, message = "Acceso prohibido") => {
    return res.status(403).json({
      success: false,
      message,
    });
  },

  // 404 Not Found - El recurso no existe en la base de datos
  notFound: (res, message = "Recurso no encontrado") => {
    return res.status(404).json({
      success: false,
      message,
    });
  },

  // 409 Conflict - El recurso ya existe (email duplicado, etc.)
  conflict: (res, message = "El recurso ya existe") => {
    return res.status(409).json({
      success: false,
      message,
    });
  },

  // 500 Internal Server Error - Error inesperado del servidor
  serverError: (res, message = "Error interno del servidor", error = null) => {
    return res.status(500).json({
      success: false,
      message,
      error: process.env.NODE_ENV === "development" ? error : undefined,
      // Solo mostramos el detalle del error en desarrollo, no en producción
    });
  },
};

export default HttpResponses;
