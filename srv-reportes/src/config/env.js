// Lee y valida las variables de entorno.
require('dotenv').config();
const { z } = require('zod');

const esquema = z.object({
  PORT: z.coerce.number().int().positive().default(3003),
  PERSONAL_SERVICE_URL: z.string().url('debe ser una URL valida (http:// o https://)'),
  JWT_SECRET: z.string().min(16, 'debe tener al menos 16 caracteres'),
});

const resultado = esquema.safeParse(process.env);

if (!resultado.success) {
  const detalles = resultado.error.issues
    .map((problema) => ` - ${problema.path.join('.')}: ${problema.message}`)
    .join('\n');
  throw new Error(`Faltan o son invalidas variables de entorno:\n${detalles}`);
}

const env = {
  PUERTO: resultado.data.PORT,
  // Se quita la barra final para armar las URLs sin dobles barras.
  PERSONAL_SERVICE_URL: resultado.data.PERSONAL_SERVICE_URL.replace(/\/+$/, ''),
  JWT_SECRET: resultado.data.JWT_SECRET,
};

module.exports = { env };
