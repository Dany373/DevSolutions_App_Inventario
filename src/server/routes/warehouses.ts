import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener todas las bodegas
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT * FROM INV.Tb_Bodegas 
        WHERE Bodega_Activo = 1
        ORDER BY Bodega_Nombre
      `);
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting warehouses:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las bodegas',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener bodega por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('BodegaId', sql.Int, id)
      .query(`
        SELECT * FROM INV.Tb_Bodegas 
        WHERE Bodega_Id = @BodegaId AND Bodega_Activo = 1
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting warehouse:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la bodega',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Crear nueva bodega
router.post('/', async (req, res) => {
  try {
    const { Bodega_Nombre, Bodega_Ubicacion, Bodega_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('Nombre', sql.NVarChar(100), Bodega_Nombre)
      .input('Ubicacion', sql.NVarChar(255), Bodega_Ubicacion)
      .input('Descripcion', sql.NVarChar(255), Bodega_Descripcion)
      .query(`
        INSERT INTO INV.Tb_Bodegas (Bodega_Nombre, Bodega_Ubicacion, Bodega_Descripcion, Bodega_Activo)
        OUTPUT INSERTED.*
        VALUES (@Nombre, @Ubicacion, @Descripcion, 1)
      `);
    
    res.json({
      success: true,
      message: 'Bodega creada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error creating warehouse:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la bodega',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Actualizar bodega
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { Bodega_Nombre, Bodega_Ubicacion, Bodega_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('BodegaId', sql.Int, id)
      .input('Nombre', sql.NVarChar(100), Bodega_Nombre)
      .input('Ubicacion', sql.NVarChar(255), Bodega_Ubicacion)
      .input('Descripcion', sql.NVarChar(255), Bodega_Descripcion)
      .query(`
        UPDATE INV.Tb_Bodegas 
        SET Bodega_Nombre = @Nombre, 
            Bodega_Ubicacion = @Ubicacion,
            Bodega_Descripcion = @Descripcion,
            Bodega_FechaModificacion = GETDATE()
        OUTPUT INSERTED.*
        WHERE Bodega_Id = @BodegaId AND Bodega_Activo = 1
      `);
    
    res.json({
      success: true,
      message: 'Bodega actualizada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error updating warehouse:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la bodega',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Eliminar bodega (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('BodegaId', sql.Int, id)
      .query(`
        UPDATE INV.Tb_Bodegas 
        SET Bodega_Activo = 0,
            Bodega_FechaModificacion = GETDATE()
        WHERE Bodega_Id = @BodegaId
      `);
    
    res.json({
      success: true,
      message: 'Bodega eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la bodega',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;