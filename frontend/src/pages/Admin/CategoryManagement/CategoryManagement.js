import React, { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolderOpen, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { checkPermission } from '../../../utils/permissionUtils';
import CategoriesList from '../../../components/Categories/CategoriesList';
import CategoryModal from '../../../components/Categories/CategoryModal';
import './CategoryManagement.css';

const CategoryManagement = () => {
  const { currentUser } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [refreshList, setRefreshList] = useState(false); // Nuevo estado
  
  // Verificar si el usuario tiene permiso para ver categorías
  const canViewCategories = checkPermission(currentUser, 'categories_read');
  const canCreateCategories = checkPermission(currentUser, 'categories_create');

  // Función para abrir el modal de creación
  const handleCreateCategory = () => {
    setShowModal(true);
  };

  // Función para cerrar el modal
  const handleCloseModal = (refresh = false) => {
    setShowModal(false);
    if (refresh) {
      setRefreshList(prev => !prev); // Cambia el estado para forzar el refresco
    }
  };

  if (!canViewCategories) {
    return (
      <Card>
        <Card.Body className="text-center p-5">
          <h3>Acceso Denegado</h3>
          <p>No tienes permisos para acceder a la gestión de categorías.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h2 className="mb-0">
          <FontAwesomeIcon icon={faFolderOpen} className="me-2" />
          Gestión de Categorías
        </h2>
        {canCreateCategories && (
          <Button 
            variant="success" 
            onClick={handleCreateCategory}
            className="d-flex align-items-center"
          >
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Nueva Categoría
          </Button>
        )}
      </Card.Header>
      <Card.Body>
        <CategoriesList onRefresh={refreshList} />
      </Card.Body>

      {/* Modal para crear/editar categorías */}
      <CategoryModal 
        show={showModal} 
        onHide={handleCloseModal} 
        category={null} 
      />
    </Card>
  );
};

export default CategoryManagement;