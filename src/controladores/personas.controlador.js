// Controlador de personas: recibe la peticion, llama al servicio y responde.
const servicio = require('../servicios/personas.servicio');
const envolver = require('../middlewares/envolver');

// El cuerpo llega en snake_case (como en la base); el repositorio usa camelCase.
function aDatos(cuerpo) {
  return {
    nombre: cuerpo.nombre,
    apellido: cuerpo.apellido,
    fechaNacimiento: cuerpo.fecha_nacimiento,
    ciudad: cuerpo.ciudad,
  };
}

// En todas las rutas, req.cuenta.id es la cuenta dueña (la pone el middleware desde el token).
const listar = envolver(async (req, res) => {
  res.json(await servicio.listar(req.cuenta.id));
});

// Listado completo (con telefonos y perfiles). Va antes que la ruta :id.
const listarCompleto = envolver(async (req, res) => {
  res.json(await servicio.listarCompleto(req.cuenta.id));
});

const obtener = envolver(async (req, res) => {
  res.json(await servicio.obtener(req.params.id, req.cuenta.id));
});

const crear = envolver(async (req, res) => {
  const persona = await servicio.crear(req.cuenta.id, aDatos(req.body));
  res.status(201).json(persona);
});

const actualizar = envolver(async (req, res) => {
  const persona = await servicio.actualizar(req.params.id, req.cuenta.id, aDatos(req.body));
  res.json(persona);
});

const eliminar = envolver(async (req, res) => {
  await servicio.eliminar(req.params.id, req.cuenta.id);
  res.status(204).send();
});

module.exports = { listar, listarCompleto, obtener, crear, actualizar, eliminar };
