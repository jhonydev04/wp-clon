import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSignInAlt, 
  faEnvelope, 
  faLock, 
  faEye, 
  faEyeSlash 
} from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'wouter';
import Swal from 'sweetalert2';
import './css/Auth.css';
import { useAuth } from '../../contexts/AuthContext';

const Login = ({ onClose, showRegister, isPage = false }) => {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Asegúrate de que los nombres de los campos coincidan con lo que espera el backend
      const result = await login({
        email: formData.email,
        password: formData.password
      });
      
      if (result.success) {
        // Redireccionar según el rol del usuario
        const userRole = result.user?.role?.name || '';
        
        if (userRole === 'superadmin' || userRole === 'admin') {
          setLocation('/admin/dashboard');
        } else {
          setLocation('/dashboard');
        }
        
        // Cerrar el modal si estamos en modo modal
        if (!isPage) {
          onClose();
        }
      } else if (!result.success) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.error || 'Error al iniciar sesión'
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al iniciar sesión. Por favor, inténtalo de nuevo.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (isPage) {
      setLocation('/forgot-password');
    } else {
      // Si estamos en el modal, cerramos el modal y navegamos a la página
      onClose();
      setLocation('/forgot-password');
    }
  };

  return (
    <div className={`auth-form-container ${isPage ? 'auth-page' : ''}`}>
      <h3 className="auth-title">
        <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
        Iniciar Sesión
      </h3>
      
      <Form onSubmit={handleSubmit}>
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

        <Form.Group className="mb-3 text-end">
          <Button 
            variant="link" 
            className="p-0 forgot-password-link"
            onClick={handleForgotPassword}
          >
            ¿Olvidaste tu contraseña?
          </Button>
        </Form.Group>

        <Button 
          variant="primary" 
          type="submit" 
          className="w-100 auth-button" 
          disabled={loading}
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </Button>
      </Form>
      
      <div className="auth-footer">
        <p>¿No tienes una cuenta?</p>
        <Button 
          variant="link" 
          className="p-0 register-link" 
          onClick={showRegister}
        >
          Regístrate aquí
        </Button>
      </div>
    </div>
  );
};

export default Login;