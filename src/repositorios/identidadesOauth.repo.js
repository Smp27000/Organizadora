// Repositorio de identidades OAuth (Google / Facebook).
const pool = require('../db/pool');

async function buscarPorProveedor(proveedor, proveedorId) {
  const { rows } = await pool.query(
    'SELECT * FROM identidades_oauth WHERE proveedor = $1 AND proveedor_id = $2',
    [proveedor, proveedorId]
  );
  return rows[0] || null;
}

async function buscarPorUsuarioYProveedor(usuarioId, proveedor) {
  const { rows } = await pool.query(
    'SELECT * FROM identidades_oauth WHERE usuario_id = $1 AND proveedor = $2',
    [usuarioId, proveedor]
  );
  return rows[0] || null;
}

async function crear({ usuarioId, proveedor, proveedorId }) {
  const { rows } = await pool.query(
    `INSERT INTO identidades_oauth (usuario_id, proveedor, proveedor_id)
     VALUES ($1, $2, $3)
     RETURNING id, usuario_id, proveedor, proveedor_id`,
    [usuarioId, proveedor, proveedorId]
  );
  return rows[0];
}

module.exports = { buscarPorProveedor, buscarPorUsuarioYProveedor, crear };
