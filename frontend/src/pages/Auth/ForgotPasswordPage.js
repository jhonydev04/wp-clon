import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import ForgotPassword from '../../components/Auth/ForgotPassword';
import { useLocation } from 'wouter';

const ForgotPasswordPage = () => {
  const [, setLocation] = useLocation();

  const handleClose = () => {
    // No hacemos nada al cerrar en la página dedicada
  };

  const showLogin = () => {
    setLocation('/login');
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <ForgotPassword 
            onClose={handleClose} 
            showLogin={showLogin} 
            isPage={true} 
          />
        </Col>
      </Row>
    </Container>
  );
};

export default ForgotPasswordPage;