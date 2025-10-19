import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, 
  faUser, 
  faPhone, 
  faPaperPlane, 
  faMapMarkerAlt,
  faBuilding
} from '@fortawesome/free-solid-svg-icons';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  
  const [validated, setValidated] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({
    show: false,
    type: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    
    setLoading(true);
    setValidated(true);
    
    // Simulamos el envío del formulario
    setTimeout(() => {
      setLoading(false);
      setSubmitStatus({
        show: true,
        type: 'success',
        message: '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.'
      });
      
      // Resetear el formulario
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      setValidated(false);
      
      // Ocultar el mensaje después de 5 segundos
      setTimeout(() => {
        setSubmitStatus({ show: false, type: '', message: '' });
      }, 5000);
    }, 1500);
  };

  return (
    <div className="contact-page">
      <div className="contact-header">
        <Container>
          <Row className="justify-content-center text-center">
            <Col md={8}>
              <h1 className="contact-title">Contacto</h1>
              <p className="contact-subtitle">
                ¿Tienes alguna pregunta o comentario? Estamos aquí para ayudarte.
                Completa el formulario y nos pondremos en contacto contigo lo antes posible.
              </p>
            </Col>
          </Row>
        </Container>
      </div>
      
      <Container fluid className="py-5">
        <Row className="justify-content-center">
          <Col xs={11} xxl={10}>
            <Row className="contact-row">
              <Col lg={4} className="mb-4 mb-lg-0">
                <div className="contact-form-container h-100">
                  <h2 className="section-title">Envíanos un mensaje</h2>
                  
                  {submitStatus.show && (
                    <Alert 
                      variant={submitStatus.type} 
                      onClose={() => setSubmitStatus({ show: false, type: '', message: '' })} 
                      dismissible
                    >
                      {submitStatus.message}
                    </Alert>
                  )}
                  
                  <Form noValidate validated={validated} onSubmit={handleSubmit} className="h-100 d-flex flex-column">
                    <div className="flex-grow-1">
                      <Form.Group className="mb-3">
                        <div className="input-with-icon-wrapper">
                          <FontAwesomeIcon icon={faUser} className="form-icon" />
                          <Form.Control
                            type="text"
                            placeholder="Nombre completo"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                          />
                          <Form.Control.Feedback type="invalid">
                            Por favor, introduce tu nombre.
                          </Form.Control.Feedback>
                        </div>
                      </Form.Group>
                    
                      <Form.Group className="mb-3">
                        <div className="input-with-icon-wrapper">
                          <FontAwesomeIcon icon={faEnvelope} className="form-icon" />
                          <Form.Control
                            type="email"
                            placeholder="Email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                          />
                          <Form.Control.Feedback type="invalid">
                            Por favor, introduce un email válido.
                          </Form.Control.Feedback>
                        </div>
                      </Form.Group>
                    
                      <Form.Group className="mb-3">
                        <div className="input-with-icon-wrapper">
                          <FontAwesomeIcon icon={faPhone} className="form-icon" />
                          <Form.Control
                            type="tel"
                            placeholder="Teléfono (opcional)"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </div>
                      </Form.Group>
                    
                      <Form.Group className="mb-3">
                        <div className="input-with-icon-wrapper">
                          <FontAwesomeIcon icon={faPaperPlane} className="form-icon" />
                          <Form.Control
                            type="text"
                            placeholder="Asunto"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            required
                          />
                          <Form.Control.Feedback type="invalid">
                            Por favor, introduce un asunto.
                          </Form.Control.Feedback>
                        </div>
                      </Form.Group>
                    
                      <Form.Group className="mb-4">
                        <Form.Control
                          as="textarea"
                          rows={4}
                          placeholder="Mensaje"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          required
                          className="contact-textarea"
                        />
                        <Form.Control.Feedback type="invalid">
                          Por favor, introduce tu mensaje.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                    
                    <Button 
                      variant="primary" 
                      type="submit" 
                      className="contact-submit-btn mt-auto" 
                      disabled={loading}
                    >
                      {loading ? 'Enviando...' : 'Enviar mensaje'}
                    </Button>
                  </Form>
                </div>
              </Col>
              
              <Col lg={4} className="mb-4 mb-lg-0">
                <div className="contact-info-container h-100">
                  <h2 className="section-title">Información de contacto</h2>
                  <p className="contact-info-text">
                    Puedes contactarnos directamente utilizando la siguiente información o a través del formulario.
                  </p>
                  
                  <div className="contact-info-item">
                    <div className="contact-info-icon">
                      <FontAwesomeIcon icon={faMapMarkerAlt} />
                    </div>
                    <div className="contact-info-content">
                      <p>C/ Cornlleá de Llobregat 1, Almáchar, CP 29718</p>
                    </div>
                  </div>
                  
                  <div className="contact-info-item">
                    <div className="contact-info-icon">
                      <FontAwesomeIcon icon={faPhone} />
                    </div>
                    <div className="contact-info-content">
                      <p>+34 952 51 95 60</p>
                    </div>
                  </div>
                  
                  <div className="contact-info-item">
                    <div className="contact-info-icon">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </div>
                    <div className="contact-info-content">
                      <p>info@wpclon.com</p>
                    </div>
                  </div>
                  
                  <div className="contact-info-item">
                    <div className="contact-info-icon">
                      <FontAwesomeIcon icon={faBuilding} />
                    </div>
                    <div className="contact-info-content">
                      <p>Lunes a Viernes: 9:00 - 18:00</p>
                      <p>Sábados y Domingos: Cerrado</p>
                    </div>
                  </div>
                </div>
              </Col>
              
              <Col lg={4}>
                <div className="contact-map-container h-100">
                  <h2 className="section-title">Nuestra ubicación</h2>
                  <div className="map-wrapper">
                    <iframe 
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2890.7056065853!2d-4.21948992469651!3d36.810521067118714!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd724341430ab09b%3A0x99113d9561ecf0df!2sC.%20Cornella%20de%20Llobregat%2C%201%2C%2029718%20Alm%C3%A1char%2C%20M%C3%A1laga!5e1!3m2!1ses!2ses!4v1745581464210!5m2!1ses!2ses" 
                      width="100%" 
                      height="100%" 
                      style={{ border: 0 }} 
                      allowFullScreen="" 
                      loading="lazy" 
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Mapa de ubicación"
                    ></iframe>
                  </div>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Contact;