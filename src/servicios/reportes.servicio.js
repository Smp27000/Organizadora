// Servicio de reportes: obtiene los datos del servicio de gestion.
const cliente = require('./gestion.cliente');

// Devuelve el listado completo de personas (con telefonos y perfiles).
async function obtenerPersonas(token) {
  return cliente.obtenerPersonasCompletas(token);
}

module.exports = { obtenerPersonas };
