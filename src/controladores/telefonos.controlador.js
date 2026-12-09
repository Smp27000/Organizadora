// Controlador de telefonos.
const servicio = require('../servicios/telefonos.servicio');
const envolver = require('../middlewares/envolver');

// En todas las rutas, req.cuenta.id es la cuenta dueña (la pone el middleware desde el token).
const listar = envolver(async (req, res) => {
  res.json(await servicio.listar(req.cuenta.id));
});

const listarPorUsuario = envolver(async (req, res) => {
  res.json(await servicio.listarPorUsuario(req.params.usuarioId, req.cuenta.id));
});

const obtener = envolver(async (req, res) => {
  res.json(await servicio.obtener(req.params.id, req.cuenta.id));
});

const crear = envolver(async (req, res) => {
  const telefono = await servicio.crear(req.cuenta.id, {
    idUsuario: req.body.id_usuario,
    numero: req.body.numero,
    tipo: req.body.tipo,
  });
  res.status(201).json(telefono);
});

const actualizar = envolver(async (req, res) => {
  const telefono = await servicio.actualizar(req.params.id, req.cuenta.id, {
    numero: req.body.numero,
    tipo: req.body.tipo,
  });
  res.json(telefono);
});

const eliminar = envolver(async (req, res) => {
  await servicio.eliminar(req.params.id, req.cuenta.id);
  res.status(204).send();
});

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
