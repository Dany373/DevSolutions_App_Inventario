import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener reporte completo de inventario
router.get('/report', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .execute('INV.Sp_ObtenerReporteInventario');
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting inventory report:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el reporte de inventario',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener inventario por ítem
router.get('/item/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, itemId)
      .query(`
        SELECT inv.*, i.Item_Nombre, i.Item_SKU
        FROM INV.Tb_Inventario inv
        INNER JOIN INV.Tb_Items i ON inv.ItemId_Inventario = i.Item_Id
        WHERE inv.ItemId_Inventario = @ItemId AND inv.Inventario_Activo = 1
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting item inventory:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el inventario del ítem',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Actualizar inventario
router.put('/update', async (req, res) => {
  try {
    const { ItemId, Cantidad, PrecioVenta, Lote, Observaciones } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, ItemId)
      .input('Cantidad', sql.Int, Cantidad)
      .input('PrecioVenta', sql.Decimal(18, 2), PrecioVenta)
      .input('Lote', sql.NVarChar(50), Lote)
      .input('Observaciones', sql.NVarChar(500), Observaciones)
      .execute('INV.Sp_ActualizarInventario');
    
    res.json({
      success: true,
      message: 'Inventario actualizado exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error updating inventory:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el inventario',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener ítems con stock bajo
router.get('/low-stock', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT 
          i.Item_SKU,
          i.Item_Nombre,
          inv.Inventario_Cantidad,
          i.Item_StockMinimo,
          c.Categoria_Nombre,
          b.Bodega_Nombre
        FROM INV.Tb_Items i
        INNER JOIN INV.Tb_Inventario inv ON i.Item_Id = inv.ItemId_Inventario
        INNER JOIN INV.Tb_Categorias c ON i.CategoriaId_Item = c.Categoria_Id
        INNER JOIN INV.Tb_Bodegas b ON i.BodegaId_Item = b.Bodega_Id
        WHERE i.Item_StockMinimo IS NOT NULL 
          AND inv.Inventario_Cantidad <= i.Item_StockMinimo
          AND i.Item_Activo = 1 
          AND inv.Inventario_Activo = 1
        ORDER BY inv.Inventario_Cantidad ASC
      `);
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting low stock items:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ítems con stock bajo',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;