import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './CategoryForm.css';

interface CategoryFormProps {
  category?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const CategoryForm: React.FC<CategoryFormProps> = ({ category, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    Categoria_Nombre: '',
    Categoria_Descripcion: '',
    Categoria_Activo: true
  });

  const queryClient = useQueryClient();
  const isEditing = !!category;

  useEffect(() => {
    if (category) {
      setFormData({
        Categoria_Nombre: category.Categoria_Nombre || '',
        Categoria_Descripcion: category.Categoria_Descripcion || '',
        Categoria_Activo: category.Categoria_Activo ?? true
      });
    }
  }, [category]);

  const createMutation = useMutation({
    mutationFn: categoriesAPI.create,
    onSuccess: () => {
      toast.success('Categoría creada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.refetchQueries({ queryKey: ['categories'] });
      onSuccess();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error creating category:', error);
      toast.error('Error al crear la categoría');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => categoriesAPI.update(category.Categoria_Id, data),
    onSuccess: () => {
      toast.success('Categoría actualizada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.refetchQueries({ queryKey: ['categories'] });
      onSuccess();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating category:', error);
      toast.error('Error al actualizar la categoría');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData = {
      Nombre: formData.Categoria_Nombre, // Mapear correctamente
      Descripcion: formData.Categoria_Descripcion
    };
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
    <form onSubmit={handleSubmit} className="category-form">
      <div className="form-group">
        <label htmlFor="Categoria_Nombre">Nombre *</label>
        <input
          type="text"
          id="Categoria_Nombre"
          name="Categoria_Nombre"
          value={formData.Categoria_Nombre}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="Categoria_Descripcion">Descripción</label>
        <textarea
          id="Categoria_Descripcion"
          name="Categoria_Descripcion"
          value={formData.Categoria_Descripcion}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="Categoria_Activo"
            checked={formData.Categoria_Activo}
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