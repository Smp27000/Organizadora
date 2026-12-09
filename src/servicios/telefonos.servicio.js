// Servicio de telefonos: reglas de negocio de los telefonos.
// Todo se acota por cuenta: solo se opera sobre telefonos de personas propias.
const repo = require('../repositorios/telefonos.repo');
const personasRepo = require('../repositorios/personas.repo');
const AppError = require('../errores/AppError');

// Comprueba que la persona exista, este activa y sea de la cuenta; si no, lanza 404.
async function exigirPersona(idUsuario, idCuenta) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario, idCuenta);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
}

// Listado general: solo telefonos activos de personas activas de la cuenta.
async function listar(idCuenta) {
  return repo.listar(idCuenta);
}

// Telefonos de una persona concreta de la cuenta.
async function listarPorUsuario(idUsuario, idCuenta) {
  await exigirPersona(idUsuario, idCuenta);
  return repo.listarPorUsuario(idUsuario);
}

// Busca un telefono activo de la cuenta. Si no existe, lanza 404.
async function obtener(id, idCuenta) {
  const telefono = await repo.buscarActivoPorId(id, idCuenta);
  if (!telefono) {
    throw new AppError(404, 'El telefono no existe o fue eliminado');
  }
  return telefono;
}

// Crea el telefono asociado a una persona propia que exista.
async function crear(idCuenta, datos) {
  await exigirPersona(datos.idUsuario, idCuenta);
  const id = await repo.crear(datos);
  return obtener(id, idCuenta);
}

// Actualiza comprobando primero que exista en la cuenta.
async function actualizar(id, idCuenta, datos) {
  await obtener(id, idCuenta);
  await repo.actualizar(id, datos);
  return obtener(id, idCuenta);
}

// Borrado logico del telefono.
async function eliminar(id, idCuenta) {
  await obtener(id, idCuenta);
  await repo.bajaLogica(id);
}

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
