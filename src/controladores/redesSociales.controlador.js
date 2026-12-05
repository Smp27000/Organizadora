// Controlador de redes sociales.
const servicio = require('../servicios/redesSociales.servicio');
const envolver = require('../middlewares/envolver');

const listar = envolver(async (req, res) => {
  res.json(await servicio.listar());
});

const obtener = envolver(async (req, res) => {
  res.json(await servicio.obtener(req.params.id));
});

const crear = envolver(async (req, res) => {
  const red = await servicio.crear({ nombre: req.body.nombre });
  res.status(201).json(red);
});

const actualizar = envolver(async (req, res) => {
  const red = await servicio.actualizar(req.params.id, { nombre: req.body.nombre });
  res.json(red);
});

const eliminar = envolver(async (req, res) => {
  await servicio.eliminar(req.params.id);
  res.status(204).send();
});

module.exports = { listar, obtener, crear, actualizar, eliminar };
