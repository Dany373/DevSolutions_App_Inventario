import express from 'express';
import cors from 'cors';
import sql from 'mssql';
import dotenv from 'dotenv';
import inventoryRoutes from './routes/inventory';
import itemsRoutes from './routes/items';
import categoriesRoutes from './routes/categories';
import warehousesRoutes from './routes/warehouses';
import unitsRoutes from './routes/units';
import movementsRoutes from './routes/movements';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database configuration
export const dbConfig = {
  user: process.env.DB_USER || 'adminDev',
  password: process.env.DB_PASSWORD || 'DanySQL#Server1',
  server: process.env.DB_SERVER || 'sql-devsolutions.database.windows.net',
  database: process.env.DB_NAME || 'Db_InventarioDevSolutions',
  options: {
    encrypt: true, // Obligatorio para Azure SQL Database
    trustServerCertificate: false, // Para Azure SQL Database
    enableArithAbort: true, // Recomendado para Azure SQL Database
    requestTimeout: 30000, // 30 segundos
    connectionTimeout: 30000 // 30 segundos
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// Routes
app.use('/api/inventory', inventoryRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/warehouses', warehousesRoutes);
app.use('/api/units', unitsRoutes);
app.use('/api/movements', movementsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'DevSolutions Inventory API is running' });
});

// Agregar manejo de conexión a la base de datos
const connectToDatabase = async () => {
  try {
    await sql.connect(dbConfig);
    console.log('✅ Connected to Azure SQL Database');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    console.log('🔄 The application will continue but database operations will fail');
  }
};

// Conectar a la base de datos al iniciar el servidor
connectToDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});