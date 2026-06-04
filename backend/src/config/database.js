// ============================================================
// Configuración de conexión a SQL Server con mssql
// Implementa connection pooling para performance
// ============================================================

const sql = require('mssql');
require('dotenv').config();

const config = {
  server:   process.env.DB_SERVER   || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME     || 'StockDinamico',
  user:     process.env.DB_USER     || 'sa',
  password: process.env.DB_PASSWORD || '',
  options: {
    encrypt:              process.env.DB_ENCRYPT    === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
    enableArithAbort:     true,
    connectTimeout:       30000,
    requestTimeout:       30000,
  },
  pool: {
    max:               10,
    min:               2,
    idleTimeoutMillis: 30000,
  },
};

// Pool singleton — se crea una vez y se reutiliza
let pool = null;

async function getPool() {
  if (pool) return pool;

  try {
    pool = await new sql.ConnectionPool(config).connect();
    console.log('✅ Conexión a SQL Server establecida');

    // Manejar errores de conexión en el pool
    pool.on('error', (err) => {
      console.error('❌ Error en el pool de conexiones:', err);
      pool = null; // forzar reconexión en la próxima petición
    });

    return pool;
  } catch (err) {
    console.error('❌ No se pudo conectar a SQL Server:', err.message);
    throw err;
  }
}

async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
    console.log('🔌 Pool de conexiones cerrado');
  }
}

module.exports = { sql, getPool, closePool };
