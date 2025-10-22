import express from 'express';
import cors from 'cors';
import sql from 'mssql';
import dotenv from 'dotenv';

// Routes imports
import inventoryRoutes from './routes/inventory';
import itemsRoutes from './routes/items';
import categoriesRoutes from './routes/categories';
import warehousesRoutes from './routes/warehouses';
import unitsRoutes from './routes/units';
import movementsRoutes from './routes/movements';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares CORREGIDOS
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database configuration
export const dbConfig = {
  user: process.env.DB_USER || 'adminDev',
  password: process.env.DB_PASSWORD || 'DanySQL#Server1',
  server: process.env.DB_SERVER || 'sql-devsolutions.database.windows.net',
  database: process.env.DB_NAME || 'Db_InventarioDevSolutions',
  options: {
    encrypt: true,
    trustServerCertificate: false,
    enableArithAbort: true,
    requestTimeout: 30000,
    connectionTimeout: 30000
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

// Database connection
const connectToDatabase = async () => {
  try {
    await sql.connect(dbConfig);
    console.log('✅ Connected to Azure SQL Database');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    console.log('🔄 The application will continue but database operations will fail');
  }
};

connectToDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});