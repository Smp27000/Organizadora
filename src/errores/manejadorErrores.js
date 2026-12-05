// Middleware central de errores: responde siempre { "error": { "mensaje": "..." } }
// y nunca expone detalles internos.
const AppError = require('./AppError');

// Traduccion de los errores mas comunes de PostgreSQL a respuestas claras.
const ERRORES_PG = {
  '23505': { estado: 409, mensaje: 'El registro ya existe' },
  '23503': { estado: 409, mensaje: 'La operacion no se puede completar: hay registros relacionados' },
  '23514': { estado: 400, mensaje: 'Algun dato no cumple las reglas de la base de datos' },
};

function manejadorErrores(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.estado).json({ error: { mensaje: error.message } });
  }

  if (error && ERRORES_PG[error.code]) {
    const { estado, mensaje } = ERRORES_PG[error.code];
    return res.status(estado).json({ error: { mensaje } });
  }

  console.error('Error no controlado:', error);
  return res.status(500).json({ error: { mensaje: 'Error interno del servidor' } });
}

module.exports = manejadorErrores;
