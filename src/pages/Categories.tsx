import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesAPI } from '../services/api';
import Modal from '../components/Common/Modal';
import { CategoryForm } from '../components/Common/CategoryForm';
import toast from 'react-hot-toast';

const Categories: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  const queryClient = useQueryClient();

  const { data: categoriesData, isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesAPI.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: categoriesAPI.delete,
    onSuccess: () => {
      toast.success('Categoría eliminada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.refetchQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      console.error('Error deleting category:', error);
      toast.error('Error al eliminar la categoría');
    }
  });

  const categories = categoriesData?.data || [];

  const filteredCategories = categories.filter((category: any) =>
    category.Categoria_Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = () => {
    setSelectedCategory(null);
    setShowModal(true);
  };

  const handleEdit = (category: any) => {
    setSelectedCategory(category);
    setShowModal(true);
  };

  const handleDelete = (category: any) => {
    if (window.confirm(`¿Está seguro de eliminar la categoría "${category.Categoria_Nombre}"?`)) {
      deleteMutation.mutate(category.Categoria_Id);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedCategory(null);
  };

  if (isLoading) return <div className="loading">Cargando categorías...</div>;
  if (error) return <div className="error">Error al cargar las categorías</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Categorías</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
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
                    <button 
                      className="btn-icon" 
                      title="Editar"
                      onClick={() => handleEdit(category)}
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button 
                      className="btn-icon" 
                      title="Eliminar"
                      onClick={() => handleDelete(category)}
                      disabled={deleteMutation.isPending}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          isOpen={showModal}
          title={selectedCategory ? 'Editar Categoría' : 'Nueva Categoría'}
          onClose={handleCloseModal}
        >
          <CategoryForm
            category={selectedCategory}
            onClose={handleCloseModal}
            onSuccess={handleCloseModal}
          />
        </Modal>
      )}
    </div>
  );
};

export default Categories;