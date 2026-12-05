// Exige un token valido en la cabecera Authorization.
// Todos los endpoints de este servicio pasan por aqui.
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const AppError = require('../errores/AppError');

function autenticacion(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const [tipo, token] = cabecera.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'Falta el token de acceso'));
  }

  try {
    // El mismo JWT_SECRET que usa srv-auth.
    const datos = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    req.cuenta = { id: datos.sub, correo: datos.correo, nombre: datos.nombre };
    next();
  } catch (error) {
    next(new AppError(401, 'El token es invalido o vencio'));
  }
}

module.exports = autenticacion;
