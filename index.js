
// index.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';
import productosRoutes from './routes/productos.js';
import ventasRoutes from './routes/ventas.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check (incluye verificación de BD)
app.get('/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 as ok');
    res.json({ status: 'ok', database: rows[0].ok === 1 });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Rutas
app.use('/api/productos', productosRoutes);
app.use('/api/ventas', ventasRoutes);

// Ruta raíz API
app.get('/api', (req, res) => {
  res.json({
    message: 'API de Inventario de Café',
    version: '1.0.0',
    endpoints: {
      productos: '/api/productos',
      ventas: '/api/ventas',
      dashboard: '/api/ventas/dashboard',
      health: '/health'
    }
  });
});

// Manejo de errores (middleware de 4 args)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo salió mal', message: err.message });
});

// Iniciar servidor
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en http://0.0.0.0:${PORT}`);
  console.log(`📊 Dashboard: http://0.0.0.0:${PORT}`);
  console.log(`🔍 Health check: http://0.0.0.0:${PORT}/health`);
  console.log(`📡 API: http://0.0.0.0:${PORT}/api`);
});

// Intentos de conexión a la BD sin bloquear el arranque
async function ensureDbConnection(retries = 5, delayMs = 5000) {
  for (let i = 0; i < retries; i++) {
    try {
      const [rows] = await pool.query('SELECT 1 as ok');
      console.log('✅ Conexión a BD establecida.');
      return;
    } catch (err) {
      console.warn(`⚠️ BD no disponible (intento ${i + 1}/${retries}): ${err.message}`);
      if (i < retries - 1) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
  }
  console.error('❌ No se pudo conectar a la BD tras varios intentos.');
  console.error('   Verifica las variables de entorno: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME');
  console.error('   La app seguirá en ejecución. Usa /health para comprobar el estado.');
}

ensureDbConnection();

// Cerrar server y pool correctamente en SIGTERM/SIGINT
async function gracefulShutdown(signal) {
  console.log(`\n⚠️ Recibido ${signal} — cerrando servidor...`);
  server.close(async () => {
    try {
      await pool.end();
      console.log('✅ Pool de BD cerrado.');
    } catch (e) {
      console.warn('⚠️ Error cerrando pool de BD:', e.message);
    }
    process.exit(0);
  });

  // Forzar cierre si tarda >10s
  setTimeout(() => {
    console.error('❌ Cierre forzado tras timeout.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
