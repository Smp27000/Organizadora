// Servicio de personas: aqui viven las reglas de negocio.
// El controlador no sabe de SQL; el repositorio no sabe de reglas.
const repo = require('../repositorios/personas.repo');
const AppError = require('../errores/AppError');

// Devuelve solo las personas activas.
async function listar() {
  return repo.listarActivos();
}

// Todas las personas activas con sus telefonos y perfiles (la usa srv-reportes).
async function listarCompleto() {
  return repo.listarCompleto();
}

// Busca una persona activa. Si no existe (o esta inactiva) lanza 404.
async function obtener(id) {
  const persona = await repo.buscarActivoPorId(id);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  return persona;
}

// Crea la persona y devuelve como queda guardada.
async function crear(datos) {
  const id = await repo.crear(datos);
  return obtener(id);
}

// Actualiza comprobando primero que exista (si no, 404).
async function actualizar(id, datos) {
  await obtener(id);
  await repo.actualizar(id, datos);
  return obtener(id);
}

// Borrado logico: la persona deja de aparecer pero no se borra de la base.
async function eliminar(id) {
  await obtener(id);
  await repo.bajaLogica(id);
}

module.exports = { listar, listarCompleto, obtener, crear, actualizar, eliminar };
