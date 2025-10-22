import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const exportToExcel = (data: any[], filename: string, sheetName: string = 'Datos') => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const exportToPDF = (data: any[], columns: any[], title: string, filename: string) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(16);
  doc.text(title, 14, 22);
  
  // Add date
  doc.setFontSize(10);
  doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 14, 30);
  
  // Add table
  doc.autoTable({
    head: [columns.map(col => col.header)],
    body: data.map(row => columns.map(col => row[col.dataKey] || '')),
    startY: 35,
    styles: {
      fontSize: 8,
      cellPadding: 2
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255
    }
  });
  
  doc.save(`${filename}.pdf`);
};

// Specific export functions for different reports
export const exportInventoryReport = (data: any[], format: 'excel' | 'pdf') => {
  const processedData = data.map(item => ({
    SKU: item.Item_SKU,
    Nombre: item.Item_Nombre,
    Categoria: item.Categoria_Nombre,
    Bodega: item.Bodega_Nombre,
    'Stock Actual': item.CantidadDisponible,
    'Stock Mínimo': item.Item_StockMinimo,
    'Unidad de Medida': item.UnidadMedida,
    Precio: `$${item.Item_Precio?.toFixed(2) || '0.00'}`,
    Estado: item.Item_Activo ? 'Activo' : 'Inactivo'
  }));

  if (format === 'excel') {
    exportToExcel(processedData, 'reporte-inventario', 'Inventario');
  } else {
    const columns = [
      { header: 'SKU', dataKey: 'SKU' },
      { header: 'Nombre', dataKey: 'Nombre' },
      { header: 'Categoría', dataKey: 'Categoria' },
      { header: 'Bodega', dataKey: 'Bodega' },
      { header: 'Stock Actual', dataKey: 'Stock Actual' },
      { header: 'Stock Mínimo', dataKey: 'Stock Mínimo' },
      { header: 'Unidad', dataKey: 'Unidad de Medida' },
      { header: 'Precio', dataKey: 'Precio' },
      { header: 'Estado', dataKey: 'Estado' }
    ];
    exportToPDF(processedData, columns, 'Reporte de Inventario', 'reporte-inventario');
  }
};

export const exportMovementsReport = (data: any[], format: 'excel' | 'pdf') => {
  const processedData = data.map(movement => ({
    Fecha: new Date(movement.Movimiento_Fecha).toLocaleDateString(),
    Tipo: movement.Movimiento_Tipo,
    Item: movement.Item_Nombre,
    SKU: movement.Item_SKU,
    Cantidad: movement.Movimiento_Cantidad,
    'Unidad de Medida': movement.UnidadMedida,
    Observaciones: movement.Movimiento_Observaciones || 'N/A'
  }));

  if (format === 'excel') {
    exportToExcel(processedData, 'reporte-movimientos', 'Movimientos');
  } else {
    const columns = [
      { header: 'Fecha', dataKey: 'Fecha' },
      { header: 'Tipo', dataKey: 'Tipo' },
      { header: 'Item', dataKey: 'Item' },
      { header: 'SKU', dataKey: 'SKU' },
      { header: 'Cantidad', dataKey: 'Cantidad' },
      { header: 'Unidad', dataKey: 'Unidad de Medida' },
      { header: 'Observaciones', dataKey: 'Observaciones' }
    ];
    exportToPDF(processedData, columns, 'Reporte de Movimientos', 'reporte-movimientos');
  }
};

export const exportLowStockReport = (data: any[], format: 'excel' | 'pdf') => {
  const processedData = data.map(item => ({
    SKU: item.Item_SKU,
    Nombre: item.Item_Nombre,
    Categoria: item.Categoria_Nombre,
    'Stock Actual': item.CantidadDisponible,
    'Stock Mínimo': item.Item_StockMinimo,
    'Diferencia': item.CantidadDisponible - item.Item_StockMinimo,
    'Unidad de Medida': item.UnidadMedida
  }));

  if (format === 'excel') {
    exportToExcel(processedData, 'reporte-stock-bajo', 'Stock Bajo');
  } else {
    const columns = [
      { header: 'SKU', dataKey: 'SKU' },
      { header: 'Nombre', dataKey: 'Nombre' },
      { header: 'Categoría', dataKey: 'Categoria' },
      { header: 'Stock Actual', dataKey: 'Stock Actual' },
      { header: 'Stock Mínimo', dataKey: 'Stock Mínimo' },
      { header: 'Diferencia', dataKey: 'Diferencia' },
      { header: 'Unidad', dataKey: 'Unidad de Medida' }
    ];
    exportToPDF(processedData, columns, 'Reporte de Stock Bajo', 'reporte-stock-bajo');
  }
};