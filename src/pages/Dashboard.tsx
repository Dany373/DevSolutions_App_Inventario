import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { inventoryAPI } from '../services/api';
import StatsCard from '../components/Dashboard/StatsCard';
import LowStockAlert from '../components/Dashboard/LowStockAlert';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Dashboard: React.FC = () => {
  const { data: inventoryReport } = useQuery({
    queryKey: ['inventory-report'],
    queryFn: inventoryAPI.getReport
  });

  const { data: lowStockItems } = useQuery({
    queryKey: ['low-stock'],
    queryFn: inventoryAPI.getLowStock
  });

  const totalItems = inventoryReport?.data?.length || 0;
  const totalValue = inventoryReport?.data?.reduce((sum: number, item: any) => 
    sum + item.ValorInventarioVenta, 0) || 0;
  const lowStockCount = lowStockItems?.data?.length || 0;
  const totalCost = inventoryReport?.data?.reduce((sum: number, item: any) => 
    sum + item.ValorInventarioCosto, 0) || 0;

  // Datos para gráficos
  const categoryData = inventoryReport?.data?.reduce((acc: any, item: any) => {
    const category = item.Categoria;
    if (!acc[category]) {
      acc[category] = { name: category, value: 0, count: 0 };
    }
    acc[category].value += item.ValorInventarioVenta;
    acc[category].count += 1;
    return acc;
  }, {});

  const pieData = categoryData ? Object.values(categoryData) : [];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard - DevSolutions Inventory</h1>
        <p>Resumen general del sistema de inventario</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatsCard
          title="Total de Ítems"
          value={totalItems.toString()}
          icon="📦"
          color="blue"
        />
        <StatsCard
          title="Valor Total Inventario"
          value={`Q${totalValue.toLocaleString('es-GT', { minimumFractionDigits: 2 })}`}
          icon="💰"
          color="green"
        />
        <StatsCard
          title="Ítems con Stock Bajo"
          value={lowStockCount.toString()}
          icon="⚠️"
          color="red"
        />
        <StatsCard
          title="Costo Total"
          value={`Q${totalCost.toLocaleString('es-GT', { minimumFractionDigits: 2 })}`}
          icon="📊"
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-container">
          <h3>Distribución por Categoría</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => [`Q${value.toLocaleString()}`, 'Valor']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Valor por Categoría</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pieData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: any) => [`Q${value.toLocaleString()}`, 'Valor']} />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <LowStockAlert items={lowStockItems?.data || []} />
      )}
    </div>
  );
};

export default Dashboard;