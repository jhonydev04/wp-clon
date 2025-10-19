import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faTimes, faFolderOpen } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import './CategoryModal.css';

const CategoryModal = ({ show, onHide, category }) => {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar datos de la categoría si estamos editando
  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || ''
      });
    } else {
      // Resetear el formulario si estamos creando una nueva categoría
      setFormData({
        name: '',
        slug: '',
        description: ''
      });
    }
  }, [category, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Si estamos modificando el nombre, generar automáticamente el slug
    if (name === 'name') {
      const slug = value
        .toLowerCase()
        .replace(/[^\w\s]/gi, '')
        .replace(/\s+/g, '-');
      
      setFormData({
        ...formData,
        [name]: value,
        slug: slug
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      
      if (category) {
        // Actualizar categoría existente
        response = await axios.put(`http://localhost:5000/api/v1/categories/${category._id}`, formData);
      } else {
        // Crear nueva categoría
        response = await axios.post('http://localhost:5000/api/v1/categories', formData);
      }

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: category ? 'Categoría actualizada' : 'Categoría creada',
          text: category ? 'La categoría ha sido actualizada correctamente' : 'La categoría ha sido creada correctamente',
          confirmButtonColor: '#FF7A00',
          timer: 2000,
          timerProgressBar: true
        });
        
        // Notificar al componente padre
        onHide(true);
      }
    } catch (error) {
      setError(
        error.response?.data?.error || 
        'Ha ocurrido un error al procesar la solicitud'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={() => onHide(false)} centered className="category-modal">
      <Modal.Header closeButton>
        <Modal.Title>
          <FontAwesomeIcon icon={faFolderOpen} className="me-2" />
          {category ? 'Editar Categoría' : 'Crear Nueva Categoría'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form.Group className="mb-3">
            <Form.Label>Nombre de la Categoría</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Nombre de la categoría"
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Slug</Form.Label>
            <Form.Control
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              placeholder="slug-de-la-categoria"
            />
            <Form.Text className="text-muted">
              El slug se usa en las URLs y debe ser único.
            </Form.Text>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Descripción de la categoría"
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => onHide(false)}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            type="submit" 
            disabled={loading}
          >
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CategoryModal;