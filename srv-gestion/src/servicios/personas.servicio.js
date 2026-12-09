// Servicio de personas: aqui viven las reglas de negocio.
// El controlador no sabe de SQL; el repositorio no sabe de reglas.
// Todo se acota por cuenta: una persona solo la ve y la edita su dueño.
const repo = require('../repositorios/personas.repo');
const AppError = require('../errores/AppError');

// Devuelve solo las personas activas de la cuenta.
async function listar(idCuenta) {
  return repo.listarActivos(idCuenta);
}

// Todas las personas activas de la cuenta con sus telefonos y perfiles (la usa srv-reportes).
async function listarCompleto(idCuenta) {
  return repo.listarCompleto(idCuenta);
}

// Busca una persona activa de la cuenta. Si no existe, es de otra cuenta o esta
// inactiva, lanza 404 (nunca revelamos datos de otras cuentas).
async function obtener(id, idCuenta) {
  const persona = await repo.buscarActivoPorId(id, idCuenta);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  return persona;
}

// Crea la persona en la cuenta y devuelve como queda guardada.
// El idCuenta lo pone el backend desde el token, nunca el cliente.
async function crear(idCuenta, datos) {
  const id = await repo.crear({ ...datos, idCuenta });
  return obtener(id, idCuenta);
}

// Actualiza comprobando primero que exista en la cuenta (si no, 404).
async function actualizar(id, idCuenta, datos) {
  await obtener(id, idCuenta);
  await repo.actualizar(id, datos);
  return obtener(id, idCuenta);
}

// Borrado logico: la persona deja de aparecer pero no se borra de la base.
async function eliminar(id, idCuenta) {
  await obtener(id, idCuenta);
  await repo.bajaLogica(id);
}

module.exports = { listar, listarCompleto, obtener, crear, actualizar, eliminar };
