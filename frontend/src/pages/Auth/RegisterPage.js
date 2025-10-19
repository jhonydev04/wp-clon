import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import Register from '../../components/Auth/Register';
import { useLocation } from 'wouter';

const RegisterPage = () => {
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
          <Register onClose={handleClose} showLogin={showLogin} isPage={true} />
        </Col>
      </Row>
    </Container>
  );
};

export default RegisterPage;