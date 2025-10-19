import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getRole } from '../../services/roleService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './Profile.css';
import { Card, Row, Col, Badge, Button, Modal } from 'react-bootstrap';
import { 
  faUser, 
  faUserEdit, 
  faEnvelope,
  faKey, 
  faCalendarAlt,
  faCamera,
  faTrash,
  faShieldAlt,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import EditProfile from './EditProfile';
import ChangePassword from './ChangePassword';
import RoleBadge from '../common/RoleBadge';
import axios from 'axios';
import Swal from 'sweetalert2';
import { translatePermission } from '../../utils/permissionUtils';
import Avatar from '../Avatar/Avatar';


const ACTIONS_ES = {
  create: "Crear",
  read: "Ver",
  update: "Actualizar",
  delete: "Eliminar",
  manage: "Gestionar"
};

const CATEGORIES_ES = {
  user: "Usuarios",
  role: "Roles",
  post: "Publicaciones",
  comment: "Comentarios",
  category: "Categorías",
  tags: "Etiquetas",
  profile: "Perfil",
  dashboard: "Panel",
  settings: "Configuración",
  permission: "Permisos",
  otros: "Otros"
};

const Profile = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const [roleDetails, setRoleDetails] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  // Add these new state variables
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchRoleDetails = async () => {
      if (currentUser && currentUser.role && currentUser.role._id) {
        try {
          const response = await getRole(currentUser.role._id);
          setRoleDetails(response.data);
        } catch (error) {
          setRoleDetails(null);
        }
      }
    };
    fetchRoleDetails();
  }, [currentUser]);


  if (!currentUser) {
    return <div>Cargando perfil...</div>;
  }

  // Agrupar permisos por categoría (resource)
  let groupedPermissions = {};
  if (currentUser && currentUser.role && currentUser.role.permissions && currentUser.role.permissions.length > 0) {
    groupedPermissions = currentUser.role.permissions.reduce((acc, perm) => {
      // Extraer la categoría (resource) del nombre del permiso
      const [resource] = perm.split('_');
      const category = resource || 'otros';
      
      if (!acc[category]) acc[category] = [];
      acc[category].push(perm);
      return acc;
    }, {});
  }

  return (
    <div>
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="mb-0">
              <FontAwesomeIcon icon={faUser} className="me-2" />
              Mi perfil
            </h3>
          </div>
        </Card.Header>
        <Card.Body>
          <Row>
            {/* Columna izquierda - Datos del usuario */}
            <Col md={4}>
              <div className="profile-info-section">
                <div className="profile-avatar-container text-center mb-4 position-relative">
                <Avatar 
                    src={currentUser.avatar} 
                    alt="Avatar de usuario"
                    size="lg"
                    editable={true}
                    initials={`${currentUser.first_name?.charAt(0)}${currentUser.last_name?.charAt(0)}`}
                    onAvatarChange={(newAvatarUrl) => {
                      // Actualizar el usuario en el contexto de autenticación
                      updateCurrentUser({ 
                        ...currentUser, 
                        avatar: newAvatarUrl 
                      });
                      
                      // Establecer mensaje de éxito en el estado local
                      setSuccess("Avatar actualizado correctamente");
                    }}
                  />
                </div>
                <h4 className="text-center mb-3">
                  {currentUser.first_name} {currentUser.last_name}
                </h4>
                <p className="text-center">
                  <RoleBadge role={currentUser.role?.name || 'usuario'} />
                </p>
                
                <div className="user-contact-info">
                  <div className="d-flex align-items-center mb-2">
                    <div className="contact-icon-container">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </div>
                    <div className="contact-info-text">{currentUser.email}</div>
                  </div>
                  
                  {currentUser.birthday && (
                    <div className="d-flex align-items-center">
                      <div className="contact-icon-container">
                        <FontAwesomeIcon icon={faCalendarAlt} />
                      </div>
                      <div className="contact-info-text">
                        {new Date(currentUser.birthday).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 d-flex justify-content-center gap-2">
                  <Button 
                    variant="primary" 
                    onClick={() => setShowEditModal(true)}
                  >
                    <FontAwesomeIcon icon={faUserEdit} className="me-2" />
                    Editar Perfil
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => setShowPasswordModal(true)}
                  >
                    <FontAwesomeIcon icon={faKey} className="me-2" />
                    Cambiar Contraseña
                  </Button>
                </div>
              </div>
            </Col>
            
            {/* Columna derecha - Permisos del usuario */}
            <Col md={8}>
              <div className="permissions-section">
                <h4 className="mb-3">
                  <FontAwesomeIcon icon={faShieldAlt} className="me-2" />
                  Mis Permisos
                </h4>
                
                {Object.keys(groupedPermissions).length > 0 ? (
                  <Row>
                    {Object.entries(groupedPermissions).map(([category, permissions]) => (
                      <Col md={6} key={category} className="mb-3">
                        <Card className="permission-card h-100">
                          <Card.Header className="bg-secondary text-white">
                            {CATEGORIES_ES[category] || category.charAt(0).toUpperCase() + category.slice(1)}
                          </Card.Header>
                          <Card.Body>
                            <div className="permission-list">
                              {permissions.map((permission) => (
                                <div key={permission} className="d-flex align-items-center mb-2">
                                  <FontAwesomeIcon icon={faCheck} className="text-success me-2" />
                                  <span>{translatePermission(permission)}</span>
                                </div>
                              ))}
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                ) : (
                  <div className="text-center p-4 bg-light rounded">
                    <p className="mb-0">No tienes permisos asignados a tu rol.</p>
                  </div>
                )}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Modales */}
      <EditProfile 
        show={showEditModal} 
        onHide={() => setShowEditModal(false)} 
      />
      
      <ChangePassword 
        show={showPasswordModal} 
        onHide={() => setShowPasswordModal(false)} 
      />
    </div>
  );
};

export default Profile;