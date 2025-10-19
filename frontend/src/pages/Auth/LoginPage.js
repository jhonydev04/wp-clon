import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import Login from '../../components/Auth/Login';
import { useLocation } from 'wouter';

const LoginPage = () => {
  const [, setLocation] = useLocation();

  const handleClose = () => {
    // No hacemos nada al cerrar en la página dedicada
  };

  const showRegister = () => {
    setLocation('/register');
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Login onClose={handleClose} showRegister={showRegister} isPage={true} />
        </Col>
      </Row>
    </Container>
  );
};

export default LoginPage;