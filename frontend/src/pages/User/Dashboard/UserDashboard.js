import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tab, Nav, Alert, Badge, Button, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faEdit,
  faFileAlt,
  faComments,
  faTachometerAlt,
  faCalendarAlt,
  faPlus
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import './UserDashboard.css';
import axios from 'axios';
import RoleBadge from '../../../components/common/RoleBadge';
import PostList from '../../../components/Posts/PostList';
import PostForm from '../../../components/Posts/PostForm';
import { checkPermission } from '../../../utils/permissionUtils';
import UserProfileDetail from '../../../components/Profile/UserProfileDetail';
import Avatar from '../../../components/Avatar/Avatar';
import UserCommentList from '../../../components/Comments/UserCommentList'; // Importar el nuevo componente
import commentService from '../../../services/commentService'; // Importar commentService

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    posts: 0,
    comments: 0,
    lastLogin: new Date()
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para el modal de posts
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [modalMode, setModalMode] = useState('create');
  const [refreshPostList, setRefreshPostList] = useState(false);

  // Estado para los comentarios del usuario
  const [userComments, setUserComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentsError, setCommentsError] = useState(null);

  // Verificar permisos del usuario
  const canCreatePosts = checkPermission(currentUser, 'post_create');
  const canPublishPosts = checkPermission(currentUser, 'post_publish');

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        setLoading(true);
        
        // Replace the mock data with actual API calls
        const postsResponse = await axios.get(`http://localhost:5000/api/v1/posts/user/${currentUser._id}`);
        const commentsResponse = await axios.get(`http://localhost:5000/api/v1/comments/user/${currentUser._id}`);
        
        setStats({
          posts: postsResponse.data.count || 0,
          comments: commentsResponse.data.count || 0,
          lastLogin: new Date()
        });
        setLoading(false);
      } catch (err) {
        setError('Error al cargar las estadísticas del usuario');
        setLoading(false);
      }
    };

    fetchUserStats();
  }, [currentUser]);

  // Nuevo useEffect para cargar los comentarios del usuario cuando la pestaña esté activa
  useEffect(() => {
    if (activeTab === 'comments' && currentUser) {
      const fetchUserComments = async () => {
        setLoadingComments(true);
        setCommentsError(null);
        try {
          // Llama a la nueva función del servicio
          const comments = await commentService.getUserComments();
          // Aquí podrías necesitar aplanar la estructura si el backend devuelve respuestas anidadas
          // Por simplicidad, asumimos que getUserComments devuelve una lista plana de comentarios principales del usuario
          setUserComments(comments);
        } catch (err) {
          setCommentsError('Error al cargar tus comentarios.');
          console.error('Error fetching user comments:', err);
        } finally {
          setLoadingComments(false);
        }
      };
      fetchUserComments();
    }
  }, [activeTab, currentUser]); // Dependencias en activeTab y currentUser

  const handleSelect = (key) => {
    setActiveTab(key);
  };

  const handleCreatePost = () => {
    setSelectedPost(null);
    setModalMode('create');
    setShowPostModal(true);
  };

  const handleEditPost = (post) => {
    setSelectedPost(post);
    setModalMode('edit');
    setShowPostModal(true);
  };

  const handleClosePostModal = () => {
    setShowPostModal(false);
    setSelectedPost(null);
  };

  const handleSavePost = () => {
    setShowPostModal(false);
    setRefreshPostList(prev => !prev);
  };

  const userRole = currentUser?.role?.name || 'subscriptor';

  return (
    <Container fluid className="py-4">
      <Card className="user-dashboard-card">
        <Card.Header>
          <h2>
            <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
            Mi Panel
          </h2>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3} className="mb-4 mb-md-0">
              <div className="user-profile-summary">
                <div className="profile-avatar-container text-center mb-4">
                  {currentUser?.avatar ? (
                    <Avatar 
                      size="lg" 
                      src={currentUser.avatar} 
                    />
                  ) : (
                    <div className="user-dashboard-avatar-placeholder">
                      {currentUser?.first_name?.charAt(0) || currentUser?.username?.charAt(0) || 'U'}
                    </div>
                  )}
                  <h4 className="mt-3">{currentUser?.first_name} {currentUser?.last_name}</h4>

                  <div className="d-flex justify-content-center">
                    <RoleBadge role={currentUser?.role || 'subscriptor'} />
                  </div>
                </div>

                <Nav variant="pills" className="flex-column user-dashboard-nav" activeKey={activeTab} onSelect={handleSelect}>
                  <Nav.Item>
                    <Nav.Link eventKey="overview">
                      <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
                      Resumen
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="profile">
                      <FontAwesomeIcon icon={faUser} className="me-2" />
                      Mi Perfil
                    </Nav.Link>
                  </Nav.Item>
                  {(userRole === 'editor' || userRole === 'autor') && (
                    <Nav.Item>
                      <Nav.Link eventKey="posts">
                        <FontAwesomeIcon icon={faFileAlt} className="me-2" />
                        Mis Artículos
                      </Nav.Link>
                    </Nav.Item>
                  )}
                  <Nav.Item>
                    <Nav.Link eventKey="comments">
                      <FontAwesomeIcon icon={faComments} className="me-2" />
                      Mis Comentarios
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </div>
            </Col>

            <Col md={9}>
              <Tab.Content>
                <Tab.Pane eventKey="overview" active={activeTab === 'overview'}>
                  <h3 className="mb-4">Resumen de Actividad</h3>

                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                      </div>
                    </div>
                  ) : error ? (
                    <Alert variant="danger">{error}</Alert>
                  ) : (
                    <>
                      <Row>
                        <Col md={4}>
                          <Card className="stat-card">
                            <Card.Body>
                              <div className="stat-icon">
                                <FontAwesomeIcon icon={faFileAlt} />
                              </div>
                              <h3 className="stat-number">{stats.posts}</h3>
                              <p className="stat-label">Artículos Publicados</p>
                            </Card.Body>
                          </Card>
                        </Col>
                        <Col md={4}>
                          <Card className="stat-card">
                            <Card.Body>
                              <div className="stat-icon">
                                <FontAwesomeIcon icon={faComments} />
                              </div>
                              <h3 className="stat-number">{stats.comments}</h3>
                              <p className="stat-label">Comentarios</p>
                            </Card.Body>
                          </Card>
                        </Col>
                        <Col md={4}>
                          <Card className="stat-card">
                            <Card.Body>
                              <div className="stat-icon">
                                <FontAwesomeIcon icon={faCalendarAlt} />
                              </div>
                              <p className="stat-date">
                                {stats.lastLogin.toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric'
                                })}
                              </p>
                              <p className="stat-label">Último Acceso</p>
                            </Card.Body>
                          </Card>
                        </Col>
                      </Row>

                      {/* <Card className="mt-4">
                        <Card.Header>Actividad Reciente</Card.Header>
                        <Card.Body>
                          <p className="text-muted text-center py-3">
                            No hay actividad reciente para mostrar.
                          </p>
                        </Card.Body>
                      </Card> */}
                    </>
                  )}
                </Tab.Pane>

                <Tab.Pane eventKey="profile" active={activeTab === 'profile'}>
                  {/* Aquí puedes incluir el componente Profile si lo deseas */}
                  <UserProfileDetail userId={currentUser._id} />
                </Tab.Pane>

                {(userRole === 'editor' || userRole === 'autor') && (
                  <Tab.Pane eventKey="posts" active={activeTab === 'posts'}>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h3 className="mb-0">Mis Artículos</h3>
                      {/* Mostrar botón "Nueva Publicación" si el usuario tiene permiso */}
                      {canCreatePosts && (
                        <Button
                          variant="success"
                          onClick={handleCreatePost}
                          className="d-flex align-items-center"
                        >
                          <FontAwesomeIcon icon={faPlus} className="me-2" />
                          Nueva Publicación
                        </Button>
                      )}
                    </div>
                    {/* Mostrar la lista de posts del usuario actual */}
                    {currentUser && (
                      <PostList
                        authorId={currentUser._id} // Pasar el ID del usuario actual
                        onRefresh={refreshPostList}
                        onEdit={handleEditPost} // Pasar la función de edición
                        showAuthor={false} // No mostrar la columna de autor en el panel del propio usuario
                      />
                    )}
                  </Tab.Pane>
                )}

                <Tab.Pane eventKey="comments" active={activeTab === 'comments'}>
                  <h3 className="mb-4">Mis Comentarios</h3>
                  <UserCommentList 
                    comments={userComments} 
                    loading={loadingComments} 
                    error={commentsError} 
                  />
                </Tab.Pane>
              </Tab.Content>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Modal para crear/editar posts */}
      <Modal
        show={showPostModal}
        onHide={handleClosePostModal}
        size="lg"
        backdrop="static"
        keyboard={false}
        className="post-form-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FontAwesomeIcon icon={faFileAlt} className="me-2" />
            {modalMode === 'create' ? 'Crear Nueva Publicación' : 'Editar Publicación'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PostForm
            post={selectedPost}
            mode={modalMode}
            onSave={handleSavePost}
            canPublish={canPublishPosts} // Pasar el permiso de publicación
            isModal={true}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default UserDashboard;