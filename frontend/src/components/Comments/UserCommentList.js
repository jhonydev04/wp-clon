import React, { useState } from 'react';
import { Spinner, Alert, Card, Button, Modal } from 'react-bootstrap'; // Importar Modal
import moment from 'moment';
import 'moment/locale/es';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faFileAlt, faEdit, faTrash, faCommentDots } from '@fortawesome/free-solid-svg-icons';
import Avatar from '../Avatar/Avatar';
import { Link } from 'wouter';
import Swal from 'sweetalert2';
import commentService from '../../services/commentService'; // Importar commentService
import CommentForm from './CommentForm'; // Importar CommentForm
import './Comments.css';

moment.locale('es');

// Componente para mostrar los comentarios del usuario en su dashboard
const UserCommentList = ({ comments: initialComments, loading, error }) => {
  const [comments, setComments] = useState(initialComments); // Manejar comentarios como estado interno
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingComment, setEditingComment] = useState(null);

  // Actualizar el estado interno de los comentarios cuando cambian las props
  React.useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

  if (loading) {
    return <Spinner animation="border" role="status"><span className="visually-hidden">Cargando comentarios...</span></Spinner>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (!comments || comments.length === 0) {
    return <Alert variant="info">No has realizado ningún comentario todavía.</Alert>;
  }

  // Usar la URL base del backend desde variables de entorno
  const baseURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

  // Función para manejar la edición de un comentario
  const handleEditComment = (comment) => {
    setEditingComment(comment);
    setShowEditModal(true);
  };

  // Función para cerrar el modal de edición
  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingComment(null);
  };

  // Función que se llama después de que un comentario ha sido actualizado
  const handleCommentUpdated = (updatedComment) => {
    setComments(comments.map(c => c._id === updatedComment._id ? updatedComment : c));
    handleCloseEditModal();
    Swal.fire(
      '¡Actualizado!',
      'El comentario ha sido actualizado correctamente.',
      'success'
    );
  };

  // Función para manejar la eliminación de un comentario
  const handleDeleteComment = async (commentId) => {
    try {
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: '¿Deseas eliminar este comentario? Esta acción no se puede deshacer.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      });
      
      if (result.isConfirmed) {
        await commentService.deleteComment(commentId); // Llamada al servicio de eliminación
        setComments(comments.filter(comment => comment._id !== commentId)); // Actualizar la lista
        Swal.fire(
          '¡Eliminado!',
          'El comentario ha sido eliminado correctamente.',
          'success'
        );
      }
    } catch (err) {
      Swal.fire(
        'Error',
        'Error al eliminar el comentario: ' + (err.response?.data?.message || err.message),
        'error'
      );
    }
  };

  return (
    <div className="user-comments-list">
      {comments.map(comment => (
        <Card key={comment._id} className="mb-3 comment-card">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="comment-header d-flex align-items-center">
                {comment.author?.avatar ? (
                  <Avatar 
                    src={`${baseURL}/avatars/${comment.author.avatar}`} 
                    size='sm' 
                    style={{ marginRight: '10px' }}
                  />

                ) : (
                  <div
                    className="rounded-circle me-2 d-flex align-items-center justify-content-center bg-light"
                    style={{ width: '40px', height: '40px' }}
                  >
                    <FontAwesomeIcon icon={faUser} className="text-secondary" />
                  </div>
                )}
                <div>
                  <small className="text-muted">
                    {moment(comment.createdAt).fromNow()}
                  </small>
                </div>
              </div>
              {/* Enlace al post donde se hizo el comentario */}
              {comment.post && ( // Asegurarse de que comment.post existe
                <Link to={`/posts/${comment.post._id}`} className="post-link">
                  <FontAwesomeIcon icon={faFileAlt} className="me-1" />
                  {comment.post.title ? comment.post.title : 'Ver artículo'}
                </Link>
              )}
            </div>
            <div className="comment-content">
              {comment.content}
            </div>
            {/* Botones de acción para editar y borrar */}
            <div className="comment-actions mt-2 text-end">
              <Button 
                variant="outline-primary" 
                size="sm" 
                className="me-2 comment-edit-button"
                onClick={() => handleEditComment(comment)}
              >
                <FontAwesomeIcon icon={faEdit} />
              </Button>
              <Button 
                variant="outline-danger" 
                size="sm"
                className='comment-delete-button'
                onClick={() => handleDeleteComment(comment._id)}
              >
                <FontAwesomeIcon icon={faTrash} />
              </Button>
            </div>
            {/* Si el comentario es una respuesta, mostrar a quién se responde */}
            {comment.parentComment && ( // Asegurarse de que comment.parentComment existe
              <div className="reply-info mt-2">
                <small className="text-muted">
                  En respuesta a un comentario de {comment.parentComment.author?.first_name || 'Usuario'}
                </small>
              </div>
            )}
          </Card.Body>
        </Card>
      ))}

      {/* Modal de edición de comentario */}
      <Modal show={showEditModal} onHide={handleCloseEditModal} centered>
        <Modal.Header closeButton>
          <FontAwesomeIcon icon={faCommentDots} className="me-2" />
          <Modal.Title>Editar Comentario</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingComment && (
            <CommentForm 
              postId={editingComment.post._id} // Se necesita el postId para el CommentForm
              commentToEdit={editingComment} // Pasar el comentario a editar
              onCommentAdded={handleCommentUpdated} // Reutilizar para cuando se actualice
              handleClose={handleCloseEditModal}
            />
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default UserCommentList;