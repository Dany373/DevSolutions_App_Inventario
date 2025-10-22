import express from 'express';
import sql from 'mssql';
import { dbConfig } from '../server';

const router = express.Router();

// Obtener todos los ítems
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT 
          i.*,
          c.Categoria_Nombre,
          b.Bodega_Nombre,
          um.UnidadMedida_Nombre,
          um.UnidadMedida_Abreviatura
        FROM INV.Tb_Items i
        INNER JOIN INV.Tb_Categorias c ON i.CategoriaId_Item = c.Categoria_Id
        INNER JOIN INV.Tb_Bodegas b ON i.BodegaId_Item = b.Bodega_Id
        INNER JOIN INV.Tb_UnidadesMedida um ON i.UnidadMedidaId_Item = um.UnidadMedida_Id
        WHERE i.Item_Activo = 1
        ORDER BY i.Item_Nombre
      `);
    
    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error getting items:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los ítems',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Obtener ítem por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, id)
      .query(`
        SELECT 
          i.*,
          c.Categoria_Nombre,
          b.Bodega_Nombre,
          um.UnidadMedida_Nombre,
          um.UnidadMedida_Abreviatura
        FROM INV.Tb_Items i
        INNER JOIN INV.Tb_Categorias c ON i.CategoriaId_Item = c.Categoria_Id
        INNER JOIN INV.Tb_Bodegas b ON i.BodegaId_Item = b.Bodega_Id
        INNER JOIN INV.Tb_UnidadesMedida um ON i.UnidadMedidaId_Item = um.UnidadMedida_Id
        WHERE i.Item_Id = @ItemId AND i.Item_Activo = 1
      `);
    
    res.json({
      success: true,
      data: result.recordset[0] || null
    });
  } catch (error) {
    console.error('Error getting item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el ítem',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Crear nuevo ítem
router.post('/', async (req, res) => {
  try {
    const {
      CategoriaId,
      BodegaId,
      UnidadMedidaId,
      SKU,
      Nombre,
      Descripcion,
      TipoProducto,
      CostoUnitario,
      PorcentajeDescuento,
      StockMinimo,
      StockMaximo,
      ImagenURL
    } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('CategoriaId', sql.Int, CategoriaId)
      .input('BodegaId', sql.Int, BodegaId)
      .input('UnidadMedidaId', sql.Int, UnidadMedidaId)
      .input('SKU', sql.NVarChar(50), SKU)
      .input('Nombre', sql.NVarChar(100), Nombre)
      .input('Descripcion', sql.NVarChar(500), Descripcion)
      .input('TipoProducto', sql.Char(1), TipoProducto)
      .input('CostoUnitario', sql.Decimal(18, 2), CostoUnitario)
      .input('PorcentajeDescuento', sql.Decimal(5, 2), PorcentajeDescuento)
      .input('StockMinimo', sql.Int, StockMinimo)
      .input('StockMaximo', sql.Int, StockMaximo)
      .input('ImagenURL', sql.NVarChar(500), ImagenURL)
      .execute('INV.Sp_AgregarItem');
    
    res.status(201).json({
      success: true,
      message: 'Ítem creado exitosamente',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el ítem',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Actualizar ítem
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      CategoriaId,
      BodegaId,
      UnidadMedidaId,
      SKU,
      Nombre,
      Descripcion,
      TipoProducto,
      CostoUnitario,
      PorcentajeDescuento,
      StockMinimo,
      StockMaximo,
      ImagenURL
    } = req.body;
    
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, id)
      .input('CategoriaId', sql.Int, CategoriaId)
      .input('BodegaId', sql.Int, BodegaId)
      .input('UnidadMedidaId', sql.Int, UnidadMedidaId)
      .input('SKU', sql.NVarChar(50), SKU)
      .input('Nombre', sql.NVarChar(100), Nombre)
      .input('Descripcion', sql.NVarChar(500), Descripcion)
      .input('TipoProducto', sql.Char(1), TipoProducto)
      .input('CostoUnitario', sql.Decimal(18, 2), CostoUnitario)
      .input('PorcentajeDescuento', sql.Decimal(5, 2), PorcentajeDescuento)
      .input('StockMinimo', sql.Int, StockMinimo)
      .input('StockMaximo', sql.Int, StockMaximo)
      .input('ImagenURL', sql.NVarChar(500), ImagenURL)
      .query(`
        UPDATE INV.Tb_Items 
        SET CategoriaId_Item = @CategoriaId,
            BodegaId_Item = @BodegaId,
            UnidadMedidaId_Item = @UnidadMedidaId,
            Item_SKU = @SKU,
            Item_Nombre = @Nombre,
            Item_Descripcion = @Descripcion,
            Item_TipoProducto = @TipoProducto,
            Item_CostoUnitario = @CostoUnitario,
            Item_PorcentajeDescuento = @PorcentajeDescuento,
            Item_StockMinimo = @StockMinimo,
            Item_StockMaximo = @StockMaximo,
            Item_ImagenURL = @ImagenURL,
            Item_FechaModificacion = GETDATE()
        WHERE Item_Id = @ItemId
      `);
    
    res.json({
      success: true,
      message: 'Ítem actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el ítem',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// Eliminar ítem (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('ItemId', sql.Int, id)
      .query(`
        UPDATE INV.Tb_Items 
        SET Item_Activo = 0,
            Item_FechaModificacion = GETDATE()
        WHERE Item_Id = @ItemId
      `);
    
    res.json({
      success: true,
      message: 'Ítem eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el ítem',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;