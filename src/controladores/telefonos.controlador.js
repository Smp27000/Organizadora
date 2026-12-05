// Controlador de telefonos.
const servicio = require('../servicios/telefonos.servicio');
const envolver = require('../middlewares/envolver');

const listar = envolver(async (req, res) => {
  res.json(await servicio.listar());
});

const listarPorUsuario = envolver(async (req, res) => {
  res.json(await servicio.listarPorUsuario(req.params.usuarioId));
});

const obtener = envolver(async (req, res) => {
  res.json(await servicio.obtener(req.params.id));
});

const crear = envolver(async (req, res) => {
  const telefono = await servicio.crear({
    idUsuario: req.body.id_usuario,
    numero: req.body.numero,
    tipo: req.body.tipo,
  });
  res.status(201).json(telefono);
});

const actualizar = envolver(async (req, res) => {
  const telefono = await servicio.actualizar(req.params.id, {
    numero: req.body.numero,
    tipo: req.body.tipo,
  });
  res.json(telefono);
});

const eliminar = envolver(async (req, res) => {
  await servicio.eliminar(req.params.id);
  res.status(204).send();
});

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
