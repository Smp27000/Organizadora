// Controladores del flujo OAuth.
const oauthServicio = require('../servicios/oauth.servicio');
const paginaResultado = require('../vistas/resultadoOauth');
const { requerida } = require('../config/env');
const AppError = require('../errores/AppError');

function iniciarGoogle(req, res) {
  return oauthServicio.crearUrlAutorizacion(oauthServicio.GOOGLE).then((url) => res.redirect(url));
}

function iniciarFacebook(req, res) {
  return oauthServicio.crearUrlAutorizacion(oauthServicio.FACEBOOK).then((url) => res.redirect(url));
}

// Logica comun del callback de cualquier proveedor.
async function manejarCallback(proveedor, req, res) {
  const { code, state, error } = req.query;

  // Si la persona cancela, el proveedor devuelve un `error`.
  if (error) {
    throw new AppError(400, 'La persona cancelo el acceso o el proveedor devolvio un error');
  }

  await oauthServicio.validarState(proveedor, state);

  if (!code) {
    throw new AppError(400, 'Falta el parametro code');
  }

  const perfil = await oauthServicio.obtenerPerfil(proveedor, code);
  const usuario = await oauthServicio.vincularCuenta(proveedor, perfil);
  const codigo = await oauthServicio.generarCodigoIntercambio(usuario.id);

  // Se redirige con el codigo de un solo uso. El JWT nunca viaja en la URL.
  const destino = requerida('APP_REDIRECT_URL');
  res.redirect(`${destino}?codigo=${encodeURIComponent(codigo)}`);
}

function callbackGoogle(req, res) {
  return manejarCallback(oauthServicio.GOOGLE, req, res);
}

function callbackFacebook(req, res) {
  return manejarCallback(oauthServicio.FACEBOOK, req, res);
}

// Ruta propia que muestra el codigo recibido (uso en la entrega).
function resultado(req, res) {
  res.type('html').send(paginaResultado({ codigo: req.query.codigo, error: req.query.error }));
}

// Cambia el codigo de un solo uso por el JWT.
async function canjear(req, res) {
  const resultadoCanje = await oauthServicio.canjearCodigo(req.body.codigo);
  res.json(resultadoCanje);
}

module.exports = {
  iniciarGoogle,
  callbackGoogle,
  iniciarFacebook,
  callbackFacebook,
  resultado,
  canjear,
};
