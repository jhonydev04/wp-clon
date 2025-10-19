import React, { useState, useEffect } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'wouter';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFacebookF,
  faTwitter,
  faInstagram,
  faLinkedinIn,
  faGithub
} from '@fortawesome/free-brands-svg-icons';
import {
  faEnvelope,
  faPhone,
  faMapMarkerAlt
} from '@fortawesome/free-solid-svg-icons';
import { getCategories } from '../../services/categoryService'; // Importar la función getCategories
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const responseData = await getCategories();
        // Try accessing the array from a 'data' property, or fall back to the whole response if it's the array
        const fetchedCategories = responseData.data || responseData;

        if (Array.isArray(fetchedCategories)) {
          setCategories(fetchedCategories);
        } else {
          console.error('La respuesta de la API no es un array válido de categorías:', responseData);
          setError('Error: Formato de datos de categorías incorrecto.');
        }
      } catch (err) {
        setError('Error al cargar las categorías.');
        console.error(err);
      }
    };

    fetchCategories();
  }, []);

  return (
    <footer className="footer-section">
      <Container>
        <Row className="footer-content">
          <Col lg={4} md={6} sm={12} className="footer-widget">
            <h3>WP Clon</h3>
            <p>
              Una plataforma moderna para la gestión de contenido web, inspirada en WordPress
              pero con tecnologías modernas como MongoDB, Express, React y Node.js.
            </p>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FontAwesomeIcon icon={faFacebookF} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FontAwesomeIcon icon={faTwitter} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FontAwesomeIcon icon={faInstagram} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FontAwesomeIcon icon={faLinkedinIn} />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FontAwesomeIcon icon={faGithub} />
              </a>
            </div>
          </Col>
          
          <Col lg={2} md={6} sm={6} className="footer-widget">
            <h4>Enlaces Rápidos</h4>
            <ul className="footer-links">
              <li><Link href="/">Inicio</Link></li>
              <li><Link href="/posts">Blog</Link></li>
              <li><Link href="/contact">Contacto</Link></li>
            </ul>
          </Col>
          
          {/* <Col lg={3} md={6} sm={6} className="footer-widget">
            <h4>Categorías</h4>
            <ul className="footer-links">
              {error ? (
                <li>{error}</li>
              ) : (
                // Asegurarse de que categories sea un array antes de llamar a map
                Array.isArray(categories) && categories.map((category) => (
                  <li key={category._id}><Link href={`/category/${category.slug}`}>{category.name}</Link></li>
                ))
              )}
            </ul>
          </Col> */}
          
          <Col lg={3} md={6} sm={12} className="footer-widget">
            <h4>Contacto</h4>
            <div className="contact-info">
              <p>
                <FontAwesomeIcon icon={faMapMarkerAlt} className="contact-icon" />
                C/ Corenllá de Llobregat 1, 29718 Almáchar, Málaga
              </p>
              <p>
                <FontAwesomeIcon icon={faPhone} className="contact-icon" />
                +34 952 51 95 60
              </p>
              <p>
                <FontAwesomeIcon icon={faEnvelope} className="contact-icon" />
                info@wpclon.com
              </p>
            </div>
          </Col>
        </Row>
        
        <Row>
          <Col md={12}>
            <div className="copyright-area">
              <p>&copy; {currentYear} WP Clon. Todos los derechos reservados.</p>
              <div className="footer-menu">
                <Link href="/privacy-policy">Política de Privacidad</Link>
                <Link href="/terms-of-service">Términos de Servicio</Link>
                <Link href="/cookies">Cookies</Link>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

// Exportar el componente envuelto en React.memo
export default React.memo(Footer);