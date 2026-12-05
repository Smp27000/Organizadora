// Reglas de negocio de la autenticacion con correo y contrasena.
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const AppError = require('../errores/AppError');
const usuariosRepo = require('../repositorios/usuarios.repo');
const verificacionesRepo = require('../repositorios/verificaciones.repo');
const correoServicio = require('./correo.servicio');
const tokenServicio = require('./token.servicio');
const { generarCodigo, hashear, hashesIguales } = require('../utilidades/codigos');

const MINUTOS_CODIGO = 15; // el codigo vence en 15 minutos
const MAX_INTENTOS = 5; // un codigo admite maximo 5 intentos
const COSTO_BCRYPT = 10;

// Crea una verificacion nueva (anulando las anteriores) y envia el codigo.
async function crearYEnviarCodigo(usuario) {
  await verificacionesRepo.anularPendientes(usuario.id);

  const codigo = generarCodigo();
  const expiraEn = new Date(Date.now() + MINUTOS_CODIGO * 60 * 1000);

  await verificacionesRepo.crear({
    usuarioId: usuario.id,
    tipo: 'codigo',
    tokenHash: hashear(codigo),
    expiraEn,
  });

  return correoServicio.enviarCodigoVerificacion({
    correo: usuario.correo,
    nombre: usuario.nombre,
    codigo,
  });
}

// Registro: la cuenta queda pendiente de verificacion.
async function registrar({ correo, nombre, password }) {
  const existente = await usuariosRepo.buscarPorCorreo(correo);
  if (existente) {
    throw new AppError(409, 'El correo ya esta registrado');
  }

  // La contrasena nunca se guarda en texto plano.
  const passwordHash = await bcrypt.hash(password, COSTO_BCRYPT);

  const usuario = await usuariosRepo.crear({
    id: crypto.randomUUID(),
    correo,
    nombre,
    passwordHash,
  });

  const resultadoCorreo = await crearYEnviarCodigo(usuario);

  return {
    mensaje: resultadoCorreo.enviado
      ? 'Cuenta creada. Revisa tu correo para verificarla.'
      : 'Cuenta creada, pero no se pudo enviar el correo. Pide el reenvio.',
    correoEnviado: resultadoCorreo.enviado,
    usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
  };
}

// Verificacion con el codigo de 6 digitos.
async function verificar({ correo, codigo }) {
  const usuario = await usuariosRepo.buscarPorCorreo(correo);
  if (!usuario) {
    throw new AppError(404, 'No existe una cuenta con ese correo');
  }
  if (usuario.verificado) {
    return { mensaje: 'La cuenta ya estaba verificada' };
  }

  const verificacion = await verificacionesRepo.buscarActivaPorUsuario(usuario.id, 'codigo');
  if (!verificacion) {
    throw new AppError(400, 'No hay un codigo pendiente. Pide uno nuevo');
  }
  if (new Date(verificacion.expira_en) <= new Date()) {
    await verificacionesRepo.anular(verificacion.id);
    throw new AppError(400, 'El codigo vencio. Pide uno nuevo');
  }
  if (verificacion.intentos >= MAX_INTENTOS) {
    await verificacionesRepo.anular(verificacion.id);
    throw new AppError(400, 'Se supero el numero de intentos. Pide un codigo nuevo');
  }

  const coincide = hashesIguales(hashear(codigo), verificacion.token_hash);
  if (!coincide) {
    const intentos = await verificacionesRepo.incrementarIntentos(verificacion.id);
    if (intentos >= MAX_INTENTOS) {
      await verificacionesRepo.anular(verificacion.id);
    }
    throw new AppError(400, 'Codigo incorrecto');
  }

  await verificacionesRepo.marcarUsado(verificacion.id);
  await usuariosRepo.marcarVerificado(usuario.id);

  return { mensaje: 'Cuenta verificada correctamente' };
}

// Reenvio: anula la verificacion anterior y envia una nueva.
async function reenviar({ correo }) {
  const usuario = await usuariosRepo.buscarPorCorreo(correo);
  // Se responde igual exista o no la cuenta, para no revelar quien esta registrado.
  if (!usuario || usuario.verificado) {
    return { mensaje: 'Si el correo esta registrado y sin verificar, enviamos un nuevo codigo.' };
  }

  const resultado = await crearYEnviarCodigo(usuario);
  return {
    mensaje: resultado.enviado
      ? 'Enviamos un nuevo codigo a tu correo.'
      : 'No se pudo enviar el correo. Intenta de nuevo en unos minutos.',
    correoEnviado: resultado.enviado,
  };
}

// Login: solo una cuenta verificada puede iniciar sesion.
async function iniciarSesion({ correo, password }) {
  const usuario = await usuariosRepo.buscarPorCorreo(correo);
  if (!usuario || !usuario.password_hash) {
    throw new AppError(401, 'Correo o contrasena incorrectos');
  }

  const coincide = await bcrypt.compare(password, usuario.password_hash);
  if (!coincide) {
    throw new AppError(401, 'Correo o contrasena incorrectos');
  }

  if (!usuario.verificado) {
    throw new AppError(403, 'La cuenta no esta verificada');
  }

  return {
    token: tokenServicio.firmar(usuario),
    usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
  };
}

module.exports = { registrar, verificar, reenviar, iniciarSesion };
