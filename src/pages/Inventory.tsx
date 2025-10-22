import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { inventoryAPI } from '../services/api';
import DataTable from '../components/Common/DataTable';
import Modal from '../components/Common/Modal';
import InventoryForm from '../components/Inventory/InventoryForm';

import SearchBar from '../components/Common/SearchBar';
import FilterDropdown from '../components/Common/FilterDropdown';

const Inventory: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');

  const queryClient = useQueryClient();

  const { data: inventoryData, isLoading } = useQuery({
    queryKey: ['inventory-report'],
    queryFn: inventoryAPI.getReport
  });

  const updateInventoryMutation = useMutation({
    mutationFn: inventoryAPI.updateInventory,
    onSuccess: () => {
      toast.success('Inventario actualizado exitosamente');
      queryClient.invalidateQueries({ queryKey: ['inventory-report'] });
      setIsModalOpen(false);
      setSelectedItem(null);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al actualizar inventario');
    }
  });

  const columns = [
    { key: 'SKU', label: 'SKU', sortable: true },
    { key: 'Producto', label: 'Producto', sortable: true },
    { key: 'Categoria', label: 'Categoría', sortable: true },
    { key: 'Bodega', label: 'Bodega', sortable: true },
    { key: 'Cantidad', label: 'Cantidad', sortable: true, align: 'center' },
    { key: 'Unidad', label: 'Unidad', align: 'center' },
    { 
      key: 'PrecioVenta', 
      label: 'Precio Venta', 
      sortable: true, 
      align: 'right',
      render: (value: number) => `Q${value.toLocaleString('es-GT', { minimumFractionDigits: 2 })}`
    },
    { 
      key: 'ValorInventarioVenta', 
      label: 'Valor Total', 
      sortable: true, 
      align: 'right',
      render: (value: number) => `Q${value.toLocaleString('es-GT', { minimumFractionDigits: 2 })}`
    },
    {
      key: 'actions',
      label: 'Acciones',
      align: 'center',
      render: (value: any, row: any) => (
        <div className="action-buttons">
          <button
            className="btn btn-sm btn-primary"
            onClick={() => handleEdit(row)}
          >
            Editar
          </button>
        </div>
      )
    }
  ];

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSubmit = (data: any) => {
    updateInventoryMutation.mutate(data);
  };

  // Filtrar datos
  const filteredData = inventoryData?.data?.filter((item: any) => {
    const matchesSearch = item.Producto.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.SKU.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || item.Categoria === categoryFilter;
    const matchesWarehouse = !warehouseFilter || item.Bodega === warehouseFilter;
    
    return matchesSearch && matchesCategory && matchesWarehouse;
  }) || [];

  // Obtener opciones únicas para filtros
  const categories = [...new Set(inventoryData?.data?.map((item: any) => item.Categoria) || [])];
  const warehouses = [...new Set(inventoryData?.data?.map((item: any) => item.Bodega) || [])];

  return (
    <div className="inventory-page">
      <div className="page-header">
        <h1>Gestión de Inventario</h1>
        <p>Administra el inventario de productos y servicios</p>
      </div>

      {/* Filtros y búsqueda */}
      <div className="filters-section">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar por producto o SKU..."
        />
        <FilterDropdown
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={categories.map(c => ({ value: c as string, label: c as string }))}
          placeholder="Todas las categorías"
          label="Categoría"
        />
        <FilterDropdown
          value={warehouseFilter}
          onChange={setWarehouseFilter}
          options={warehouses.map(w => ({ value: w as string, label: w as string }))}
          placeholder="Todas las bodegas"
          label="Bodega"
        />
      </div>

      {/* Tabla de datos */}
      <DataTable
        data={filteredData}
        columns={columns}
        loading={isLoading}
        noDataMessage="No hay datos para mostrar"
      />

      {/* Modal para editar inventario */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedItem(null);
        }}
        title="Actualizar Inventario"
      >
        <InventoryForm
          initialData={selectedItem || undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setSelectedItem(null);
          }}
          loading={updateInventoryMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default Inventory;