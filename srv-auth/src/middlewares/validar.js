// Valida req.body contra un esquema de zod. Si algo esta mal, responde 400.
const AppError = require('../errores/AppError');

function validar(esquema) {
  return (req, res, next) => {
    const resultado = esquema.safeParse(req.body);
    if (!resultado.success) {
      const problema = resultado.error.issues[0];
      const campo = problema.path.join('.') || 'cuerpo';
      return next(new AppError(400, `Dato invalido en '${campo}': ${problema.message}`));
    }
    // Se reemplaza el body por los datos ya limpios (minusculas, recortados, etc.).
    req.body = resultado.data;
    next();
  };
}

module.exports = validar;
