import React from 'react';
import { Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComments } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { AdminCommentList } from '../../../components/Comments';
import './CommentManagement.css';

const CommentManagement = () => {
  const { currentUser } = useAuth();

  return (
    <Card>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h2 className="mb-0">
          <FontAwesomeIcon icon={faComments} className="me-2" />
          Gestión de Comentarios
        </h2>
      </Card.Header>
      <Card.Body>
        <AdminCommentList />
      </Card.Body>
    </Card>
    // <div className="comment-management">
    //   <h2 className="admin-title mb-4">
    //     <FontAwesomeIcon icon={faComments} className="me-2" />
    //     Gestión de Comentarios
    //   </h2>
    //   <p className="admin-subtitle mb-4">
    //     Administra todos los comentarios de los usuarios en la plataforma.
    //   </p>
      
    //   <AdminCommentList />
    // </div>
  );
};

export default CommentManagement;