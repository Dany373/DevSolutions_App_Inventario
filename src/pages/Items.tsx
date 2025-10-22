import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { itemsAPI } from '../services/api';
import toast from 'react-hot-toast';

const Items: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const { data: itemsData, isLoading, error } = useQuery({
    queryKey: ['items'],
    queryFn: itemsAPI.getAll,
  });

  const items = itemsData?.data || [];

  const filteredItems = items.filter((item: any) => {
    const matchesSearch = item.Item_Nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.Item_SKU.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || item.CategoriaId_Item.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) return <div className="loading">Cargando ítems...</div>;
  if (error) return <div className="error">Error al cargar los ítems</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Ítems</h1>
        <button className="btn btn-primary">
          <i className="fas fa-plus"></i>
          Nuevo Ítem
        </button>
      </div>

      <div className="filters">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Buscar por nombre o SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="filter-select"
        >
          <option value="">Todas las categorías</option>
        </select>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Bodega</th>
              <th>Precio</th>
              <th>Stock Mínimo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item: any) => (
              <tr key={item.Item_Id}>
                <td>{item.Item_SKU}</td>
                <td>{item.Item_Nombre}</td>
                <td>{item.Categoria_Nombre}</td>
                <td>{item.Bodega_Nombre}</td>
                <td>${item.Item_Precio?.toFixed(2) || '0.00'}</td>
                <td>{item.Item_StockMinimo || 'N/A'}</td>
                <td>
                  <span className={`status ${item.Item_Activo ? 'active' : 'inactive'}`}>
                    {item.Item_Activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <div className="actions">
                    <button className="btn-icon" title="Editar">
                      <i className="fas fa-edit"></i>
                    </button>
                    <button className="btn-icon" title="Eliminar">
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Items;