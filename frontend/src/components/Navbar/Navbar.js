import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSignInAlt, 
  faHome, 
  faBlog, 
  faEnvelope, 
  faSignOutAlt,
  faTachometerAlt,
} from '@fortawesome/free-solid-svg-icons';
import AuthDropdown from '../Auth/AuthDropdown';
import './Navbar.css';
import Avatar from '../Avatar/Avatar';

const NavbarComponent = () => {
  const [location] = useLocation();
  const [expanded, setExpanded] = useState(false);
  const [showAuthDropdown, setShowAuthDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const loginButtonRef = useRef(null);
  const { isAuthenticated, currentUser, logout } = useAuth();

  const handleLoginClick = (e) => {
    e.preventDefault();
    
    // Obtener la posición del botón para colocar el dropdown
    if (loginButtonRef.current) {
      const rect = loginButtonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.right - 350, // Ancho del dropdown
      });
    }
    
    setShowAuthDropdown(!showAuthDropdown);
  };

  const handleLogout = () => {
    logout(); // Función de AuthContext
    
    // Redirección a la página principal
    window.location.href = '/'; 
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" expanded={expanded} className="navbar-custom">
      <Container>
        <Navbar.Brand as={Link} href="/" className="brand">
          <img 
            src="/logo.png" 
            alt="WP Clon Logo" 
            className="d-inline-block align-top logo-img"
          />
        </Navbar.Brand>
        <Navbar.Toggle 
          aria-controls="basic-navbar-nav" 
          onClick={() => setExpanded(expanded ? false : "expanded")}
        />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link 
              as={Link} 
              href="/" 
              active={location === '/'} 
              onClick={() => setExpanded(false)}
              className="nav-link-custom"
            >
              <FontAwesomeIcon icon={faHome} className="me-1" /> Inicio
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              href="/posts" 
              active={location === '/posts'}
              onClick={() => setExpanded(false)}
              className="nav-link-custom"
            >
              <FontAwesomeIcon icon={faBlog} className="me-1" /> Blog
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              href="/contact" 
              active={location === '/contact'} 
              onClick={() => setExpanded(false)}
              className="nav-link-custom"
            >
              <FontAwesomeIcon icon={faEnvelope} className="me-1" /> Contacto
            </Nav.Link>
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <>
                <Dropdown>
                  <Dropdown.Toggle variant="link" id="dropdown-user" className="user-dropdown-toggle p-0">
                    <div className="d-flex align-items-center me-3">
                      {currentUser?.avatar ? (
                        // <img 
                        //   src={currentUser.avatar} 
                        //   alt={`Avatar de ${currentUser.first_name || currentUser.username}`} 
                        //   className="user-avatar me-2"
                        //   style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                        // />
                        <Avatar
                          src={currentUser.avatar}
                          alt={`Avatar de ${currentUser.first_name || currentUser.username}`}
                          size="xs"
                          style={{'marginRight': '10px'}}
                          editable={false}
                        />
                      ) : (
                        <div 
                          className="user-avatar-placeholder me-2"
                          style={{ 
                            width: '30px', 
                            height: '30px', 
                            borderRadius: '50%', 
                            backgroundColor: '#FF7A00',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}
                        >
                          {currentUser?.first_name?.charAt(0) || currentUser?.username?.charAt(0) || 'U'}
                        </div>
                      )}
                      <span className="text-light">
                        {currentUser?.first_name || currentUser?.username || 'Usuario'}
                      </span>
                    </div>
                  </Dropdown.Toggle>

                  <Dropdown.Menu className="user-dropdown-menu">
                    {currentUser && (
                      <Dropdown.Item 
                        as={Link} 
                        to={currentUser.role && (currentUser.role.name === 'superadmin' || currentUser.role.name === 'admin') 
                          ? '/admin/dashboard' 
                          : '/dashboard'}
                        className="dropdown-item"
                      >
                        <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
                        {currentUser.role && (currentUser.role.name === 'superadmin' || currentUser.role.name === 'admin') 
                          ? 'Panel de Administración' 
                          : 'Mi Panel'}
                      </Dropdown.Item>
                    )}
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={handleLogout}>
                      <FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Cerrar Sesión
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </>
            ) : (
              <Button 
                ref={loginButtonRef}
                onClick={handleLoginClick}
                variant="primary" 
                className="me-2 auth-button"
              >
                <FontAwesomeIcon icon={faSignInAlt} className="me-1" /> Iniciar Sesión
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
      
      {/* Bocadillo flotante de autenticación - solo mostrar si no está autenticado */}
      {!isAuthenticated && (
        <AuthDropdown 
          isOpen={showAuthDropdown} 
          onClose={() => setShowAuthDropdown(false)}
          position={dropdownPosition}
        />
      )}
    </Navbar>
  );
};

// Exportar el componente sin envolver en React.memo
export default NavbarComponent;
