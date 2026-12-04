// Lee y valida las variables de entorno.
require('dotenv').config();
const { z } = require('zod');
const AppError = require('../errores/AppError');

// Variables que el servicio necesita SIEMPRE para arrancar.
const esquemaBase = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1, 'es obligatoria'),
  DB_SSL: z.string().default('false'),
  // Esquema donde viven las tablas de ESTE servicio (en Supabase: srv_auth).
  DB_SCHEMA: z.string().default('public'),
  JWT_SECRET: z.string().min(16, 'debe tener al menos 16 caracteres'),
  JWT_EXPIRA_EN: z.string().default('1d'),
});

const resultado = esquemaBase.safeParse(process.env);

if (!resultado.success) {
  const detalles = resultado.error.issues
    .map((problema) => ` - ${problema.path.join('.')}: ${problema.message}`)
    .join('\n');
  // Se falla al arrancar para no dejar el servicio a medias.
  throw new Error(`Faltan o son invalidas variables de entorno:\n${detalles}`);
}

const env = {
  PUERTO: resultado.data.PORT,
  DATABASE_URL: resultado.data.DATABASE_URL,
  DB_SSL: resultado.data.DB_SSL === 'true',
  DB_SCHEMA: resultado.data.DB_SCHEMA,
  JWT_SECRET: resultado.data.JWT_SECRET,
  JWT_EXPIRA_EN: resultado.data.JWT_EXPIRA_EN,
};

// Se pide una variable en el momento en que de verdad se usa.
// Asi el servicio arranca aunque todavia no tengas Google, Facebook o EmailJS.
function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) {
    throw new AppError(500, `Falta configurar la variable de entorno ${nombre}`);
  }
  return valor;
}

module.exports = { env, requerida };
