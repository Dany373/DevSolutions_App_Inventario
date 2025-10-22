import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener todos los movimientos de inventario
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50, itemId, tipoMovimiento } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const inputs = [];
    
    if (itemId) {
      whereClause += ' AND m.ItemId_Movimiento = @ItemId';
      inputs.push({ name: 'ItemId', type: sql.Int, value: itemId });
    }
    
    if (tipoMovimiento) {
      whereClause += ' AND m.Movimiento_Tipo = @TipoMovimiento';
      inputs.push({ name: 'TipoMovimiento', type: sql.NVarChar(20), value: tipoMovimiento });
    }
    
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    
    inputs.forEach(input => {
      request.input(input.name, input.type, input.value);
    });
    
    const result = await request
      .input('Offset', sql.Int, offset)
      .input('Limit', sql.Int, Number(limit))
      .query(`
        SELECT 
          m.Movimiento_Id,
          m.Movimiento_Tipo,
          m.Movimiento_Cantidad,
          m.Movimiento_Fecha,
          m.Movimiento_Observaciones,
          i.Item_Nombre,
          i.Item_SKU
        FROM INV.Tb_MovimientosInventario m
        INNER JOIN INV.Tb_Items i ON m.ItemId_Movimiento = i.Item_Id
        ${whereClause}
        ORDER BY m.Movimiento_Fecha DESC
        OFFSET @Offset ROWS
        FETCH NEXT @Limit ROWS ONLY
      `);
    
    // Obtener el total de registros
    const countRequest = pool.request();
    inputs.forEach(input => {
      countRequest.input(input.name, input.type, input.value);
    });
    
    const countResult = await countRequest.query(`
      SELECT COUNT(*) as total
      FROM INV.Tb_MovimientosInventario m
      INNER JOIN INV.Tb_Items i ON m.ItemId_Movimiento = i.Item_Id
      ${whereClause}
    `);
    
    const total = countResult.recordset[0].total;
    
    res.json({
      success: true,
      data: result.recordset,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalItems: total,
        itemsPerPage: Number(limit)
      }
    });
  } catch (error) {
    console.error('Error getting movements:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los movimientos',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener movimiento por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('MovimientoId', sql.Int, id)
      .query(`
        SELECT 
          m.*,
          i.Item_Nombre,
          i.Item_SKU
        FROM INV.Tb_MovimientosInventario m
        INNER JOIN INV.Tb_Items i ON m.ItemId_Movimiento = i.Item_Id
        WHERE m.Movimiento_Id = @MovimientoId
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting movement:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el movimiento',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Crear nuevo movimiento de inventario
router.post('/', async (req, res) => {
  try {
    const { 
      ItemId_Movimiento, 
      Movimiento_Tipo, 
      Movimiento_Cantidad, 
      Movimiento_Observaciones 
    } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, ItemId_Movimiento)
      .input('Tipo', sql.NVarChar(20), Movimiento_Tipo)
      .input('Cantidad', sql.Int, Movimiento_Cantidad)
      .input('Observaciones', sql.NVarChar(500), Movimiento_Observaciones)
      .query(`
        INSERT INTO INV.Tb_MovimientosInventario 
        (ItemId_Movimiento, Movimiento_Tipo, Movimiento_Cantidad, Movimiento_Observaciones, Movimiento_Fecha)
        OUTPUT INSERTED.*
        VALUES (@ItemId, @Tipo, @Cantidad, @Observaciones, GETDATE())
      `);
    
    res.json({
      success: true,
      message: 'Movimiento creado exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error creating movement:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el movimiento',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener tipos de movimiento disponibles
router.get('/types/available', async (req, res) => {
  try {
    res.json({
      success: true,
      data: [
        { value: 'ENTRADA', label: 'Entrada' },
        { value: 'SALIDA', label: 'Salida' },
        { value: 'AJUSTE', label: 'Ajuste' },
        { value: 'TRANSFERENCIA', label: 'Transferencia' }
      ]
    });
  } catch (error) {
    console.error('Error getting movement types:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los tipos de movimiento',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;