import React, { useState, useEffect } from 'react';
import './InventoryForm.css';

interface InventoryFormData {
  ItemId: number;
  Cantidad: number;
  PrecioVenta: number;
  Lote?: string;
  Observaciones?: string;
}

interface InventoryFormProps {
  initialData?: Partial<InventoryFormData>;
  onSubmit: (data: InventoryFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const InventoryForm: React.FC<InventoryFormProps> = ({ 
  initialData, 
  onSubmit, 
  onCancel, 
  loading = false 
}) => {
  const [formData, setFormData] = useState<InventoryFormData>({
    ItemId: initialData?.ItemId || 0,
    Cantidad: initialData?.Cantidad || 0,
    PrecioVenta: initialData?.PrecioVenta || 0,
    Lote: initialData?.Lote || '',
    Observaciones: initialData?.Observaciones || ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ItemId: initialData.ItemId || 0,
        Cantidad: initialData.Cantidad || 0,
        PrecioVenta: initialData.PrecioVenta || 0,
        Lote: initialData.Lote || '',
        Observaciones: initialData.Observaciones || ''
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field: keyof InventoryFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="inventory-form">
      <div className="form-group">
        <label htmlFor="cantidad">Cantidad *</label>
        <input
          id="cantidad"
          type="number"
          value={formData.Cantidad}
          onChange={(e) => handleChange('Cantidad', parseInt(e.target.value) || 0)}
          required
          min="0"
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="precio">Precio de Venta *</label>
        <input
          id="precio"
          type="number"
          step="0.01"
          value={formData.PrecioVenta}
          onChange={(e) => handleChange('PrecioVenta', parseFloat(e.target.value) || 0)}
          required
          min="0"
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="lote">Lote</label>
        <input
          id="lote"
          type="text"
          value={formData.Lote}
          onChange={(e) => handleChange('Lote', e.target.value)}
          maxLength={50}
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="observaciones">Observaciones</label>
        <textarea
          id="observaciones"
          value={formData.Observaciones}
          onChange={(e) => handleChange('Observaciones', e.target.value)}
          maxLength={500}
          rows={3}
          className="form-textarea"
        />
      </div>

      <div className="form-actions">
        <button 
          type="button" 
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={loading}
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
};

export default InventoryForm;