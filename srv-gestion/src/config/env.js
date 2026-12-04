// Lee y valida las variables de entorno.
require('dotenv').config();
const { z } = require('zod');

// Variables que el servicio necesita SIEMPRE para arrancar.
const esquemaBase = z.object({
  PORT: z.coerce.number().int().positive().default(3002),
  DATABASE_URL: z.string().min(1, 'es obligatoria'),
  DB_SSL: z.string().default('false'),
  // Esquema donde viven las tablas de ESTE servicio (en Supabase: srv_personal).
  DB_SCHEMA: z.string().default('public'),
  JWT_SECRET: z.string().min(16, 'debe tener al menos 16 caracteres'),
});

const resultado = esquemaBase.safeParse(process.env);

if (!resultado.success) {
  const detalles = resultado.error.issues
    .map((problema) => ` - ${problema.path.join('.')}: ${problema.message}`)
    .join('\n');
  throw new Error(`Faltan o son invalidas variables de entorno:\n${detalles}`);
}

const env = {
  PUERTO: resultado.data.PORT,
  DATABASE_URL: resultado.data.DATABASE_URL,
  DB_SSL: resultado.data.DB_SSL === 'true',
  DB_SCHEMA: resultado.data.DB_SCHEMA,
  JWT_SECRET: resultado.data.JWT_SECRET,
};

module.exports = { env };
