import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Spinner, Alert, Form, InputGroup, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faPlus, faSearch, faCalendarAlt, faLink } from '@fortawesome/free-solid-svg-icons';
import { getCategories, deleteCategory } from '../../services/categoryService';
import Swal from 'sweetalert2';
import CategoryModal from './CategoryModal';
import { useAuth } from '../../contexts/AuthContext';
import { checkPermission } from '../../utils/permissionUtils';
import './CategoriesList.css'; // Asegúrate de crear este archivo CSS

const CategoriesList = ({ 
  onRefresh = false,
  onCategorySelected = () => {},
  onCategoryCreated = () => {}
}) => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { currentUser } = useAuth();

  // Verificar permisos del usuario
  const canUpdate = checkPermission(currentUser, 'categories_update');
  const canDelete = checkPermission(currentUser, 'categories_delete');

  // Cargar categorías al montar el componente
  useEffect(() => {
    fetchCategories();
  }, [onRefresh]);

  // Filtrar categorías cuando cambia el término de búsqueda
  useEffect(() => {
    if (categories.length > 0) {
      const results = categories.filter(category => 
        category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        category.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCategories(results);
    }
  }, [searchTerm, categories]);

  // Función para cargar las categorías
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategories();
      setCategories(response.data);
      setFilteredCategories(response.data);
      setError(null);
    } catch (err) {
      setError(err.error || 'Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  // Función para abrir el modal de creación
  const handleCreate = () => {
    setCurrentCategory(null);
    setShowModal(true);
  };

  // Función para abrir el modal de edición
  const handleEdit = (category) => {
    setCurrentCategory(category);
    setShowModal(true);
  };

  // Función para eliminar una categoría
  const handleDelete = async (id) => {
    try {
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: "Esta acción no se puede revertir",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#FF7A00',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        await deleteCategory(id);
        await fetchCategories();
        Swal.fire(
          '¡Eliminado!',
          'La categoría ha sido eliminada.',
          'success'
        );
      }
    } catch (err) {
      Swal.fire(
        'Error',
        err.error || 'No se pudo eliminar la categoría',
        'error'
      );
    }
  };

  // Función para cerrar el modal
  const handleCloseModal = (refresh = false) => {
    setShowModal(false);
    if (refresh) {
      fetchCategories();
    }
  };

  // Función para generar un color aleatorio pero consistente basado en el nombre de la categoría
  const getCategoryColor = (name) => {
    const colors = [
      '#FF7A00', '#4CAF50', '#2196F3', '#9C27B0', '#E91E63',
      '#3F51B5', '#009688', '#FF5722', '#795548', '#607D8B'
    ];
    
    // Usar la suma de los códigos ASCII de los caracteres del nombre como semilla
    const seed = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colors[seed % colors.length];
  };

  // Renderizar estado de carga
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Cargando categorías...</p>
      </div>
    );
  }

  // Renderizar estado de error
  if (error) {
    return (
      <Alert variant="danger">
        {error}
      </Alert>
    );
  }

  return (
    <div className="categories-list">

      {/* Buscador */}
      <div className="mb-4">
        <InputGroup>
          <InputGroup.Text>
            <FontAwesomeIcon icon={faSearch} />
          </InputGroup.Text>
          <Form.Control
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar categorías..."
          />
        </InputGroup>
      </div>

      {/* Visualización de categorías en cards */}
      {filteredCategories.length > 0 ? (
        <Row xs={1} md={2} lg={3} className="g-4">
          {filteredCategories.map(category => (
            <Col key={category._id}>
              <Card className="category-card h-100">
                <Card.Header 
                  style={{ 
                    backgroundColor: getCategoryColor(category.name),
                    color: 'white'
                  }}
                >
                  <h5 className="mb-0">{category.name}</h5>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <Badge bg="light" text="dark" className="d-flex align-items-center mb-2">
                      <FontAwesomeIcon icon={faLink} className="me-1" />
                      <span className="text-truncate">{category.slug}</span>
                    </Badge>
                    
                    <Badge bg="light" text="dark" className="d-flex align-items-center">
                      <FontAwesomeIcon icon={faCalendarAlt} className="me-1" />
                      <span>
                        {new Date(category.createdAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </span>
                    </Badge>
                  </div>
                  
                  <Card.Text>
                    {category.description || 'Sin descripción'}
                  </Card.Text>
                </Card.Body>
                {(canUpdate || canDelete) && (
                  <Card.Footer className="d-flex justify-content-end">
                    {canUpdate && (
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-2 category-edit-btn"
                        onClick={() => handleEdit(category)}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                    )}
                    {canDelete && (
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDelete(category._id)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    )}
                  </Card.Footer>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Alert variant="info">
          No se encontraron categorías{searchTerm ? ' que coincidan con la búsqueda' : ''}.
        </Alert>
      )}

      <CategoryModal 
        show={showModal} 
        onHide={handleCloseModal} 
        category={currentCategory} 
      />
    </div>
  );
};

export default CategoriesList;