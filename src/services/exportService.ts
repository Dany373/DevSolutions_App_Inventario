import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
// @ts-ignore
import { saveAs } from 'file-saver';

export class ExportService {
  static exportToExcel(data: any[], filename: string, sheetName: string = 'Datos') {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      saveAs(blob, `${filename}.xlsx`);
    } catch (error) {
      console.error('Error al exportar a Excel:', error);
      throw new Error('Error al generar el archivo Excel');
    }
  }

  static exportToPDF(data: any[], columns: any[], filename: string, title: string) {
    try {
      const doc = new jsPDF();
      
      // Título
      doc.setFontSize(16);
      doc.text(title, 14, 20);
      
      // Fecha de generación
      doc.setFontSize(10);
      doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 14, 30);
      
      // Tabla
      autoTable(doc, {
        head: [columns.map(col => col.header)],
        body: data.map(row => columns.map(col => row[col.dataKey] || '')),
        startY: 40,
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: {
          fillColor: [41, 128, 185],
          textColor: 255
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        }
      });
      
      doc.save(`${filename}.pdf`);
    } catch (error) {
      console.error('Error al exportar a PDF:', error);
      throw new Error('Error al generar el archivo PDF');
    }
  }

  static exportInventoryReport(data: any[]) {
    const processedData = data.map(item => ({
      'SKU': item.Item_SKU,
      'Nombre': item.Item_Nombre,
      'Categoría': item.Categoria_Nombre,
      'Bodega': item.Bodega_Nombre,
      'Cantidad Disponible': item.CantidadDisponible,
      'Unidad': item.UnidadMedida,
      'Precio': `$${item.Item_Precio?.toFixed(2) || '0.00'}`,
      'Stock Mínimo': item.Item_StockMinimo,
      'Estado': item.Item_Activo ? 'Activo' : 'Inactivo'
    }));

    return {
      excel: () => this.exportToExcel(processedData, 'reporte-inventario', 'Inventario'),
      pdf: () => this.exportToPDF(processedData, [
        { header: 'SKU', dataKey: 'SKU' },
        { header: 'Nombre', dataKey: 'Nombre' },
        { header: 'Categoría', dataKey: 'Categoría' },
        { header: 'Bodega', dataKey: 'Bodega' },
        { header: 'Cantidad', dataKey: 'Cantidad Disponible' },
        { header: 'Unidad', dataKey: 'Unidad' },
        { header: 'Precio', dataKey: 'Precio' },
        { header: 'Stock Mín.', dataKey: 'Stock Mínimo' },
        { header: 'Estado', dataKey: 'Estado' }
      ], 'reporte-inventario', 'Reporte de Inventario')
    };
  }

  static exportMovementsReport(data: any[]) {
    const processedData = data.map(movement => ({
      'Fecha': new Date(movement.Movimiento_Fecha).toLocaleDateString(),
      'Tipo': movement.Movimiento_Tipo,
      'Ítem': movement.Item_Nombre,
      'SKU': movement.Item_SKU,
      'Cantidad': movement.Movimiento_Cantidad,
      'Unidad': movement.UnidadMedida,
      'Observaciones': movement.Movimiento_Observaciones || 'N/A'
    }));

    return {
      excel: () => this.exportToExcel(processedData, 'reporte-movimientos', 'Movimientos'),
      pdf: () => this.exportToPDF(processedData, [
        { header: 'Fecha', dataKey: 'Fecha' },
        { header: 'Tipo', dataKey: 'Tipo' },
        { header: 'Ítem', dataKey: 'Ítem' },
        { header: 'SKU', dataKey: 'SKU' },
        { header: 'Cantidad', dataKey: 'Cantidad' },
        { header: 'Unidad', dataKey: 'Unidad' },
        { header: 'Observaciones', dataKey: 'Observaciones' }
      ], 'reporte-movimientos', 'Reporte de Movimientos')
    };
  }

  static exportLowStockReport(data: any[]) {
    const processedData = data.map(item => ({
      'SKU': item.Item_SKU,
      'Nombre': item.Item_Nombre,
      'Categoría': item.Categoria_Nombre,
      'Bodega': item.Bodega_Nombre,
      'Cantidad Actual': item.CantidadDisponible,
      'Stock Mínimo': item.Item_StockMinimo,
      'Diferencia': item.CantidadDisponible - item.Item_StockMinimo,
      'Unidad': item.UnidadMedida
    }));

    return {
      excel: () => this.exportToExcel(processedData, 'reporte-stock-bajo', 'Stock Bajo'),
      pdf: () => this.exportToPDF(processedData, [
        { header: 'SKU', dataKey: 'SKU' },
        { header: 'Nombre', dataKey: 'Nombre' },
        { header: 'Categoría', dataKey: 'Categoría' },
        { header: 'Bodega', dataKey: 'Bodega' },
        { header: 'Cantidad Actual', dataKey: 'Cantidad Actual' },
        { header: 'Stock Mínimo', dataKey: 'Stock Mínimo' },
        { header: 'Diferencia', dataKey: 'Diferencia' },
        { header: 'Unidad', dataKey: 'Unidad' }
      ], 'reporte-stock-bajo', 'Reporte de Stock Bajo')
    };
  }
}