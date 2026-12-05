// Servicio de redes sociales: reglas de negocio del catalogo de redes.
const repo = require('../repositorios/redesSociales.repo');
const AppError = require('../errores/AppError');

// Devuelve todas las redes sociales registradas.
async function listar() {
  return repo.listar();
}

// Busca una red social. Si no existe, lanza 404.
async function obtener(id) {
  const red = await repo.buscarPorId(id);
  if (!red) {
    throw new AppError(404, 'La red social no existe');
  }
  return red;
}

// Crea una red social evitando nombres repetidos.
async function crear(datos) {
  const repetida = await repo.buscarPorNombre(datos.nombre);
  if (repetida) {
    throw new AppError(409, 'Ya existe una red social con ese nombre');
  }
  return repo.crear(datos);
}

// Actualiza evitando que el nuevo nombre choque con otra red distinta.
async function actualizar(id, datos) {
  await obtener(id);
  const repetida = await repo.buscarPorNombre(datos.nombre);
  if (repetida && repetida.id_red_social !== id) {
    throw new AppError(409, 'Ya existe una red social con ese nombre');
  }
  return repo.actualizar(id, datos);
}

// No se puede borrar una red que tenga perfiles asociados (409).
async function eliminar(id) {
  await obtener(id);
  const total = await repo.contarPerfiles(id);
  if (total > 0) {
    throw new AppError(409, 'No se puede eliminar: la red social tiene perfiles asociados');
  }
  await repo.eliminar(id);
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
