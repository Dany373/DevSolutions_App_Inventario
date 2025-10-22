import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { itemsAPI, categoriesAPI, warehousesAPI, unitsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './ItemForm.css';

interface ItemFormProps {
  item?: any;
  onClose: () => void;
  onSuccess: () => void;
}

const ItemForm: React.FC<ItemFormProps> = ({ item, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    Item_SKU: '',
    Item_Nombre: '',
    Item_Descripcion: '',
    Item_Precio: 0,
    Item_StockMinimo: 0,
    CategoriaId_Item: '',
    BodegaId_Item: '',
    UnidadMedidaId_Item: '',
    Item_Activo: true
  });

  const queryClient = useQueryClient();
  const isEditing = !!item;

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesAPI.getAll
  });

  const { data: warehousesData } = useQuery({
    queryKey: ['warehouses'],
    queryFn: warehousesAPI.getAll
  });

  const { data: unitsData } = useQuery({
    queryKey: ['units'],
    queryFn: unitsAPI.getAll
  });

  useEffect(() => {
    if (item) {
      setFormData({
        Item_SKU: item.Item_SKU || '',
        Item_Nombre: item.Item_Nombre || '',
        Item_Descripcion: item.Item_Descripcion || '',
        Item_Precio: item.Item_Precio || 0,
        Item_StockMinimo: item.Item_StockMinimo || 0,
        CategoriaId_Item: item.CategoriaId_Item?.toString() || '',
        BodegaId_Item: item.BodegaId_Item?.toString() || '',
        UnidadMedidaId_Item: item.UnidadMedidaId_Item?.toString() || '',
        Item_Activo: item.Item_Activo ?? true
      });
    }
  }, [item]);

  const createMutation = useMutation({
    mutationFn: itemsAPI.create,
    onSuccess: () => {
      toast.success('Ítem creado exitosamente');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      onSuccess();
    },
    onError: () => {
      toast.error('Error al crear el ítem');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => itemsAPI.update(item.Item_Id, data),
    onSuccess: () => {
      toast.success('Ítem actualizado exitosamente');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      onSuccess();
    },
    onError: () => {
      toast.error('Error al actualizar el ítem');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!formData.Item_SKU || !formData.Item_Nombre || !formData.CategoriaId_Item || !formData.BodegaId_Item || !formData.UnidadMedidaId_Item) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }
  
    const submitData = {
      // Mapear correctamente los nombres de campos para el backend
      SKU: formData.Item_SKU,
      Nombre: formData.Item_Nombre,
      Descripcion: formData.Item_Descripcion || '',
      CostoUnitario: Number(formData.Item_Precio) || 0,
      StockMinimo: Number(formData.Item_StockMinimo) || 0,
      CategoriaId: Number(formData.CategoriaId_Item),
      BodegaId: Number(formData.BodegaId_Item),
      UnidadMedidaId: Number(formData.UnidadMedidaId_Item),
      // Campos requeridos por la base de datos
      TipoProducto: 'B', // B = Bien, S = Servicio
      PorcentajeDescuento: 0,
      StockMaximo: Number(formData.Item_StockMinimo) * 10 || 1000, // Valor por defecto
      ImagenURL: null
    };
  
    if (isEditing) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="item-form">
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="Item_SKU">SKU *</label>
          <input
            type="text"
            id="Item_SKU"
            name="Item_SKU"
            value={formData.Item_SKU}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="Item_Nombre">Nombre *</label>
          <input
            type="text"
            id="Item_Nombre"
            name="Item_Nombre"
            value={formData.Item_Nombre}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="Item_Descripcion">Descripción</label>
        <textarea
          id="Item_Descripcion"
          name="Item_Descripcion"
          value={formData.Item_Descripcion}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="Item_Precio">Precio *</label>
          <input
            type="number"
            id="Item_Precio"
            name="Item_Precio"
            value={formData.Item_Precio}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="Item_StockMinimo">Stock Mínimo</label>
          <input
            type="number"
            id="Item_StockMinimo"
            name="Item_StockMinimo"
            value={formData.Item_StockMinimo}
            onChange={handleChange}
            min="0"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="CategoriaId_Item">Categoría *</label>
          <select
            id="CategoriaId_Item"
            name="CategoriaId_Item"
            value={formData.CategoriaId_Item}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar categoría</option>
            {categoriesData?.data?.map((category: any) => (
              <option key={category.Categoria_Id} value={category.Categoria_Id}>
                {category.Categoria_Nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="BodegaId_Item">Bodega *</label>
          <select
            id="BodegaId_Item"
            name="BodegaId_Item"
            value={formData.BodegaId_Item}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar bodega</option>
            {warehousesData?.data?.map((warehouse: any) => (
              <option key={warehouse.Bodega_Id} value={warehouse.Bodega_Id}>
                {warehouse.Bodega_Nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="UnidadMedidaId_Item">Unidad de Medida *</label>
          <select
            id="UnidadMedidaId_Item"
            name="UnidadMedidaId_Item"
            value={formData.UnidadMedidaId_Item}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar unidad</option>
            {unitsData?.data?.map((unit: any) => (
              <option key={unit.UnidadMedida_Id} value={unit.UnidadMedida_Id}>
                {unit.UnidadMedida_Nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="Item_Activo"
              checked={formData.Item_Activo}
              onChange={handleChange}
            />
            Activo
          </label>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={onClose} className="btn btn-secondary">
          Cancelar
        </button>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {isEditing ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
};

// Al final del archivo, cambiar:
export default ItemForm;