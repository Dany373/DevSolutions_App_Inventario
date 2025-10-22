export interface Company {
  Empresa_Id: number;
  Empresa_NIT: string;
  Empresa_Nombre: string;
  Empresa_Direccion?: string;
  Empresa_Telefono?: string;
  Empresa_Email?: string;
  Empresa_Logo?: string;
  Empresa_FechaCreacion: Date;
  Empresa_Activo: boolean;
}

export interface Category {
  Categoria_Id: number;
  Categoria_Codigo: string;
  Categoria_Nombre: string;
  Categoria_Descripcion?: string;
  Categoria_FechaCreacion: Date;
  Categoria_Activo: boolean;
}

export interface Warehouse {
  Bodega_Id: number;
  Bodega_Codigo: string;
  Bodega_Nombre: string;
  Bodega_Ubicacion?: string;
  Bodega_Capacidad?: number;
  Bodega_Responsable?: string;
  Bodega_FechaCreacion: Date;
  Bodega_Activo: boolean;
}

export interface UnitOfMeasure {
  UnidadMedida_Id: number;
  UnidadMedida_Codigo: string;
  UnidadMedida_Nombre: string;
  UnidadMedida_Abreviatura: string;
  UnidadMedida_Descripcion?: string;
  UnidadMedida_FechaCreacion: Date;
  UnidadMedida_Activo: boolean;
}

export interface Item {
  Item_Id: number;
  CategoriaId_Item: number;
  BodegaId_Item: number;
  UnidadMedidaId_Item: number;
  Item_SKU: string;
  Item_Nombre: string;
  Item_Descripcion?: string;
  Item_TipoProducto: 'B' | 'S'; // B = Bien, S = Servicio
  Item_CostoUnitario: number;
  Item_PorcentajeDescuento?: number;
  Item_ImagenURL?: string;
  Item_StockMinimo?: number;
  Item_StockMaximo?: number;
  Item_FechaCreacion: Date;
  Item_FechaModificacion?: Date;
  Item_Activo: boolean;
}

export interface Inventory {
  Inventario_Id: number;
  ItemId_Inventario: number;
  Inventario_Cantidad: number;
  Inventario_PrecioVenta: number;
  Inventario_FechaIngreso: Date;
  Inventario_FechaActualizacion?: Date;
  Inventario_Lote?: string;
  Inventario_FechaVencimiento?: Date;
  Inventario_Observaciones?: string;
  Inventario_Activo: boolean;
}

export interface InventoryMovement {
  Movimiento_Id: number;
  ItemId_Movimiento: number;
  BodegaId_Movimiento: number;
  Movimiento_TipoMovimiento: 'E' | 'S' | 'A'; // E = Entrada, S = Salida, A = Ajuste
  Movimiento_Cantidad: number;
  Movimiento_CostoUnitario: number;
  Movimiento_Fecha: Date;
  Movimiento_Usuario?: string;
  Movimiento_Observaciones?: string;
  Movimiento_Referencia?: string;
}

export interface InventoryReport {
  SKU: string;
  Producto: string;
  Categoria: string;
  Bodega: string;
  Unidad: string;
  Cantidad: number;
  CostoUnitario: number;
  PrecioVenta: number;
  Utilidad: number;
  ValorInventarioCosto: number;
  ValorInventarioVenta: number;
  TipoProducto: string;
  DescuentoPorcentaje?: number;
  FechaIngreso: Date;
  StockMinimo?: number;
  StockMaximo?: number;
}