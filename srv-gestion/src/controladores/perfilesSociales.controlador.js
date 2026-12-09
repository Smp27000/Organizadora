// Controlador de perfiles sociales. La clave es (red social, persona).
const servicio = require('../servicios/perfilesSociales.servicio');
const envolver = require('../middlewares/envolver');

// En todas las rutas, req.cuenta.id es la cuenta dueña (la pone el middleware desde el token).
const listar = envolver(async (req, res) => {
  res.json(await servicio.listar(req.cuenta.id));
});

const listarPorUsuario = envolver(async (req, res) => {
  res.json(await servicio.listarPorUsuario(req.params.usuarioId, req.cuenta.id));
});

const obtener = envolver(async (req, res) => {
  res.json(await servicio.obtener(req.params.redSocialId, req.params.usuarioId, req.cuenta.id));
});

const crear = envolver(async (req, res) => {
  const perfil = await servicio.crear(req.cuenta.id, {
    idRedSocial: req.body.id_red_social,
    idUsuario: req.body.id_usuario,
    urlPerfil: req.body.url_perfil,
  });
  res.status(201).json(perfil);
});

const actualizar = envolver(async (req, res) => {
  const perfil = await servicio.actualizar(
    req.params.redSocialId,
    req.params.usuarioId,
    req.cuenta.id,
    { urlPerfil: req.body.url_perfil }
  );
  res.json(perfil);
});

const eliminar = envolver(async (req, res) => {
  await servicio.eliminar(req.params.redSocialId, req.params.usuarioId, req.cuenta.id);
  res.status(204).send();
});

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
