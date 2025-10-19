import React, { useState, useEffect } from 'react';
import commentService from '../../services/commentService';
import Comment from './Comment';
import CommentForm from './CommentForm';
import { Spinner, Alert, Button, Modal } from 'react-bootstrap'; // Importar Button y Modal
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCommentDots } from '@fortawesome/free-solid-svg-icons';

// Recibe postId como prop
const CommentList = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false); // Estado para controlar el modal

  // Función para cargar comentarios
  const fetchComments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await commentService.getComments(postId);
      setComments(data);
    } catch (err) {
      setError('Error al cargar los comentarios.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar comentarios al montar el componente o cambiar postId
  useEffect(() => {
    if (postId) {
      fetchComments();
    }
  }, [postId]); // Dependencia en postId

  // Función para manejar la adición de un nuevo comentario o respuesta
  const handleCommentAdded = (newComment) => {
    // Después de añadir un comentario o respuesta, recargar la lista completa
    // para asegurar que las respuestas anidadas se muestren correctamente.
    fetchComments();
    setShowModal(false); // Cerrar el modal después de añadir el comentario principal
  };

  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  if (loading) {
    return <Spinner animation="border" role="status"><span className="visually-hidden">Cargando comentarios...</span></Spinner>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div className="comments-section mt-4">
      <h4>Comentarios ({comments.length})</h4>

      {/* Botón para abrir el modal del formulario de comentario */}
      <Button variant="primary" onClick={handleShowModal} className="mb-3">
      <FontAwesomeIcon icon={faCommentDots} />
        Añadir Comentario
      </Button>

      {/* Modal para el formulario de comentario */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FontAwesomeIcon icon={faCommentDots} className="me-2" /> Añadir Comentario
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Pasar las props necesarias al CommentForm */}
          <CommentForm
            postId={postId}
            onCommentAdded={handleCommentAdded}
            handleClose={handleCloseModal} // Pasar la función para cerrar el modal
          />
        </Modal.Body>
      </Modal>

      {/* Lista de comentarios de nivel superior */}
      {comments.length > 0 ? (
        comments.map(comment => (
          // Renderizar solo comentarios de nivel superior aquí (parentComment es null)
          // Las respuestas se renderizan recursivamente dentro del componente Comment
          <Comment
            key={comment._id}
            comment={comment}
            postId={postId}
            onReplyAdded={handleCommentAdded} // Pasar la función para manejar respuestas anidadas
          />
        ))
      ) : (
        <p>No hay comentarios aún. ¡Sé el primero en comentar!</p>
      )}
    </div>
  );
};

export default CommentList;