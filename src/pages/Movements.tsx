import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { movementsAPI } from '../services/api';

const Movements: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');

  const { data: movementsData, isLoading, error } = useQuery({
    queryKey: ['movements', currentPage, typeFilter],
    queryFn: () => movementsAPI.getAll(currentPage, typeFilter),
    retry: 3,
    retryDelay: 1000
  });

  const movements = movementsData?.data || [];
  const pagination = movementsData?.pagination;

  if (isLoading) return <div className="loading">Cargando movimientos...</div>;
  if (error) {
    console.error('Error loading movements:', error);
    return <div className="error">Error al cargar los movimientos. Por favor, intenta nuevamente.</div>;
  }

  // Filtrar movimientos que tengan datos válidos
  const validMovements = movements.filter((movement: any) => 
    movement && movement.Movimiento_Id
  );

  return (
    <div className="page">
      <div className="page-header">
        <h1>Movimientos de Inventario</h1>
        <button className="btn btn-primary">
          <i className="fas fa-plus"></i>
          Nuevo Movimiento
        </button>
      </div>

      <div className="filters">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="filter-select"
        >
          <option value="">Todos los tipos</option>
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
          <option value="AJUSTE">Ajuste</option>
          <option value="TRANSFERENCIA">Transferencia</option>
        </select>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ítem</th>
              <th>SKU</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Fecha</th>
              <th>Observaciones</th>
            </tr>
          </thead>
          <tbody>
            {validMovements.length > 0 ? (
              validMovements.map((movement: any) => (
                <tr key={movement.Movimiento_Id}>
                  <td>{movement.Movimiento_Id}</td>
                  <td>{movement.Item_Nombre || 'Sin nombre'}</td>
                  <td>{movement.Item_SKU || 'Sin SKU'}</td>
                  <td>
                    <span className={`movement-type ${movement.Movimiento_Tipo ? movement.Movimiento_Tipo.toLowerCase() : 'unknown'}`}>
                      {movement.Movimiento_Tipo || 'Sin tipo'}
                    </span>
                  </td>
                  <td>{movement.Movimiento_Cantidad || 0}</td>
                  <td>
                    {movement.Movimiento_Fecha 
                      ? new Date(movement.Movimiento_Fecha).toLocaleDateString()
                      : 'Sin fecha'
                    }
                  </td>
                  <td>{movement.Movimiento_Observaciones || 'Sin observaciones'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="no-data">No hay movimientos disponibles</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            Anterior
          </button>
          <span>Página {currentPage} de {pagination.totalPages}</span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
            disabled={currentPage === pagination.totalPages}
            className="btn btn-secondary"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default Movements;