// Flujo OAuth 2.0 (Authorization Code) con Google y Facebook, manejado por el backend.
const crypto = require('crypto');

const AppError = require('../errores/AppError');
const { requerida } = require('../config/env');
const usuariosRepo = require('../repositorios/usuarios.repo');
const identidadesRepo = require('../repositorios/identidadesOauth.repo');
const estadosRepo = require('../repositorios/oauthStates.repo');
const verificacionesRepo = require('../repositorios/verificaciones.repo');
const codigosRepo = require('../repositorios/codigosIntercambio.repo');
const tokenServicio = require('./token.servicio');
const { generarToken, hashear } = require('../utilidades/codigos');

const MINUTOS_STATE = 10; // el state vence en 10 minutos
const MINUTOS_CANJE = 5; // el codigo de canje vence en 5 minutos

const GOOGLE = 'google';
const FACEBOOK = 'facebook';

// Datos de cada proveedor. Los secretos SIEMPRE salen de variables de entorno.
function datosProveedor(proveedor) {
  if (proveedor === GOOGLE) {
    return {
      autorizacion: 'https://accounts.google.com/o/oauth2/v2/auth',
      token: 'https://oauth2.googleapis.com/token',
      // Solo se piden los permisos necesarios.
      scope: 'openid email profile',
      clientId: requerida('GOOGLE_CLIENT_ID'),
      clientSecret: requerida('GOOGLE_CLIENT_SECRET'),
      redirectUri: requerida('GOOGLE_REDIRECT_URI'),
    };
  }
  if (proveedor === FACEBOOK) {
    return {
      autorizacion: 'https://www.facebook.com/v19.0/dialog/oauth',
      token: 'https://graph.facebook.com/v19.0/oauth/access_token',
      scope: 'email public_profile',
      clientId: requerida('FACEBOOK_CLIENT_ID'),
      clientSecret: requerida('FACEBOOK_CLIENT_SECRET'),
      redirectUri: requerida('FACEBOOK_REDIRECT_URI'),
    };
  }
  throw new AppError(400, 'Proveedor no soportado');
}

// Genera un state aleatorio, lo guarda hasheado y arma la URL de autorizacion.
async function crearUrlAutorizacion(proveedor) {
  const config = datosProveedor(proveedor);

  const state = generarToken();
  const expiraEn = new Date(Date.now() + MINUTOS_STATE * 60 * 1000);
  await estadosRepo.crear({ stateHash: hashear(state), proveedor, expiraEn });

  const parametros = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: config.scope,
    state,
  });
  if (proveedor === GOOGLE) parametros.set('prompt', 'select_account');

  return `${config.autorizacion}?${parametros.toString()}`;
}

// El state se comprueba en el callback: un solo uso y con vencimiento.
async function validarState(proveedor, state) {
  if (!state) {
    throw new AppError(400, 'Falta el parametro state');
  }
  const fila = await estadosRepo.consumir(hashear(state), proveedor);
  if (!fila) {
    throw new AppError(400, 'El state es invalido o vencio');
  }
}

async function obtenerPerfilGoogle(code, config) {
  const respuestaToken = await fetch(config.token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  if (!respuestaToken.ok) {
    throw new AppError(400, 'No se pudo validar el codigo con Google');
  }
  const datosToken = await respuestaToken.json();

  const respuestaPerfil = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${datosToken.access_token}` },
  });
  if (!respuestaPerfil.ok) {
    throw new AppError(400, 'No se pudo obtener el perfil de Google');
  }
  const perfil = await respuestaPerfil.json();

  return {
    proveedorId: perfil.sub,
    correo: perfil.email,
    nombre: perfil.name || (perfil.email || '').split('@')[0],
  };
}

async function obtenerPerfilFacebook(code, config) {
  const urlToken = new URL(config.token);
  urlToken.searchParams.set('client_id', config.clientId);
  urlToken.searchParams.set('client_secret', config.clientSecret);
  urlToken.searchParams.set('redirect_uri', config.redirectUri);
  urlToken.searchParams.set('code', code);

  const respuestaToken = await fetch(urlToken);
  if (!respuestaToken.ok) {
    throw new AppError(400, 'No se pudo validar el codigo con Facebook');
  }
  const datosToken = await respuestaToken.json();

  const urlPerfil = new URL('https://graph.facebook.com/me');
  urlPerfil.searchParams.set('fields', 'id,name,email');
  urlPerfil.searchParams.set('access_token', datosToken.access_token);

  const respuestaPerfil = await fetch(urlPerfil);
  if (!respuestaPerfil.ok) {
    throw new AppError(400, 'No se pudo obtener el perfil de Facebook');
  }
  const perfil = await respuestaPerfil.json();

  return {
    proveedorId: perfil.id,
    correo: perfil.email, // puede venir vacio si la persona no lo autoriza
    nombre: perfil.name || perfil.id,
  };
}

async function obtenerPerfil(proveedor, code) {
  const config = datosProveedor(proveedor);
  if (proveedor === GOOGLE) return obtenerPerfilGoogle(code, config);
  return obtenerPerfilFacebook(code, config);
}

// Una sola cuenta por correo: si ya existe, se vincula; si no, se crea.
async function vincularCuenta(proveedor, perfil) {
  if (!perfil.correo) {
    throw new AppError(400, `El proveedor ${proveedor} no entrego un correo`);
  }
  const correo = perfil.correo.trim().toLowerCase();

  // 1) Ya existe una identidad de ese proveedor con ese id.
  const identidad = await identidadesRepo.buscarPorProveedor(proveedor, perfil.proveedorId);
  if (identidad) {
    return usuariosRepo.buscarPorId(identidad.usuario_id);
  }

  // 2) Buscar la cuenta por correo.
  let usuario = await usuariosRepo.buscarPorCorreo(correo);

  if (!usuario) {
    usuario = await usuariosRepo.crear({
      id: crypto.randomUUID(),
      correo,
      nombre: perfil.nombre,
      passwordHash: null, // entro por un proveedor, no tiene contrasena
    });
    await usuariosRepo.marcarVerificado(usuario.id);
  } else if (!usuario.verificado) {
    // El proveedor ya comprobo el correo: se anula la contrasena y lo pendiente,
    // y se marca verificada para que nadie se apropie de un correo ajeno.
    await verificacionesRepo.anularPendientes(usuario.id);
    await usuariosRepo.marcarVerificadoSinPassword(usuario.id);
    usuario = await usuariosRepo.buscarPorId(usuario.id);
  }

  // Evita dos identidades del mismo proveedor para la misma cuenta.
  const yaVinculada = await identidadesRepo.buscarPorUsuarioYProveedor(usuario.id, proveedor);
  if (yaVinculada && yaVinculada.proveedor_id !== perfil.proveedorId) {
    throw new AppError(409, `La cuenta ya tiene una identidad de ${proveedor}`);
  }
  if (!yaVinculada) {
    await identidadesRepo.crear({
      usuarioId: usuario.id,
      proveedor,
      proveedorId: perfil.proveedorId,
    });
  }

  return usuariosRepo.buscarPorId(usuario.id);
}

// Codigo de un solo uso que el callback entrega al cliente (el JWT nunca viaja en la URL).
async function generarCodigoIntercambio(usuarioId) {
  const codigo = generarToken();
  const expiraEn = new Date(Date.now() + MINUTOS_CANJE * 60 * 1000);
  await codigosRepo.crear({ codigoHash: hashear(codigo), usuarioId, expiraEn });
  return codigo;
}

// El cliente cambia el codigo de un solo uso por el JWT.
async function canjearCodigo(codigo) {
  const fila = await codigosRepo.consumir(hashear(codigo));
  if (!fila) {
    throw new AppError(400, 'El codigo de intercambio es invalido o vencio');
  }

  const usuario = await usuariosRepo.buscarPorId(fila.usuario_id);
  if (!usuario) {
    throw new AppError(400, 'La cuenta ya no existe');
  }

  return {
    token: tokenServicio.firmar(usuario),
    usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
  };
}

module.exports = {
  GOOGLE,
  FACEBOOK,
  crearUrlAutorizacion,
  validarState,
  obtenerPerfil,
  vincularCuenta,
  generarCodigoIntercambio,
  canjearCodigo,
};
