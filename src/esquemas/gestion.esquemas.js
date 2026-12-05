// Esquemas de validacion (zod) de todas las entradas del servicio.
// Los nombres van en snake_case para que coincidan con la base de datos.
const { z } = require('zod');

const hoy = () => new Date().toISOString().slice(0, 10);

const fechaNacimiento = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD')
  .refine((valor) => valor <= hoy(), 'La fecha de nacimiento no puede ser futura');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

// Personas
const persona = z.object({
  nombre: z.string().trim().min(2, 'El nombre es muy corto').max(100),
  apellido: z.string().trim().min(2, 'El apellido es muy corto').max(100),
  fecha_nacimiento: fechaNacimiento,
  ciudad: z.string().trim().min(2, 'La ciudad es muy corta').max(100),
});

// Telefonos
const telefono = z.object({
  id_usuario: z.coerce.number().int().positive(),
  numero: z.string().trim().min(7, 'El numero es muy corto').max(20),
  tipo: z.enum(TIPOS_TELEFONO, { message: 'El tipo de telefono no es valido' }),
});

const telefonoActualizar = z.object({
  numero: z.string().trim().min(7, 'El numero es muy corto').max(20),
  tipo: z.enum(TIPOS_TELEFONO, { message: 'El tipo de telefono no es valido' }),
});

// Redes sociales
const redSocial = z.object({
  nombre: z.string().trim().min(2, 'El nombre es muy corto').max(50),
});

// Perfiles sociales
const perfilSocial = z.object({
  id_red_social: z.coerce.number().int().positive(),
  id_usuario: z.coerce.number().int().positive(),
  url_perfil: z
    .string()
    .trim()
    .max(255)
    .url('La direccion del perfil no es valida (debe empezar por http:// o https://)'),
});

const perfilSocialActualizar = z.object({
  url_perfil: perfilSocial.shape.url_perfil,
});

// Parametros de la URL
const parametrosId = z.object({ id: z.coerce.number().int().positive() });
const parametrosUsuario = z.object({ usuarioId: z.coerce.number().int().positive() });
const parametrosPerfil = z.object({
  redSocialId: z.coerce.number().int().positive(),
  usuarioId: z.coerce.number().int().positive(),
});

module.exports = {
  persona,
  telefono,
  telefonoActualizar,
  redSocial,
  perfilSocial,
  perfilSocialActualizar,
  parametrosId,
  parametrosUsuario,
  parametrosPerfil,
};
