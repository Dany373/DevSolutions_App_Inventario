import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener todas las categorías
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT * FROM INV.Tb_Categorias 
        WHERE Categoria_Activo = 1
        ORDER BY Categoria_Nombre
      `);
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las categorías',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener categoría por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('CategoriaId', sql.Int, id)
      .query(`
        SELECT * FROM INV.Tb_Categorias 
        WHERE Categoria_Id = @CategoriaId AND Categoria_Activo = 1
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting category:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la categoría',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Crear nueva categoría
router.post('/', async (req, res) => {
  try {
    const { Categoria_Nombre, Categoria_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('Nombre', sql.NVarChar(100), Categoria_Nombre)
      .input('Descripcion', sql.NVarChar(255), Categoria_Descripcion)
      .query(`
        INSERT INTO INV.Tb_Categorias (Categoria_Nombre, Categoria_Descripcion, Categoria_Activo)
        OUTPUT INSERTED.*
        VALUES (@Nombre, @Descripcion, 1)
      `);
    
    res.json({
      success: true,
      message: 'Categoría creada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la categoría',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Actualizar categoría
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { Categoria_Nombre, Categoria_Descripcion } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('CategoriaId', sql.Int, id)
      .input('Nombre', sql.NVarChar(100), Categoria_Nombre)
      .input('Descripcion', sql.NVarChar(255), Categoria_Descripcion)
      .query(`
        UPDATE INV.Tb_Categorias 
        SET Categoria_Nombre = @Nombre, 
            Categoria_Descripcion = @Descripcion,
            Categoria_FechaModificacion = GETDATE()
        OUTPUT INSERTED.*
        WHERE Categoria_Id = @CategoriaId AND Categoria_Activo = 1
      `);
    
    res.json({
      success: true,
      message: 'Categoría actualizada exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la categoría',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Eliminar categoría (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('CategoriaId', sql.Int, id)
      .query(`
        UPDATE INV.Tb_Categorias 
        SET Categoria_Activo = 0,
            Categoria_FechaModificacion = GETDATE()
        WHERE Categoria_Id = @CategoriaId
      `);
    
    res.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la categoría',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;