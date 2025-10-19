import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUserPlus, 
  faUser, 
  faEnvelope, 
  faLock, 
  faCalendarAlt, 
  faEye, 
  faEyeSlash,
  faIdCard
} from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import axios from 'axios';
import './css/Auth.css';
import TermsAndConditions from './TermsAndConditions'; // Importa el nuevo componente

const Register = ({ onClose, showLogin, isPage = false }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    birthday: ''
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false); // Estado para controlar el modal

  // Funciones para abrir y cerrar el modal
  const handleShowTermsModal = () => setShowTermsModal(true);
  const handleCloseTermsModal = () => setShowTermsModal(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (formData.password !== formData.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Error de validación',
        text: 'Las contraseñas no coinciden',
        confirmButtonColor: '#FF7A00'
      });
      return;
    }
    
    if (formData.password.length < 6) {
      Swal.fire({
        icon: 'error',
        title: 'Error de validación',
        text: 'La contraseña debe tener al menos 6 caracteres',
        confirmButtonColor: '#FF7A00'
      });
      return;
    }
    
    setLoading(true);
    
    // Crear objeto con el formato correcto para el backend
    const userData = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      username: formData.username,
      email: formData.email,
      password: formData.password,
      birthday: formData.birthday
      // No enviamos confirmPassword ya que el backend no lo espera
    };
    
    try {
      // Conexión real con el backend - URL CORREGIDA y datos formateados
      const response = await axios.post('http://localhost:5000/api/v1/auth/register', userData);
      
      setLoading(false);
      
      if (response.data.success) {
        // Mostrar alerta de éxito
        Swal.fire({
          icon: 'success',
          title: '¡Registro completado!',
          text: 'Tu cuenta ha sido creada correctamente',
          confirmButtonColor: '#FF7A00',
          timer: 2000,
          timerProgressBar: true
        }).then(() => {
          // Redirigir o cerrar modal según necesidad
          if (!isPage) {
            onClose();
          }
        });
      } else {
        // Mostrar mensaje de error del servidor
        Swal.fire({
          icon: 'error',
          title: 'Error al registrar',
          text: response.data.message || 'Ha ocurrido un error al crear tu cuenta.',
          confirmButtonColor: '#FF7A00'
        });
      }
    } catch (error) {
      setLoading(false);
  
      console.error('Error details:', error.response?.data);
      
      let errorMessage = 'Ha ocurrido un error al crear tu cuenta. Por favor, inténtalo de nuevo más tarde.';
      
      // Verificar si es un error de duplicado
      if (error.response?.data?.error === 'Valor duplicado ingresado') {
        errorMessage = 'El nombre de usuario o correo electrónico ya está en uso. Por favor, utiliza otro.';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      // Mostrar alerta de error con mensaje más específico
      Swal.fire({
        icon: 'error',
        title: 'Error al registrar',
        text: errorMessage,
        confirmButtonColor: '#FF7A00'
      });
    }
  };

  return (
    <div className={`auth-form-container ${isPage ? 'auth-page' : ''}`}>
      <h3 className="auth-title">
        <FontAwesomeIcon icon={faUserPlus} className="me-2" />
        Crear Cuenta
      </h3>
      
      <Form onSubmit={handleSubmit}>
        {/* Nombre - Campo individual */}
        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faUser} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="text"
              name="firstName"
              placeholder="Nombre"
              value={formData.firstName}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        {/* Apellidos - Campo individual */}
        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faUser} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="text"
              name="lastName"
              placeholder="Apellidos"
              value={formData.lastName}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faIdCard} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="text"
              name="username"
              placeholder="Nombre de usuario"
              value={formData.username}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faCalendarAlt} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="date"
              name="birthday"
              value={formData.birthday}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        {/* Contraseña - Campo individual */}
        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faLock} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Contraseña"
              value={formData.password}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
            <Button 
              variant="outline-secondary"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
            </Button>
          </InputGroup>
        </Form.Group>

        {/* Confirmar Contraseña - Campo individual */}
        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faLock} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirmar contraseña"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="input-with-icon"
            />
            <Button 
              variant="outline-secondary"
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <FontAwesomeIcon icon={showConfirmPassword ? faEye : faEyeSlash} />
            </Button>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Check
            type="checkbox"
            label={
              <>
                Acepto los{' '}
                <span
                  className="terms-link"
                  onClick={handleShowTermsModal}
                  style={{ cursor: 'pointer', textDecoration: 'underline', color: 'blue' }} // Estilo simple para que parezca un enlace
                >
                  términos y condiciones
                </span>
              </>
            }
          />
        </Form.Group>

        <Button
          variant="primary"
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading ? 'Registrando...' : 'Registrarse'}
        </Button>
      </Form>

      {/* Renderiza el componente del modal */}
      <TermsAndConditions
        show={showTermsModal}
        handleClose={handleCloseTermsModal}
      />
    </div>
  );
};

export default Register;