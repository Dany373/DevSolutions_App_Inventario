import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inventoryAPI, movementsAPI } from '../services/api';
import { ExportService } from '../services/exportService';
import toast from 'react-hot-toast';

export const Reports = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const { data: inventoryData, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory-report'],
    queryFn: inventoryAPI.getReport
  });

  const { data: lowStockData, isLoading: lowStockLoading } = useQuery({
    queryKey: ['low-stock'],
    queryFn: inventoryAPI.getLowStock
  });

  const { data: movementsData, isLoading: movementsLoading } = useQuery({
    queryKey: ['movements-report', dateRange],
    queryFn: () => movementsAPI.getByDateRange(dateRange.startDate, dateRange.endDate)
  });

  const handleExportInventory = (format: 'excel' | 'pdf') => {
    try {
      if (!inventoryData?.data) {
        toast.error('No hay datos de inventario para exportar');
        return;
      }
      
      const exporter = ExportService.exportInventoryReport(inventoryData.data);
      exporter[format]();
      toast.success(`Reporte de inventario exportado en formato ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Error al exportar el reporte de inventario');
    }
  };

  const handleExportLowStock = (format: 'excel' | 'pdf') => {
    try {
      if (!lowStockData?.data) {
        toast.error('No hay datos de stock bajo para exportar');
        return;
      }
      
      const exporter = ExportService.exportLowStockReport(lowStockData.data);
      exporter[format]();
      toast.success(`Reporte de stock bajo exportado en formato ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Error al exportar el reporte de stock bajo');
    }
  };

  const handleExportMovements = (format: 'excel' | 'pdf') => {
    try {
      if (!movementsData?.data) {
        toast.error('No hay datos de movimientos para exportar');
        return;
      }
      
      const exporter = ExportService.exportMovementsReport(movementsData.data);
      exporter[format]();
      toast.success(`Reporte de movimientos exportado en formato ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Error al exportar el reporte de movimientos');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reportes del Sistema</h1>
      </div>

      <div className="reports-grid">
        {/* Reporte de Inventario */}
        <div className="report-card">
          <div className="report-header">
            <h3>Reporte de Inventario</h3>
            <p>Estado actual de todos los ítems en inventario</p>
          </div>
          <div className="report-stats">
            <div className="stat">
              <span className="stat-label">Total de Ítems:</span>
              <span className="stat-value">{inventoryData?.data?.length || 0}</span>
            </div>
          </div>
          <div className="report-actions">
            <button 
              className="btn btn-success"
              onClick={() => handleExportInventory('excel')}
              disabled={inventoryLoading}
            >
              <i className="fas fa-file-excel"></i>
              Exportar Excel
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => handleExportInventory('pdf')}
              disabled={inventoryLoading}
            >
              <i className="fas fa-file-pdf"></i>
              Exportar PDF
            </button>
          </div>
        </div>

        {/* Reporte de Stock Bajo */}
        <div className="report-card">
          <div className="report-header">
            <h3>Reporte de Stock Bajo</h3>
            <p>Ítems que están por debajo del stock mínimo</p>
          </div>
          <div className="report-stats">
            <div className="stat">
              <span className="stat-label">Ítems con Stock Bajo:</span>
              <span className="stat-value critical">{lowStockData?.data?.length || 0}</span>
            </div>
          </div>
          <div className="report-actions">
            <button 
              className="btn btn-success"
              onClick={() => handleExportLowStock('excel')}
              disabled={lowStockLoading}
            >
              <i className="fas fa-file-excel"></i>
              Exportar Excel
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => handleExportLowStock('pdf')}
              disabled={lowStockLoading}
            >
              <i className="fas fa-file-pdf"></i>
              Exportar PDF
            </button>
          </div>
        </div>

        {/* Reporte de Movimientos */}
        <div className="report-card">
          <div className="report-header">
            <h3>Reporte de Movimientos</h3>
            <p>Historial de movimientos de inventario</p>
          </div>
          <div className="date-filters">
            <div className="form-group">
              <label>Fecha Inicio:</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Fecha Fin:</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="report-stats">
            <div className="stat">
              <span className="stat-label">Total de Movimientos:</span>
              <span className="stat-value">{movementsData?.data?.length || 0}</span>
            </div>
          </div>
          <div className="report-actions">
            <button 
              className="btn btn-success"
              onClick={() => handleExportMovements('excel')}
              disabled={movementsLoading}
            >
              <i className="fas fa-file-excel"></i>
              Exportar Excel
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => handleExportMovements('pdf')}
              disabled={movementsLoading}
            >
              <i className="fas fa-file-pdf"></i>
              Exportar PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
  