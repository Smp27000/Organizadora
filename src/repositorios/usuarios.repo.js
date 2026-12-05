// Repositorio de usuarios. Aqui (y solo aqui) vive el SQL de la tabla `usuarios`.
const pool = require('../db/pool');

const CAMPOS_PUBLICOS = 'id, correo, nombre, verificado, creado_en';

async function crear({ id, correo, nombre, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (id, correo, nombre, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING ${CAMPOS_PUBLICOS}`,
    [id, correo, nombre, passwordHash]
  );
  return rows[0];
}

async function buscarPorCorreo(correo) {
  // Trae tambien password_hash porque el login lo necesita.
  const { rows } = await pool.query(
    'SELECT * FROM usuarios WHERE correo = $1',
    [correo]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await pool.query(
    `SELECT ${CAMPOS_PUBLICOS} FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function marcarVerificado(id) {
  await pool.query('UPDATE usuarios SET verificado = TRUE WHERE id = $1', [id]);
}

// Cuando una cuenta sin verificar entra por Google o Facebook: se anula su contrasena
// y se marca verificada, para que nadie se apropie de un correo ajeno.
async function marcarVerificadoSinPassword(id) {
  await pool.query(
    'UPDATE usuarios SET verificado = TRUE, password_hash = NULL WHERE id = $1',
    [id]
  );
}

module.exports = {
  crear,
  buscarPorCorreo,
  buscarPorId,
  marcarVerificado,
  marcarVerificadoSinPassword,
};
