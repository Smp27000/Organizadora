// Cliente HTTP hacia srv-gestion. Es el unico sitio del servicio que hace fetch.
// Se usa el fetch nativo de Node (Node 18+).
const { env } = require('../config/env');
const AppError = require('../errores/AppError');

const TIEMPO_LIMITE_MS = 10000;

// Pide a srv-gestion el listado completo de personas (con telefonos y perfiles).
// Reenvia el mismo token del usuario.
async function obtenerPersonasCompletas(token) {
  const url = `${env.PERSONAL_SERVICE_URL}/api/usuarios/completo`;

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIEMPO_LIMITE_MS),
    });
  } catch (error) {
    // No hubo respuesta: el servicio esta caido o tardo demasiado -> 503.
    throw new AppError(503, 'El servicio de gestion no esta disponible');
  }

  if (respuesta.status === 401) {
    // El servicio de gestion rechazo el token -> 401.
    throw new AppError(401, 'El servicio de gestion rechazo el token');
  }

  if (!respuesta.ok) {
    // Respondio, pero con un error -> 502 (pasarela incorrecta).
    throw new AppError(502, 'El servicio de gestion respondio con un error');
  }

  return respuesta.json();
}

module.exports = { obtenerPersonasCompletas };
