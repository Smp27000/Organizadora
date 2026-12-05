// Conexion a PostgreSQL (Supabase) con un pool compartido.
// Regla: en todo el servicio se reutiliza este mismo pool.
const { Pool } = require('pg');
const { env } = require('../config/env');

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  // Supabase exige SSL. Se acepta el certificado del proveedor.
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  // Las tablas de este servicio viven en su propio esquema (srv_personal).
  // Con search_path las consultas usan el nombre simple, sin el prefijo.
  options: `-c search_path=${env.DB_SCHEMA},public`,
  max: 3,
});

module.exports = pool;
