// Repositorio de redes sociales.
const pool = require('../db/pool');

async function listar() {
  const { rows } = await pool.query(
    'SELECT id_red_social, nombre FROM red_social ORDER BY nombre'
  );
  return rows;
}

async function buscarPorId(id) {
  const { rows } = await pool.query(
    'SELECT id_red_social, nombre FROM red_social WHERE id_red_social = $1',
    [id]
  );
  return rows[0] || null;
}

async function buscarPorNombre(nombre) {
  const { rows } = await pool.query(
    'SELECT id_red_social, nombre FROM red_social WHERE lower(nombre) = lower($1)',
    [nombre]
  );
  return rows[0] || null;
}

async function crear({ nombre }) {
  const { rows } = await pool.query(
    'INSERT INTO red_social (nombre) VALUES ($1) RETURNING id_red_social, nombre',
    [nombre]
  );
  return rows[0];
}

async function actualizar(id, { nombre }) {
  const { rows } = await pool.query(
    'UPDATE red_social SET nombre = $2 WHERE id_red_social = $1 RETURNING id_red_social, nombre',
    [id, nombre]
  );
  return rows[0];
}

async function eliminar(id) {
  await pool.query('DELETE FROM red_social WHERE id_red_social = $1', [id]);
}

// Cuenta los perfiles asociados (para impedir el borrado con 409).
async function contarPerfiles(idRedSocial) {
  const { rows } = await pool.query(
    'SELECT count(*)::int AS total FROM perfil_social WHERE id_red_social = $1',
    [idRedSocial]
  );
  return rows[0].total;
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorNombre,
  crear,
  actualizar,
  eliminar,
  contarPerfiles,
};
