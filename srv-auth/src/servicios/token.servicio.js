// Firma y verificacion del JWT. Los tres servicios comparten el mismo JWT_SECRET.
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

// El token lleva: sub (id de la cuenta), correo, nombre y vencimiento.
function firmar(usuario) {
  return jwt.sign(
    { sub: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
    env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: env.JWT_EXPIRA_EN }
  );
}

module.exports = { firmar };
