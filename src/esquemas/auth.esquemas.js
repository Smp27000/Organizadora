// Esquemas de validacion (zod) de las entradas del servicio.
const { z } = require('zod');

// Se normaliza el correo a minusculas y sin espacios.
const correo = z
  .string()
  .trim()
  .email('El correo no es valido')
  .max(254)
  .transform((valor) => valor.toLowerCase());

const registro = z.object({
  correo,
  nombre: z.string().trim().min(2, 'El nombre es muy corto').max(100),
  // bcrypt solo usa los primeros 72 bytes de la contrasena.
  password: z.string().min(8, 'La contrasena debe tener al menos 8 caracteres').max(72),
});

const verificar = z.object({
  correo,
  codigo: z.string().regex(/^\d{6}$/, 'El codigo debe tener 6 digitos'),
});

const reenviar = z.object({ correo });

const login = z.object({
  correo,
  password: z.string().min(1, 'La contrasena es obligatoria').max(72),
});

const canje = z.object({
  codigo: z.string().min(16, 'El codigo no es valido').max(128),
});

module.exports = { registro, verificar, reenviar, login, canje };
