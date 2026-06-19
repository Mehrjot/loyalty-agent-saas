import mysql from 'mysql2/promise';
import { config } from './index';

let pool: mysql.Pool | null = null;

/**
 * Ensures the database + customers table exist, then returns a connection pool.
 * Creating the schema here means the user does not have to run any SQL by hand.
 */
export async function connectMysql(): Promise<mysql.Pool> {
  // First connect without a database to create it if missing.
  const bootstrap = await mysql.createConnection({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
  });

  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.mysql.database}\``
  );
  await bootstrap.end();

  pool = mysql.createPool({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
    database: config.mysql.database,
    waitForConnections: true,
    connectionLimit: 10,
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL,
      city VARCHAR(80),
      total_spend DECIMAL(10,2) DEFAULT 0,
      orders_count INT DEFAULT 0,
      loyalty_tier VARCHAR(20) DEFAULT 'bronze',
      last_order_days_ago INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('[mysql] connected & schema ready:', config.mysql.database);
  return pool;
}

export function getPool(): mysql.Pool {
  if (!pool) throw new Error('MySQL pool not initialized. Call connectMysql() first.');
  return pool;
}
