import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faKey, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import './css/Auth.css';

const ForgotPassword = ({ onClose, showLogin, isPage = false }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      Swal.fire({
        icon: 'error',
        title: 'Campo requerido',
        text: 'Por favor, introduce tu dirección de email',
        confirmButtonColor: '#FF7A00'
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Aquí iría la lógica para enviar el email de recuperación
      console.log('Enviando email de recuperación a:', email);
      
      // Simulamos una respuesta exitosa
      setTimeout(() => {
        setLoading(false);
        
        // Mostrar alerta de éxito
        Swal.fire({
          icon: 'success',
          title: '¡Email enviado!',
          html: `Hemos enviado un email a <strong>${email}</strong> con instrucciones para restablecer tu contraseña.<br><br>Si no recibes el email en unos minutos, comprueba tu carpeta de spam.`,
          confirmButtonColor: '#FF7A00'
        });
      }, 1500);
      
    } catch (error) {
      setLoading(false);
      
      // Mostrar alerta de error
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al enviar el email de recuperación. Por favor, inténtalo de nuevo más tarde.',
        confirmButtonColor: '#FF7A00'
      });
    }
  };

  return (
    <div className={`auth-form-container ${isPage ? 'auth-page' : ''}`}>
      <h3 className="auth-title">
        <FontAwesomeIcon icon={faKey} className="me-2" />
        Recuperar Contraseña
      </h3>
      
      <p className="text-muted mb-4">
        Introduce tu dirección de email y te enviaremos un enlace para restablecer tu contraseña.
      </p>
      
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-4">
          <InputGroup>
            <InputGroup.Text className="input-icon-wrapper">
              <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
            </InputGroup.Text>
            <Form.Control
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-with-icon"
            />
          </InputGroup>
        </Form.Group>

        <Button 
          variant="primary" 
          type="submit" 
          className="w-100 auth-button" 
          disabled={loading}
        >
          {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
        </Button>
      </Form>
      
      <div className="auth-footer">
        <p>¿Recuerdas tu contraseña?</p>
        <Button 
          variant="link" 
          className="p-0 login-link" 
          onClick={showLogin}
        >
          Inicia sesión aquí
        </Button>
      </div>
    </div>
  );
};

export default ForgotPassword;