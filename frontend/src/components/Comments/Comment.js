import React, { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import moment from 'moment';
import 'moment/locale/es';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faCommentDots } from '@fortawesome/free-solid-svg-icons';
import CommentForm from './CommentForm';
// Importar el archivo CSS (asegúrate de que existe y tiene estilos para .comment-card, .nested-comment, etc.)
import './Comments.css';
import Avatar from '../Avatar/Avatar';

moment.locale('es');

// Recibir comment, postId y onReplyAdded como props
const Comment = ({ comment, postId, onReplyAdded }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);

  const handleReplyAdded = (newReply) => {
    // Ocultar el formulario después de añadir la respuesta
    setShowReplyForm(false);
    // Notificar al componente padre (CommentList) que se ha añadido una respuesta
    // Esto probablemente activará una recarga de comentarios para mostrar la nueva respuesta
    if (onReplyAdded) {
      onReplyAdded(newReply); // Pasar la nueva respuesta para que el padre actualice la lista
    }
  };

  return (
    // Añadir una clase para identificar comentarios anidados si tienen parentComment
    <Card className={`mb-3 comment-card ${comment.parentComment ? 'nested-comment' : ''}`}>
      <Card.Body>
        <div className="comment-header d-flex align-items-center mb-2">
          {/* Mostrar el avatar del autor */}
          {comment.author?.avatar ? (
            // <img
            //   src={`${process.env.REACT_APP_API_URL}/avatars/${comment.author.avatar}`}
            //   alt={comment.author?.username || 'Usuario'}
            //   className="rounded-circle me-2"
            //   style={{ width: '40px', height: '40px', objectFit: 'cover' }}
            // />
            <Avatar 
              src={`${process.env.REACT_APP_API_URL}/avatars/${comment.author.avatar}`} 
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
            {/* Mostrar el nombre del autor */}
            <h6 className="mb-0 fw-bold">
              {comment.author ? `${comment.author.first_name} ${comment.author.last_name}` : 'Usuario anónimo'}
            </h6>
            <small className="text-muted">
              {moment(comment.createdAt).fromNow()}
            </small>
          </div>
        </div>
        <div className="comment-content">
          {comment.content}
        </div>
        {/* Botón para responder */}
        <Button
          variant="link"
          className="p-0 mt-2 comment-reply-button"
          onClick={() => setShowReplyForm(!showReplyForm)}
          title="Responder"
        >
          <FontAwesomeIcon icon={faCommentDots} /> Responder
        </Button>

        {/* Formulario de respuesta (condicional) */}
        {showReplyForm && (
          <div className="mt-3">
            <CommentForm
              postId={postId}
              parentCommentId={comment._id}
              onCommentAdded={handleReplyAdded}
              isReplyForm={true}
              handleClose={() => setShowReplyForm(false)}
            />
          </div>
        )}

        {/* Renderizar respuestas anidadas recursivamente */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="nested-comments mt-3">
            {comment.replies.map(reply => (
              <Comment
                key={reply._id}
                comment={reply}
                postId={postId}
                onReplyAdded={onReplyAdded}
              />
            ))}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default Comment;