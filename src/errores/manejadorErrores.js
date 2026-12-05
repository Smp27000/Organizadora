// Middleware central de errores: responde siempre { "error": { "mensaje": "..." } }
// y nunca expone detalles internos.
const AppError = require('./AppError');

function manejadorErrores(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.estado).json({ error: { mensaje: error.message } });
  }

  // Error inesperado: se registra en consola y al cliente se le da un mensaje generico.
  console.error('Error no controlado:', error);
  return res.status(500).json({ error: { mensaje: 'Error interno del servidor' } });
}

module.exports = manejadorErrores;
