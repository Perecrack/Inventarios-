
# ☕ Sistema de Inventario de Café

Sistema web para gestión de inventario y ventas de café desarrollado con Node.js, Express y MySQL.

## 🚀 Características

- ✅ Gestión completa de productos (CRUD)
- ✅ Registro de ventas con cálculo automático de ganancias
- ✅ Control de stock en tiempo real
- ✅ Dashboard con métricas de negocio
- ✅ Interfaz web moderna y responsive
- ✅ API RESTful documentada

## 📋 Requisitos

- **Node.js**: 18.x o superior
- **MySQL**: 5.7 o superior (o AWS RDS MySQL)
- **npm**: 9.x o superior

## 🏗️ Estructura del Proyecto

```
cafe-inventario/
├── index.js              # Servidor Express principal
├── db.js                 # Configuración de conexión MySQL
├── package.json          # Dependencias y scripts
├── Procfile              # Configuración para Elastic Beanstalk
├── routes/               # Rutas de la API
│   ├── productos.js      # Endpoints de productos
│   └── ventas.js         # Endpoints de ventas
├── public/               # Frontend estático
│   ├── index.html        # Interfaz principal
│   ├── app.js            # Lógica del cliente
│   └── styles.css        # Estilos
├── sql/                  # Scripts de base de datos
│   └── schema.sql        # Esquema y datos de ejemplo
└── .ebextensions/        # Configuración de AWS EB
    └── nodecommand.config
```

## 🔧 Variables de Entorno

**Requeridas para Elastic Beanstalk:**

```
DB_HOST=<tu-rds-endpoint>
DB_USER=<usuario-bd>
DB_PASSWORD=<contraseña-bd>
DB_NAME=cafe_inventario
DB_PORT=3306 (opcional, default: 3306)
DB_CONN_LIMIT=10 (opcional, default: 10)
PORT=8080 (automático en EB)
```

## 📦 Instalación Local

1. Clona el repositorio
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Crea archivo `.env`:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_password
   DB_NAME=cafe_inventario
   PORT=3000
   ```
4. Importa el schema SQL:
   ```bash
   mysql -u root -p < sql/schema.sql
   ```
5. Inicia el servidor:
   ```bash
   npm start
   ```

## 🌐 Endpoints de la API

### Productos
- `GET /api/productos` - Listar todos los productos
- `GET /api/productos/:id` - Obtener producto por ID
- `POST /api/productos` - Crear nuevo producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### Ventas
- `GET /api/ventas` - Listar todas las ventas
- `POST /api/ventas` - Registrar nueva venta
- `GET /api/ventas/dashboard` - Métricas y estadísticas

### Utilidad
- `GET /health` - Estado del servidor y conexión a BD
- `GET /api` - Información de la API

## 🚀 Despliegue en AWS Elastic Beanstalk

Ver [DEPLOYMENT_INSTRUCTIONS.md](../DEPLOYMENT_INSTRUCTIONS.md) para instrucciones detalladas.

## 🛠️ Tecnologías

- **Backend**: Node.js, Express.js
- **Base de Datos**: MySQL 2 (Promise)
- **Frontend**: JavaScript vanilla, HTML5, CSS3
- **Otros**: dotenv, CORS

## 📄 Licencia

MIT

## 👤 Autor

Sistema desarrollado para gestión de inventarios de café.
