import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import { createPermission, updatePermission } from '../../services/permissionService';
import Swal from 'sweetalert2';

const PermissionModal = ({ show, onHide, permission }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    resource: '',
    action: 'read'
  });
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState(false);

  // Actualizar el formulario cuando se edita un permiso existente
  useEffect(() => {
    if (permission) {
      setFormData({
        name: permission.name || '',
        description: permission.description || '',
        resource: permission.resource || '',
        action: permission.action || 'read'
      });
    } else {
      // Resetear el formulario para crear un nuevo permiso
      setFormData({
        name: '',
        description: '',
        resource: '',
        action: 'read'
      });
    }
    setValidated(false);
  }, [permission, show]);

  // Manejar cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Manejar el envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      setLoading(true);
      
      if (permission) {
        // Actualizar permiso existente
        await updatePermission(permission._id, formData);
        Swal.fire({
          title: '¡Actualizado!',
          text: 'El permiso ha sido actualizado correctamente',
          icon: 'success',
          confirmButtonColor: '#FF7A00'
        });
      } else {
        // Crear nuevo permiso
        await createPermission(formData);
        Swal.fire({
          title: '¡Creado!',
          text: 'El permiso ha sido creado correctamente',
          icon: 'success',
          confirmButtonColor: '#FF7A00'
        });
      }
      
      onHide(true); // Cerrar modal y refrescar la lista
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: error.error || 'Ha ocurrido un error al procesar el permiso',
        icon: 'error',
        confirmButtonColor: '#FF7A00'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={() => onHide(false)} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          {permission ? 'Editar Permiso' : 'Crear Nuevo Permiso'}
        </Modal.Title>
      </Modal.Header>
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nombre</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Ej: post_create"
            />
            <Form.Control.Feedback type="invalid">
              Por favor ingrese un nombre para el permiso.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Ej: Crear artículos"
            />
            <Form.Control.Feedback type="invalid">
              Por favor ingrese una descripción.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Recurso</Form.Label>
            <Form.Control
              type="text"
              name="resource"
              value={formData.resource}
              onChange={handleChange}
              required
              placeholder="Ej: posts"
            />
            <Form.Control.Feedback type="invalid">
              Por favor ingrese un recurso.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Acción</Form.Label>
            <Form.Select
              name="action"
              value={formData.action}
              onChange={handleChange}
              required
            >
              <option value="create">Crear</option>
              <option value="read">Leer</option>
              <option value="update">Actualizar</option>
              <option value="delete">Eliminar</option>
              <option value="manage">Gestionar</option>
              <option value="*">Todos (*)</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => onHide(false)}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Guardando...
              </>
            ) : (
              'Guardar'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PermissionModal;