import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener todas las unidades de medida
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT * FROM INV.Tb_UnidadesMedida 
        WHERE UnidadMedida_Activo = 1
        ORDER BY UnidadMedida_Nombre
      `);
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting units:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las unidades de medida',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener unidad de medida por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('UnidadId', sql.Int, id)
      .query(`
        SELECT * FROM INV.Tb_UnidadesMedida 
        WHERE UnidadMedida_Id = @UnidadId AND UnidadMedida_Activo = 1
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting unit:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la unidad de medida',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Crear nueva unidad de medida
router.post('/', async (req, res) => {
  try {
    const { UnidadMedida_Nombre, UnidadMedida_Abreviatura, UnidadMedida_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('Nombre', sql.NVarChar(50), UnidadMedida_Nombre)
      .input('Abreviatura', sql.NVarChar(10), UnidadMedida_Abreviatura)
      .input('Descripcion', sql.NVarChar(255), UnidadMedida_Descripcion)
      .query(`
        INSERT INTO INV.Tb_UnidadesMedida (UnidadMedida_Nombre, UnidadMedida_Abreviatura, UnidadMedida_Descripcion, UnidadMedida_Activo)
        OUTPUT INSERTED.*
        VALUES (@Nombre, @Abreviatura, @Descripcion, 1)
      `);
    
    res.json({
      success: true,
      message: 'Unidad de medida creada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error creating unit:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la unidad de medida',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Actualizar unidad de medida
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { UnidadMedida_Nombre, UnidadMedida_Abreviatura, UnidadMedida_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('UnidadId', sql.Int, id)
      .input('Nombre', sql.NVarChar(50), UnidadMedida_Nombre)
      .input('Abreviatura', sql.NVarChar(10), UnidadMedida_Abreviatura)
      .input('Descripcion', sql.NVarChar(255), UnidadMedida_Descripcion)
      .query(`
        UPDATE INV.Tb_UnidadesMedida 
        SET UnidadMedida_Nombre = @Nombre, 
            UnidadMedida_Abreviatura = @Abreviatura,
            UnidadMedida_Descripcion = @Descripcion,
            UnidadMedida_FechaModificacion = GETDATE()
        OUTPUT INSERTED.*
        WHERE UnidadMedida_Id = @UnidadId AND UnidadMedida_Activo = 1
      `);
    
    res.json({
      success: true,
      message: 'Unidad de medida actualizada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error updating unit:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la unidad de medida',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Eliminar unidad de medida (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('UnidadId', sql.Int, id)
      .query(`
        UPDATE INV.Tb_UnidadesMedida 
        SET UnidadMedida_Activo = 0,
            UnidadMedida_FechaModificacion = GETDATE()
        WHERE UnidadMedida_Id = @UnidadId
      `);
    
    res.json({
      success: true,
      message: 'Unidad de medida eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error deleting unit:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la unidad de medida',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;