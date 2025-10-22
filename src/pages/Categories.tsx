import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoriesAPI } from '../services/api';

const Categories: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: categoriesData, isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesAPI.getAll,
  });

  const categories = categoriesData?.data || [];

  const filteredCategories = categories.filter((category: any) =>
    category.Categoria_Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="loading">Cargando categorías...</div>;
  if (error) return <div className="error">Error al cargar las categorías</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Categorías</h1>
        <button className="btn btn-primary">
          <i className="fas fa-plus"></i>
          Nueva Categoría
        </button>
      </div>

      <div className="filters">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Buscar categorías..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha Creación</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.map((category: any) => (
              <tr key={category.Categoria_Id}>
                <td>{category.Categoria_Id}</td>
                <td>{category.Categoria_Nombre}</td>
                <td>{category.Categoria_Descripcion || 'Sin descripción'}</td>
                <td>
                  <span className={`status ${category.Categoria_Activo ? 'active' : 'inactive'}`}>
                    {category.Categoria_Activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>{new Date(category.Categoria_FechaCreacion).toLocaleDateString()}</td>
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

export default Categories;