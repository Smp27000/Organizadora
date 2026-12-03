// Servicio de telefonos: reglas de negocio de los telefonos.
const repo = require('../repositorios/telefonos.repo');
const personasRepo = require('../repositorios/personas.repo');
const AppError = require('../errores/AppError');

// Comprueba que la persona exista y este activa; si no, lanza 404.
async function exigirPersona(idUsuario) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
}

// Listado general: solo telefonos activos de personas activas.
async function listar() {
  return repo.listar();
}

// Telefonos de una persona concreta.
async function listarPorUsuario(idUsuario) {
  await exigirPersona(idUsuario);
  return repo.listarPorUsuario(idUsuario);
}

// Busca un telefono activo. Si no existe, lanza 404.
async function obtener(id) {
  const telefono = await repo.buscarActivoPorId(id);
  if (!telefono) {
    throw new AppError(404, 'El telefono no existe o fue eliminado');
  }
  return telefono;
}

// Crea el telefono asociado a una persona que exista.
async function crear(datos) {
  await exigirPersona(datos.idUsuario);
  const id = await repo.crear(datos);
  return obtener(id);
}

// Actualiza comprobando primero que exista.
async function actualizar(id, datos) {
  await obtener(id);
  await repo.actualizar(id, datos);
  return obtener(id);
}

// Borrado logico del telefono.
async function eliminar(id) {
  await obtener(id);
  await repo.bajaLogica(id);
}

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
