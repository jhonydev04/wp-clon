import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faEnvelope, 
  faIdCard, 
  faLock, 
  faEye, 
  faEyeSlash,
  faCalendarAlt,
  faUserPlus,
  faSave,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import RoleSelector from '../RoleSelector/RoleSelector';

const UserAddModal = ({ show, onHide, roles, onUserAdded }) => {
  // Encontrar el ID del rol "subscriptor"
  const subscriberRoleId = roles.find(role => role.name === 'subscriptor')?._id || '';
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    birthday: '',  // Cambiado de birth_date a birthday
    role: subscriberRoleId
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Resetear el formulario cuando se abre el modal
  useEffect(() => {
    if (show) {
      setFormData({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        birthday: '',  // Cambiado de birth_date a birthday
        role: subscriberRoleId // Establecer el rol de subscriptor por defecto
      });
      setShowPassword(false);
    }
  }, [show, subscriberRoleId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleRoleChange = (roleId) => {
    setFormData(prevState => ({
      ...prevState,
      role: roleId
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.role) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor, selecciona un rol para el usuario'
      });
      return;
    }
    
    // Formatear la fecha de nacimiento si es necesario
    const userData = {
      ...formData,
      // Si el backend espera un formato diferente, puedes convertirlo aquí
      // Por ejemplo: birth_date: formData.birth_date ? new Date(formData.birth_date).toISOString() : null
    };
    
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/v1/users', userData);
      
      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado',
          text: 'El usuario ha sido creado correctamente',
          timer: 2000,
          timerProgressBar: true
        });
        
        onHide();
        if (onUserAdded) onUserAdded();
      }
    } catch (error) {
      console.error('Error completo:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Error al crear el usuario',
        footer: `Código: ${error.response?.status || 'desconocido'}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          <FontAwesomeIcon icon={faUserPlus} className="me-2" />
          Añadir Nuevo Usuario
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faUser} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                placeholder="Nombre"
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faUser} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                placeholder="Apellidos"
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faIdCard} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Nombre de usuario"
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faEnvelope} />
              </InputGroup.Text>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Email"
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faCalendarAlt} />
              </InputGroup.Text>
              <Form.Control
                type="date"
                name="birthday"  // Cambiado de birth_date a birthday
                value={formData.birthday}  // Cambiado de birth_date a birthday
                onChange={handleChange}
                required
                placeholder="Fecha de nacimiento"
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faLock} />
              </InputGroup.Text>
              <Form.Control
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Contraseña"
              />
              <Button 
                variant="outline-secondary"
                onClick={() => setShowPassword(!showPassword)}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </Button>
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <RoleSelector 
              roles={roles} 
              selectedRoleId={formData.role} 
              onChange={handleRoleChange} 
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {loading ? 'Guardando...' : 'Guardar Usuario'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default UserAddModal;