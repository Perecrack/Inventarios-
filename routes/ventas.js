
import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Listar todas las ventas
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, p.nombre as producto_nombre 
      FROM ventas v 
      JOIN productos p ON v.producto_id = p.id 
      ORDER BY v.fecha DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Registrar nueva venta
router.post('/', async (req, res) => {
  const { producto_id, cantidad_kg } = req.body;
  
  if (!producto_id || !cantidad_kg || cantidad_kg <= 0) {
    return res.status(400).json({ error: 'Datos inválidos' });
  }

  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Obtener producto
    const [productos] = await connection.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [producto_id]);
    
    if (productos.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    const producto = productos[0];
    
    // Verificar stock
    if (producto.stock_kg < cantidad_kg) {
      await connection.rollback();
      return res.status(400).json({ error: 'Stock insuficiente', stock_disponible: producto.stock_kg });
    }
    
    // Calcular totales
    const total_venta = cantidad_kg * producto.precio_venta;
    const costo_total = cantidad_kg * producto.precio_compra;
    const ganancia = total_venta - costo_total;
    
    // Registrar venta
    const [ventaResult] = await connection.query(
      `INSERT INTO ventas (producto_id, cantidad_kg, precio_venta_unitario, precio_compra_unitario, total_venta, ganancia) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [producto_id, cantidad_kg, producto.precio_venta, producto.precio_compra, total_venta, ganancia]
    );
    
    // Actualizar stock
    await connection.query(
      'UPDATE productos SET stock_kg = stock_kg - ? WHERE id = ?',
      [cantidad_kg, producto_id]
    );
    
    await connection.commit();
    
    res.status(201).json({
      id: ventaResult.insertId,
      producto_id,
      producto_nombre: producto.nombre,
      cantidad_kg,
      total_venta,
      ganancia,
      stock_restante: producto.stock_kg - cantidad_kg
    });
    
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

// Dashboard: resumen de ganancias y stocks
router.get('/dashboard', async (req, res) => {
  try {
    const [ganancias] = await pool.query('SELECT SUM(ganancia) as ganancia_total, SUM(total_venta) as ventas_totales, COUNT(*) as total_ventas FROM ventas');
    const [masVendidos] = await pool.query(`
      SELECT p.nombre, SUM(v.cantidad_kg) as total_vendido, SUM(v.ganancia) as ganancia_total
      FROM ventas v
      JOIN productos p ON v.producto_id = p.id
      GROUP BY v.producto_id
      ORDER BY total_vendido DESC
      LIMIT 5
    `);
    const [stockBajo] = await pool.query('SELECT nombre, stock_kg FROM productos WHERE stock_kg < 10 ORDER BY stock_kg ASC');
    
    res.json({
      resumen: ganancias[0],
      productos_mas_vendidos: masVendidos,
      stock_bajo: stockBajo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
