// A shared pool of MySQL connections, plus two small helpers.
const mysql = require('mysql2/promise');
const config = require('./env');

const pool = mysql.createPool({
  ...config.db,
  connectionLimit: 10,
  maxIdle: 2,           // online databases drop idle connections,
  idleTimeout: 60000,   // so close spare ones before that happens
  decimalNumbers: true, // return DECIMAL columns as numbers
  timezone: 'Z',        // store and read all times as UTC
});
pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));

// Always pass values in `params` (never glue them into the SQL string).
async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Runs several statements as one unit: all succeed, or none do.
async function transaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const run = async (sql, params = []) => (await conn.query(sql, params))[0];
    const result = await work(run);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

module.exports = { pool, query, transaction };
