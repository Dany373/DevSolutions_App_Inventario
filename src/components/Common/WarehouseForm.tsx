import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { warehousesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './WarehouseForm.css';

interface WarehouseFormProps {
  warehouse?: any;
  onClose: () => void;
  onSuccess: () => void;
}

const WarehouseForm: React.FC<WarehouseFormProps> = ({ warehouse, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    Bodega_Nombre: '',
    Bodega_Ubicacion: '',
    Bodega_Descripcion: '',
    Bodega_Activo: true
  });

  const queryClient = useQueryClient();
  const isEditing = !!warehouse;

  useEffect(() => {
    if (warehouse) {
      setFormData({
        Bodega_Nombre: warehouse.Bodega_Nombre || '',
        Bodega_Ubicacion: warehouse.Bodega_Ubicacion || '',
        Bodega_Descripcion: warehouse.Bodega_Descripcion || '',
        Bodega_Activo: warehouse.Bodega_Activo ?? true
      });
    }
  }, [warehouse]);

  const createMutation = useMutation({
    mutationFn: warehousesAPI.create,
    onSuccess: () => {
      toast.success('Bodega creada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      onSuccess();
    },
    onError: () => {
      toast.error('Error al crear la bodega');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => warehousesAPI.update(warehouse.Bodega_Id, data),
    onSuccess: () => {
      toast.success('Bodega actualizada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      onSuccess();
    },
    onError: () => {
      toast.error('Error al actualizar la bodega');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="warehouse-form">
      <div className="form-group">
        <label htmlFor="Bodega_Nombre">Nombre *</label>
        <input
          type="text"
          id="Bodega_Nombre"
          name="Bodega_Nombre"
          value={formData.Bodega_Nombre}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="Bodega_Ubicacion">Ubicación</label>
        <input
          type="text"
          id="Bodega_Ubicacion"
          name="Bodega_Ubicacion"
          value={formData.Bodega_Ubicacion}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="Bodega_Descripcion">Descripción</label>
        <textarea
          id="Bodega_Descripcion"
          name="Bodega_Descripcion"
          value={formData.Bodega_Descripcion}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="Bodega_Activo"
            checked={formData.Bodega_Activo}
            onChange={handleChange}
          />
          Activo
        </label>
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
export default WarehouseForm;