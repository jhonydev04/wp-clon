import React, { useState } from 'react';
import { Card, Button, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faNewspaper, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { checkPermission } from '../../../utils/permissionUtils';
import PostList from '../../../components/Posts/PostList';
import PostForm from '../../../components/Posts/PostForm';
import './PostManagement.css';

const PostManagement = () => {
  const { currentUser } = useAuth();
  const [refreshList, setRefreshList] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [modalMode, setModalMode] = useState('create');
  
  // Verificar si el usuario tiene permiso para ver publicaciones
  const canViewPosts = checkPermission(currentUser, 'post_read');
  const canCreatePosts = checkPermission(currentUser, 'post_create');
  const canPublishPosts = checkPermission(currentUser, 'post_publish');

  // Función para abrir el modal de creación
  const handleCreatePost = () => {
    setSelectedPost(null);
    setModalMode('create');
    setShowModal(true);
  };

  // Función para abrir el modal de edición
  const handleEditPost = (post) => {
    setSelectedPost(post);
    setModalMode('edit');
    setShowModal(true);
  };

  // Función para cerrar el modal
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // Función para manejar el guardado del post
  const handleSavePost = () => {
    setShowModal(false);
    // Actualizar la lista de posts
    setRefreshList(prev => !prev);
  };

  // Si el usuario no tiene permisos, mostrar mensaje
  if (!canViewPosts) {
    return (
      <Card>
        <Card.Body className="text-center p-5">
          <h3>Acceso Denegado</h3>
          <p>No tienes permisos para acceder a la gestión de publicaciones.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h2 className="mb-0">
            <FontAwesomeIcon icon={faNewspaper} className="me-2" />
            Gestión de Publicaciones
          </h2>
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
        </Card.Header>
        <Card.Body>
          <PostList 
            onRefresh={refreshList} 
            onEdit={handleEditPost}
          />
        </Card.Body>
      </Card>

      {/* Modal para crear/editar posts */}
      <Modal 
        show={showModal} 
        onHide={handleCloseModal}
        size="lg"
        backdrop="static"
        keyboard={false}
        className="post-form-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FontAwesomeIcon icon={faNewspaper} className="me-2" />
            {modalMode === 'create' ? 'Crear Nueva Publicación' : 'Editar Publicación'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PostForm 
            post={selectedPost}
            mode={modalMode}
            onSave={handleSavePost}
            canPublish={canPublishPosts}
            isModal={true}
          />
        </Modal.Body>
      </Modal>
    </>
  );
};

export default PostManagement;