import React, { useState, useEffect } from 'react';
import { Table, Spinner, Alert, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import moment from 'moment';
import 'moment/locale/es';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faTrash, 
  faFileAlt, 
  faUser,
  faSort,
  faSortUp,
  faSortDown,
  faFilter,
  faEye
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'wouter';
import Swal from 'sweetalert2';
import commentService from '../../services/commentService';
import './Comments.css';
import Avatar from '../Avatar/Avatar'

moment.locale('es');

const AdminCommentList = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filteredComments, setFilteredComments] = useState([]);

  // Cargar todos los comentarios
  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      try {
        const data = await commentService.getAllComments();
        setComments(data);
        setFilteredComments(data);
      } catch (err) {
        setError('Error al cargar los comentarios: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, []);

  // Filtrar comentarios cuando cambia el término de búsqueda
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredComments(comments);
      return;
    }

    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = comments.filter(comment => {
      const contentMatch = comment.content.toLowerCase().includes(lowercasedFilter);
      const authorMatch = comment.author && 
        `${comment.author.first_name} ${comment.author.last_name}`.toLowerCase().includes(lowercasedFilter);
      const postMatch = comment.post && comment.post.title && 
        comment.post.title.toLowerCase().includes(lowercasedFilter);
      
      return contentMatch || authorMatch || postMatch;
    });

    setFilteredComments(filtered);
  }, [searchTerm, comments]);

  // Ordenar comentarios
  const handleSort = (field) => {
    const newDirection = 
      field === sortField && sortDirection === 'asc' ? 'desc' : 'asc';
    
    setSortField(field);
    setSortDirection(newDirection);

    const sorted = [...filteredComments].sort((a, b) => {
      let valueA, valueB;

      if (field === 'author') {
        valueA = a.author ? `${a.author.first_name} ${a.author.last_name}` : '';
        valueB = b.author ? `${b.author.first_name} ${b.author.last_name}` : '';
      } else if (field === 'post') {
        valueA = a.post ? a.post.title : '';
        valueB = b.post ? b.post.title : '';
      } else if (field === 'content') {
        valueA = a.content;
        valueB = b.content;
      } else if (field === 'createdAt') {
        valueA = new Date(a.createdAt);
        valueB = new Date(b.createdAt);
      }

      if (valueA < valueB) return newDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return newDirection === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredComments(sorted);
  };

  // Renderizar icono de ordenamiento
  const renderSortIcon = (field) => {
    if (field !== sortField) return <FontAwesomeIcon icon={faSort} className="text-muted" />;
    return sortDirection === 'asc' 
      ? <FontAwesomeIcon icon={faSortUp} className="text-primary" />
      : <FontAwesomeIcon icon={faSortDown} className="text-primary" />;
  };

  // Eliminar un comentario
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
        // Implementar la función deleteComment en commentService
        await commentService.deleteComment(commentId);
        
        // Mostrar mensaje de éxito
        Swal.fire(
          '¡Eliminado!',
          'El comentario ha sido eliminado correctamente.',
          'success'
        );
        
        // Actualizar la lista de comentarios
        setComments(comments.filter(comment => comment._id !== commentId));
        setFilteredComments(filteredComments.filter(comment => comment._id !== commentId));
      }
    } catch (err) {
      // Mostrar mensaje de error
      Swal.fire(
        'Error',
        'Error al eliminar el comentario: ' + err.message,
        'error'
      );
      setError('Error al eliminar el comentario: ' + err.message);
    }
  };

  if (loading) {
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Gestión de Comentarios</h5>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando comentarios...</span>
          </Spinner>
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Gestión de Comentarios</h5>
        </Card.Header>
        <Card.Body>
          <Alert variant="danger">{error}</Alert>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <InputGroup className="mb-3">
          <InputGroup.Text>
            <FontAwesomeIcon icon={faSearch} />
          </InputGroup.Text>
          <Form.Control
            placeholder="Buscar por contenido, autor o artículo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>
      </div>
        <div className="table-responsive">
          <Table striped hover className="comment-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('author')} style={{ cursor: 'pointer' }}>
                  <FontAwesomeIcon icon={faUser} className="me-1" /> 
                  Autor {renderSortIcon('author')}
                </th>
                <th onClick={() => handleSort('post')} style={{ cursor: 'pointer' }}>
                  <FontAwesomeIcon icon={faFileAlt} className="me-1" /> 
                  Artículo {renderSortIcon('post')}
                </th>
                <th onClick={() => handleSort('content')} style={{ cursor: 'pointer' }}>
                  Contenido {renderSortIcon('content')}
                </th>
                <th onClick={() => handleSort('createdAt')} style={{ cursor: 'pointer' }}>
                  Fecha {renderSortIcon('createdAt')}
                </th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredComments.length > 0 ? (
                filteredComments.map(comment => (
                  <tr key={comment._id}>
                    <td>
                      {comment.author ? (
                        <div className="d-flex align-items-center">
                          {/* <img 
                            src={`http://localhost:5000/avatars/${comment.author.avatar}` || `${process.env.REACT_APP_BACKEND_URL}/avatars/default-avatar.png`} 
                            alt="Avatar" 
                            className="user-avatar-small me-2" 
                          /> */}
                          <Avatar
                            src={`http://localhost:5000/avatars/${comment.author.avatar}`}
                            size="sm"
                            style={{'margin-right': '10px'}}
                          />
                          <span>{comment.author.first_name} {comment.author.last_name}</span>
                        </div>
                      ) : (
                        <span className="text-muted">Usuario eliminado</span>
                      )}
                    </td>
                    <td>
                      {comment.post ? (
                        <Link href={`/posts/${comment.post._id}`} className="text-decoration-none">
                          {comment.post.title || 'Artículo sin título'}
                        </Link>
                      ) : (
                        <span className="text-muted">Artículo eliminado</span>
                      )}
                    </td>
                    <td>
                      <div className="comment-content-preview">
                        {comment.content.length > 100 
                          ? `${comment.content.substring(0, 100)}...` 
                          : comment.content}
                      </div>
                    </td>
                    <td>
                      {moment(comment.createdAt).format('DD/MM/YYYY HH:mm')}
                    </td>
                    <td>
                      {comment.post && (
                        <Link href={`/posts/${comment.post._id}`} className="btn btn-sm btn-outline-primary me-1">
                          <FontAwesomeIcon icon={faEye} />
                        </Link>
                      )}
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteComment(comment._id)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                  </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-3">
                    No se encontraron comentarios que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </>
  );
};

export default AdminCommentList;