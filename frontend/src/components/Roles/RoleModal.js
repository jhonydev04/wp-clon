import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faTimes, faUserTag } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import './RoleModal.css';

const RoleModal = ({ show, onHide, role, onRoleUpdated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar datos del rol si estamos editando
  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name || '',
        description: role.description || ''
      });
    } else {
      // Resetear el formulario si estamos creando un nuevo rol
      setFormData({
        name: '',
        description: ''
      });
    }
  }, [role]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      
      if (role) {
        // Actualizar rol existente
        response = await axios.put(`http://localhost:5000/api/v1/roles/${role._id}`, formData);
      } else {
        // Crear nuevo rol
        response = await axios.post('http://localhost:5000/api/v1/roles', formData);
      }

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: role ? 'Rol actualizado' : 'Rol creado',
          text: role ? 'El rol ha sido actualizado correctamente' : 'El rol ha sido creado correctamente',
          confirmButtonColor: '#FF7A00',
          timer: 2000,
          timerProgressBar: true
        });
        
        // Notificar al componente padre
        onRoleUpdated();
        
        // Cerrar el modal
        onHide();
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
    <Modal show={show} onHide={onHide} centered className="role-modal">
      <Modal.Header closeButton>
        <Modal.Title>
          <FontAwesomeIcon icon={faUserTag} className="me-2" />
          {role ? 'Editar Rol' : 'Crear Nuevo Rol'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form.Group className="mb-3">
            <Form.Label>Nombre del Rol</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={role && ['superadmin', 'admin', 'editor', 'autor', 'subscriptor'].includes(role.name)}
              placeholder="Nombre del rol"
            />
            <Form.Text className="text-muted">
              El nombre debe ser único y no puede modificarse para roles predeterminados.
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
              required
              placeholder="Descripción del rol"
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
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

export default RoleModal;