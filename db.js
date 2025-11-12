
// db.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Validación de variables de entorno requeridas
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ ERROR: Faltan variables de entorno requeridas para la base de datos:');
  missingVars.forEach(varName => console.error(`   - ${varName}`));
  console.error('\nConfigura estas variables en Elastic Beanstalk > Configuration > Software > Environment properties');
  // No lanzar error para que la app inicie, pero el /health endpoint reportará el problema
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cafe_inventario',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONN_LIMIT || 10),
  port: Number(process.env.DB_PORT || 3306),
  connectTimeout: 10000
});

export default pool;
