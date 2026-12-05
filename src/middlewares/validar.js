// Valida una parte de la peticion (body o params) contra un esquema de zod.
const AppError = require('../errores/AppError');

function validar(esquema, parte = 'body') {
  return (req, res, next) => {
    const resultado = esquema.safeParse(req[parte]);
    if (!resultado.success) {
      const problema = resultado.error.issues[0];
      const campo = problema.path.join('.') || parte;
      return next(new AppError(400, `Dato invalido en '${campo}': ${problema.message}`));
    }
    // Se deja la peticion con los datos ya limpios (numeros convertidos, etc.).
    req[parte] = resultado.data;
    next();
  };
}

module.exports = validar;
