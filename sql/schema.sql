CREATE DATABASE IF NOT EXISTS cafe_inventario;
USE cafe_inventario;

-- Tabla de productos (tipos de café)
CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  precio_compra DECIMAL(10, 2) NOT NULL,
  precio_venta DECIMAL(10, 2) NOT NULL,
  stock_kg DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de ventas
CREATE TABLE IF NOT EXISTS ventas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL,
  cantidad_kg DECIMAL(10, 2) NOT NULL,
  precio_venta_unitario DECIMAL(10, 2) NOT NULL,
  precio_compra_unitario DECIMAL(10, 2) NOT NULL,
  total_venta DECIMAL(10, 2) NOT NULL,
  ganancia DECIMAL(10, 2) NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);

-- Índices
CREATE INDEX idx_producto_id ON ventas(producto_id);
CREATE INDEX idx_fecha ON ventas(fecha);

-- Datos de ejemplo
INSERT INTO productos (nombre, descripcion, precio_compra, precio_venta, stock_kg) VALUES
('Café Colombiano', 'Café suave de origen colombiano', 15.00, 25.00, 50.00),
('Café Brasileño', 'Café fuerte de Brasil', 12.00, 22.00, 30.00),
('Café Etíope', 'Café aromático de Etiopía', 18.00, 30.00, 20.00);