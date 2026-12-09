// Repositorio de telefonos.
const pool = require('../db/pool');

const SELECT_BASE = `
  SELECT t.id_telefono, t.numero, t.tipo, t.id_usuario, u.nombre, u.apellido
  FROM telefono t
  JOIN usuario u ON u.id_usuario = t.id_usuario
`;

// Listado general: solo telefonos activos de personas activas de la cuenta.
async function listar(idCuenta) {
  const { rows } = await pool.query(
    `${SELECT_BASE}
     WHERE t.estado = 1 AND u.estado = 1 AND u.id_cuenta = $1
     ORDER BY u.apellido, u.nombre, t.id_telefono`,
    [idCuenta]
  );
  return rows;
}

async function listarPorUsuario(idUsuario) {
  const { rows } = await pool.query(
    `${SELECT_BASE}
     WHERE t.id_usuario = $1 AND t.estado = 1
     ORDER BY t.id_telefono`,
    [idUsuario]
  );
  return rows;
}

// Un telefono de otra cuenta devuelve null (el servicio responde 404).
async function buscarActivoPorId(id, idCuenta) {
  const { rows } = await pool.query(
    `${SELECT_BASE} WHERE t.id_telefono = $1 AND t.estado = 1 AND u.id_cuenta = $2`,
    [id, idCuenta]
  );
  return rows[0] || null;
}

async function crear({ idUsuario, numero, tipo }) {
  const { rows } = await pool.query(
    `INSERT INTO telefono (id_usuario, numero, tipo)
     VALUES ($1, $2, $3)
     RETURNING id_telefono`,
    [idUsuario, numero, tipo]
  );
  return rows[0].id_telefono;
}

async function actualizar(id, { numero, tipo }) {
  await pool.query(
    'UPDATE telefono SET numero = $2, tipo = $3 WHERE id_telefono = $1 AND estado = 1',
    [id, numero, tipo]
  );
}

// Baja logica del telefono: se cambia el estado a 0.
async function bajaLogica(id) {
  await pool.query('UPDATE telefono SET estado = 0 WHERE id_telefono = $1', [id]);
}

module.exports = {
  listar,
  listarPorUsuario,
  buscarActivoPorId,
  crear,
  actualizar,
  bajaLogica,
};
