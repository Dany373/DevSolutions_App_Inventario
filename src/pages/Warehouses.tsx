import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { warehousesAPI } from '../services/api';

const Warehouses: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: warehousesData, isLoading, error } = useQuery({
    queryKey: ['warehouses'],
    queryFn: warehousesAPI.getAll,
  });

  const warehouses = warehousesData?.data || [];

  const filteredWarehouses = warehouses.filter((warehouse: any) =>
    warehouse.Bodega_Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="loading">Cargando bodegas...</div>;
  if (error) return <div className="error">Error al cargar las bodegas</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Bodegas</h1>
        <button className="btn btn-primary">
          <i className="fas fa-plus"></i>
          Nueva Bodega
        </button>
      </div>

      <div className="filters">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Buscar bodegas..."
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
              <th>Ubicación</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha Creación</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredWarehouses.map((warehouse: any) => (
              <tr key={warehouse.Bodega_Id}>
                <td>{warehouse.Bodega_Id}</td>
                <td>{warehouse.Bodega_Nombre}</td>
                <td>{warehouse.Bodega_Ubicacion || 'Sin ubicación'}</td>
                <td>{warehouse.Bodega_Descripcion || 'Sin descripción'}</td>
                <td>
                  <span className={`status ${warehouse.Bodega_Activo ? 'active' : 'inactive'}`}>
                    {warehouse.Bodega_Activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>{new Date(warehouse.Bodega_FechaCreacion).toLocaleDateString()}</td>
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

export default Warehouses;