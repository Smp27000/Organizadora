// Middleware de autenticacion JWT para rutas protegidas de srv-autenticacion.
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const AppError = require('../errores/AppError');

function autenticar(req, _res, next) {
  const encabezado = req.headers.authorization || '';
  if (!encabezado.startsWith('Bearer ')) {
    return next(new AppError(401, 'Token de autorizacion requerido.'));
  }

  const token = encabezado.slice(7).trim();
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    req.usuario = {
      id: payload.sub,
      correo: payload.correo,
      nombre: payload.nombre,
    };
    return next();
  } catch {
    return next(new AppError(401, 'Token invalido o expirado.'));
  }
}

module.exports = autenticar;
