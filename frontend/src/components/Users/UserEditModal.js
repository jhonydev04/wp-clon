import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faCalendarAlt,
  faUserEdit,
  faEnvelope, 
  faIdCard, 
  faLock, 
  faEye, 
  faTimes,
  faSave,
  faEyeSlash,
  faBirthdayCake
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import RoleSelector from '../RoleSelector/RoleSelector';
import './UserEditModal.css';

const UserEditModal = ({ show, onHide, user, roles, onUserUpdated, loggedUserId }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    birthday: '',
    role: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCurrentUser, setIsCurrentUser] = useState(false);

  // Cargar datos del usuario cuando se abre el modal
  useEffect(() => {
    if (user && show) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        email: user.email || '',
        password: '',
        birthday: user.birthday ? new Date(user.birthday).toISOString().split('T')[0] : '',
        role: user.role?._id || user.role || ''
      });
      
      // Verificar si es el usuario actual
      setIsCurrentUser(user._id === loggedUserId);
      setShowPassword(false);
    }
  }, [user, show, loggedUserId]);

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
    
    setLoading(true);
    
    try {
      // Crear objeto con los datos a actualizar
      const updateData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        birthday: formData.birthday,
        role: formData.role
      };
      
      // Añadir contraseña solo si se ha proporcionado
      if (formData.password) {
        updateData.password = formData.password;
      }
      
      const response = await axios.put(`http://localhost:5000/api/v1/users/${user._id}`, updateData);
      
      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Usuario actualizado',
          text: 'El usuario ha sido actualizado correctamente',
          timer: 2000,
          timerProgressBar: true
        });
        
        onHide();
        if (onUserUpdated) onUserUpdated();
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Error al actualizar el usuario'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      centered
      dialogClassName="user-edit-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <FontAwesomeIcon icon={faUserEdit} className="me-2" />
          Editar Usuario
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
                name="birthday"
                value={formData.birthday}
                onChange={handleChange}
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
                placeholder="Nueva contraseña (opcional)"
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
            {isCurrentUser && (
              <Form.Text className="text-danger">
                Advertencia: Estás cambiando tu propio rol. Esto podría afectar tus permisos.
              </Form.Text>
            )}
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {loading ? 'Guardando...' : 'Actualizar Usuario'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default UserEditModal;