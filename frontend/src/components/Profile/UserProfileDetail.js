import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Badge, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faEnvelope, 
  faCalendarAlt,
  faShieldAlt,
  faUserEdit,
  faKey,
  faIdCard
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import RoleBadge from '../common/RoleBadge';
import './Profile.css';
import moment from 'moment';
import 'moment/locale/es';
import EditProfile from './EditProfile';
import ChangePassword from './ChangePassword';
import { translatePermission } from '../../utils/permissionUtils';
import Avatar from '../Avatar/Avatar';

moment.locale('es');

const UserProfileDetail = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setLoading(false);
    }
  }, [currentUser]);

  // Función para agrupar permisos por categoría
  const groupPermissionsByCategory = (permissions) => {
    const groups = {};
    
    if (!permissions || !Array.isArray(permissions)) return groups;
    
    permissions.forEach(permission => {
      const permName = permission.name || permission;
      // Extraer la categoría del nombre del permiso (antes del primer "_")
      const category = permName.split('_')[0];
      
      if (!groups[category]) {
        groups[category] = [];
      }
      
      groups[category].push(permName);
    });
    
    return groups;
  };

  // Nombres de categorías en español
  const CATEGORIES_ES = {
    user: "Usuarios",
    role: "Roles",
    post: "Publicaciones",
    comment: "Comentarios",
    category: "Categorías",
    categories: "Categorías",
    tags: "Etiquetas",
    profile: "Perfil",
    dashboard: "Panel",
    settings: "Configuración",
    permission: "Permisos",
    otros: "Otros"
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </Card.Body>
      </Card>
    );
  }

  if (!currentUser) {
    return (
      <Card>
        <Card.Body className="text-center p-5">
          <h3>Error</h3>
          <p>No se pudo cargar la información del usuario.</p>
        </Card.Body>
      </Card>
    );
  }

  // Agrupar permisos por categoría
  const groupedPermissions = groupPermissionsByCategory(
    currentUser.role?.permissions || []
  );

  return (
    <Card className="profile-card">
      <Card.Header className="bg-light text-dark">
        <h3 className="mb-0">
          <FontAwesomeIcon icon={faUser} className="me-2" />
          Mi Perfil
        </h3>
      </Card.Header>
      <Card.Body>
        <Row>
          {/* Primera columna - Avatar y nombre */}
          <Col md={3} className="text-center mb-4">
            <div className="profile-avatar-container mb-3">
              {currentUser.avatar ? (
                // <img 
                //   src={currentUser.avatar} 
                //   alt="Avatar de usuario" 
                //   className="profile-avatar"
                // />
                <Avatar
                  src={currentUser.avatar}
                  size="lg"
                  editable={true}
                  onAvatarChange={(newAvatarUrl) => {
                    // Actualizar el usuario en el contexto de autenticación
                    updateCurrentUser({ 
                      ...currentUser, 
                      avatar: newAvatarUrl 
                    });
                  }}
                />
              ) : (
                <div className="profile-avatar-placeholder">
                  {currentUser.first_name?.charAt(0) || ''}
                  {currentUser.last_name?.charAt(0) || ''}
                </div>
              )}
            </div>
            <h4>{currentUser.first_name} {currentUser.last_name}</h4>
          </Col>
          
          {/* Segunda columna - Información personal */}
          <Col md={4}>
            <div className="profile-details">
              <h4 className="border-bottom pb-2 mb-3">Información Personal</h4>
              
              <Row className="mb-3 align-items-center">
                <Col xs={2} className="text-end">
                  <FontAwesomeIcon icon={faUser} />
                </Col>
                <Col xs={10} className="text-start ps-0">
                  {currentUser.first_name} {currentUser.last_name}
                </Col>
              </Row>
              
              <Row className="mb-3 align-items-center">
                <Col xs={2} className="text-end">
                  <FontAwesomeIcon icon={faIdCard} />
                </Col>
                <Col xs={10} className="text-start ps-0">
                  {currentUser.username}
                </Col>
              </Row>
              
              <Row className="mb-3 align-items-center">
                <Col xs={2} className="text-end">
                  <FontAwesomeIcon icon={faEnvelope} />
                </Col>
                <Col xs={10} className="text-start ps-0">
                  {currentUser.email}
                </Col>
              </Row>
              
              {currentUser.birthday && (
                <Row className="mb-3 align-items-center">
                  <Col xs={2} className="text-end">
                    <FontAwesomeIcon icon={faCalendarAlt} />
                  </Col>
                  <Col xs={10} className="text-start ps-0">
                    {moment(currentUser.birthday).format('LL')}
                  </Col>
                </Row>
              )}
              
              <Row className="mb-3 align-items-center">
                <Col xs={2} className="text-end">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </Col>
                <Col xs={10} className="text-start ps-0">
                  <RoleBadge role={currentUser.role?.name || 'subscriptor'} />
                </Col>
              </Row>
            </div>
          </Col>
          
          {/* Tercera columna - Permisos agrupados por categoría */}
          <Col md={5}>
            <div className="permissions-details">
              <h4 className="border-bottom pb-2 mb-3">Permisos</h4>
              
              {Object.keys(groupedPermissions).length > 0 ? (
                <div className="permissions-container">
                  {Object.entries(groupedPermissions).map(([category, permissions]) => (
                    <div key={category} className="permission-category mb-3">
                      <h5 className="permission-category-title">
                        {CATEGORIES_ES[category] || category.charAt(0).toUpperCase() + category.slice(1)}
                      </h5>
                      <div>
                        {permissions.map((permission, index) => (
                          <Badge 
                            key={index} 
                            bg="secondary" 
                            className="me-2 mb-2 p-2"
                          >
                            {translatePermission(permission)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No tienes permisos asignados a tu rol.</p>
              )}
            </div>
          </Col>
        </Row>
      </Card.Body>

      {/* Nuevo Card.Footer con los botones alineados a la derecha */}
      <Card.Footer className="text-end">
        <Button 
          variant="primary" 
          size="sm"
          className="me-2"
          onClick={() => setShowEditModal(true)}
        >
          <FontAwesomeIcon icon={faUserEdit} className="me-2" />
          Editar Perfil
        </Button>
        <Button 
          variant="secondary" 
          size="sm"
          onClick={() => setShowPasswordModal(true)}
        >
          <FontAwesomeIcon icon={faKey} className="me-2" />
          Cambiar Contraseña
        </Button>
      </Card.Footer>

      {/* Modales para editar perfil y cambiar contraseña */}
      <EditProfile 
        show={showEditModal} 
        onHide={() => setShowEditModal(false)} 
      />
      
      <ChangePassword 
        show={showPasswordModal} 
        onHide={() => setShowPasswordModal(false)} 
      />
    </Card>
  );
};

export default UserProfileDetail;