import React, { useState, useEffect } from 'react'; // Importar useEffect
import { Form, Button, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCommentDots, faPaperPlane, faTimes, faEdit } from '@fortawesome/free-solid-svg-icons';
import commentService from '../../services/commentService';

// Recibe postId, parentCommentId (opcional), onCommentAdded, handleClose (opcional, para cerrar el modal/formulario de respuesta) y commentToEdit (opcional, para edición) como props
const CommentForm = ({ postId, parentCommentId, onCommentAdded, handleClose, commentToEdit }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Usar useEffect para inicializar el contenido si se está editando un comentario
  useEffect(() => {
    if (commentToEdit) {
      setContent(commentToEdit.content);
    } else {
      setContent(''); // Limpiar si no hay comentario a editar (para nuevos comentarios)
    }
  }, [commentToEdit]); // Dependencia en commentToEdit para reaccionar a cambios

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const commentData = {
      content,
    };

    try {
      let resultComment;
      if (commentToEdit) {
        // Lógica para actualizar comentario existente
        resultComment = await commentService.updateComment(commentToEdit._id, commentData);
        if (onCommentAdded) { // Reutilizamos onCommentAdded para notificar la actualización
          onCommentAdded(resultComment);
        }
      } else {
        // Lógica para añadir nuevo comentario
        if (parentCommentId) {
          commentData.parentCommentId = parentCommentId;
        }
        resultComment = await commentService.addComment(postId, commentData);
        if (onCommentAdded) {
          onCommentAdded(resultComment); // Notificar al padre con el nuevo comentario
        }
      }

      setContent(''); // Limpiar el formulario después de enviar
      if (handleClose) {
        handleClose(); // Cerrar el formulario si se proporciona handleClose
      }
    } catch (err) {
      setError('Error al procesar el comentario. Inténtalo de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Determinar si es un formulario de respuesta o el formulario principal en el modal
  const isReplyForm = !!parentCommentId; // Es un formulario de respuesta si tiene parentCommentId

  // Renderizar el formulario dentro de una Card solo si no es un formulario de respuesta (que se renderiza inline) y no está en un modal (handleClose presente)
  const renderFormContent = () => (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3" controlId="commentContent">
        <Form.Control
          as="textarea"
          rows={3}
          placeholder={isReplyForm ? 'Escribe tu respuesta...' : 'Escribe un comentario...'}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </Form.Group>
      {error && <p className="text-danger">{error}</p>}
    </Form>
  );

  // Renderizar los botones en orden inverso (Cancelar, Comentar)
  const renderButtons = () => (
    <div className="d-flex justify-content-end">
      {handleClose && (
        <Button variant="secondary" className="me-2" onClick={handleClose} disabled={loading}>
          <FontAwesomeIcon icon={faTimes} className="me-1" /> Cancelar
        </Button>
      )}
      <Button variant="primary" type="submit" disabled={loading || content.trim() === ''} onClick={handleSubmit}>
        <FontAwesomeIcon icon={commentToEdit ? faEdit : faPaperPlane} className="me-1" /> {loading ? 'Enviando...' : (commentToEdit ? 'Actualizar' : (isReplyForm ? 'Responder' : 'Comentar'))}
      </Button>
    </div>
  );

  // Si handleClose está presente, significa que se usa en un modal o como respuesta, no necesitamos la Card
  if (handleClose && !isReplyForm) {
    return (
      <>
        {renderFormContent()}
        {renderButtons()}
      </>
    );
  }

  // Si es un formulario de respuesta, renderizar sin Card
  if (isReplyForm) {
    return (
      <>
        {renderFormContent()}
        {renderButtons()}
      </>
    );
  }

  // Por defecto (formulario principal no modal), renderizar dentro de una Card con Footer
  return (
    <Card className="mb-3">
      <Card.Header>
        <Card.Title>
          <FontAwesomeIcon icon={faCommentDots} className="me-2" /> Añadir comentario
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {renderFormContent()}
      </Card.Body>
      <Card.Footer className="bg-white">
        {renderButtons()}
      </Card.Footer>
    </Card>
  );
};

export default CommentForm;