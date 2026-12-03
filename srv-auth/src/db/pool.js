// Conexion a PostgreSQL (Supabase) con un pool compartido.
// Regla: en todo el servicio se reutiliza este mismo pool.
const { Pool } = require('pg');
const { env } = require('../config/env');

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  // Supabase exige SSL. Se acepta el certificado del proveedor.
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  max: 3,
});

module.exports = pool;
