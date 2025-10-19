import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Spinner, Alert, Badge, Form, InputGroup, Pagination, Row, Col, Overlay, Tooltip } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faEye, faTags, faSearch, faFilter, faUser, faFolder, faCalendarAlt } from '@fortawesome/free-solid-svg-icons';
import { getPosts, deletePost } from '../../services/postService';
import { getCategories } from '../../services/categoryService'; // Importar servicio de categorías
import { getUsers } from '../../services/userService'; // Importar servicio de usuarios (autores)
import { useAuth } from '../../contexts/AuthContext';
import { checkPermission } from '../../utils/permissionUtils';
import Swal from 'sweetalert2';
import { useLocation } from 'wouter';
import './PostList.css';
import Avatar from '../Avatar/Avatar';
// Eliminar la importación incorrecta
// import '../../.env';

const PostList = ({ showAuthor = true, authorId = null, onEdit, onNew, onRefresh }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    author: '', // Añadir filtro por autor
    category: '', // Este estado guarda el ID de la categoría seleccionada
    status: ''
  });
  const [categories, setCategories] = useState([]); // Estado para categorías
  const [authors, setAuthors] = useState([]); // Estado para autores
  // Añadir el estado para controlar las categorías expandidas
  const [expandedCategories, setExpandedCategories] = useState({});
  // Añadir estados para el tooltip
  const [showTooltip, setShowTooltip] = useState({});
  // Añadir estados para el tooltip de etiquetas
  const [showTagTooltip, setShowTagTooltip] = useState({});
  
  const { currentUser } = useAuth();
  const [, setLocation] = useLocation();
  
  // Cargar posts al montar el componente y cuando cambian los filtros, la página o onRefresh
  useEffect(() => {
    fetchPosts();
  }, [page, authorId, onRefresh, filters]); // Añadir filters como dependencia
  
  // Cargar autores y categorías al montar el componente
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        // Obtener categorías
        const categoriesResponse = await getCategories();
        if (categoriesResponse.success) {
          setCategories(categoriesResponse.data);
        }

        // Obtener autores (usuarios)
        const usersResponse = await getUsers(); // Asumiendo que tienes un servicio getUsers
        if (usersResponse.success) {
          // Filtrar solo usuarios que pueden ser autores si es necesario, o usar todos
          setAuthors(usersResponse.data);
        }

      } catch (error) {
        console.error('Error al cargar datos para filtros:', error);
      }
    };

    fetchFilterData();
  }, []); // Se ejecuta solo una vez al montar

  // Función para cargar posts
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const apiFilters = {...filters}; // Copia el estado de filtros
      if (authorId) {
        apiFilters.author = authorId;
      }
      
      // Añadir término de búsqueda si existe (aunque no se usa en los dropdowns)
      if (searchTerm) {
        apiFilters.search = searchTerm;
      }
      
      const response = await getPosts(page, 10, apiFilters); // Pasa apiFilters (que incluye category) al servicio
      setPosts(response.data);
      setTotalPages(Math.ceil(response.total / 10));
      setError(null);
    } catch (err) {
      setError(err.error || 'Error al cargar los posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryBadgeClick = (e, postId) => {
    e.stopPropagation();
    setShowTooltip(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };
  
  // Manejar cambio de página
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };
  // Modificar cómo manejamos las referencias
  const categoryRefs = useRef({});
  // Añadir referencias para las etiquetas
  const tagRefs = useRef({});
  
  // Asegurarnos de que las referencias se inicialicen correctamente para cada post
  useEffect(() => {
    // Inicializar las referencias para cada post
    posts.forEach(post => {
      if (!categoryRefs.current[post._id]) {
        categoryRefs.current[post._id] = React.createRef();
      }
      // Inicializar referencias para etiquetas
      if (!tagRefs.current[post._id]) {
        tagRefs.current[post._id] = React.createRef();
      }
    });
  }, [posts]);
  
  // Manejar cambio en filtros
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value // Actualiza el estado 'category' con el ID seleccionado
    }));
    setPage(1); // Resetear a la primera página al cambiar filtros
  };
  
  const handleTagBadgeClick = (e, postId) => {
    e.stopPropagation();
    setShowTagTooltip(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };
  
  // Función para ver un post
  const handleView = (id) => {
    setLocation(`/posts/${id}`);
  };
  
  // Función para editar un post
  const handleEdit = (id) => {
    if (onEdit) {
      const post = posts.find(p => p._id === id);
      onEdit(post);
    } else {
      setLocation(`/posts/edit/${id}`);
    }
  };
  
  // Función para eliminar un post
  const handleDelete = async (id, title) => {
    try {
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: `¿Deseas eliminar el artículo "${title}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      });
      
      if (result.isConfirmed) {
        await deletePost(id);
        
        Swal.fire(
          '¡Eliminado!',
          'El artículo ha sido eliminado correctamente.',
          'success'
        );
        
        // Recargar la lista
        fetchPosts();
      }
    } catch (err) {
      Swal.fire(
        'Error',
        err.error || 'No se pudo eliminar el artículo',
        'error'
      );
    }
  };
  
  // Función para crear un nuevo post
  const handleCreate = () => {
    if (onNew) {
      onNew();
    } else {
      setLocation('/posts/new');
    }
  };
  
  // Renderizar paginación
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    
    return (
      <div className="d-flex justify-content-between align-items-center mt-4">
        <div>
          Mostrando página {page} de {totalPages}
        </div>
        <Pagination>
          <Pagination.First 
            onClick={() => handlePageChange(1)} 
            disabled={page === 1}
          />
          <Pagination.Prev 
            onClick={() => handlePageChange(Math.max(1, page - 1))} 
            disabled={page === 1}
          />
          
          {/* Mostrar páginas cercanas a la actual */}
          {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = idx + 1;
            } else if (page <= 3) {
              pageNum = idx + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + idx;
            } else {
              pageNum = page - 2 + idx;
            }
            
            return (
              <Pagination.Item
                key={pageNum}
                active={pageNum === page}
                onClick={() => handlePageChange(pageNum)}
              >
                {pageNum}
              </Pagination.Item>
            );
          })}
          
          <Pagination.Next 
            onClick={() => handlePageChange(Math.min(totalPages, page + 1))} 
            disabled={page === totalPages}
          />
          <Pagination.Last 
            onClick={() => handlePageChange(totalPages)} 
            disabled={page === totalPages}
          />
        </Pagination>
      </div>
    );
  };
  
  if (loading && page === 1) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Cargando artículos...</p>
      </div>
    );
  }
  
  return (
    <div className="post-list">
     
      {/* Filtros */}
      <div className="filters-container mb-4">
        <Row>
          {/* Filtro por Autor */}
          <Col md={4} className="mb-3 mb-md-0">
            <Form.Group>
              <Form.Label>Autor</Form.Label>
              <Form.Select
                name="author"
                value={filters.author}
                onChange={handleFilterChange}
              >
                <option value="">Todos los autores</option>
                {authors.map(author => (
                  <option key={author._id} value={author._id}>
                    {author.first_name} {author.last_name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          {/* Filtro por Categoría */}
          <Col md={4} className="mb-3 mb-md-0">
            <Form.Group>
              <Form.Label>Categoría</Form.Label>
              <Form.Select
                name="category" // El nombre 'category' coincide con el estado 'filters.category'
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">Todas las categorías</option>
                {categories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          {/* Filtro por Estado */}
          <Col md={4}>
            <Form.Group>
              <Form.Label>Estado</Form.Label>
              <Form.Select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">Todos los estados</option>
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>
      
      {error && (
        <Alert variant="danger">
          {error}
        </Alert>
      )}
      
      {!loading && posts.length === 0 ? (
        <Alert variant="info">
          No se encontraron artículos con los criterios seleccionados.
        </Alert>
      ) : (
        <>
          {/* Modificar para mostrar 2 posts por fila manteniendo el formato horizontal */}
          <Row className="horizontal-post-list">
            {posts.map((post) => (
              <Col md={4} className="mb-3" key={post._id}>
                <Card className="h-100 post-card">
                  <Row className="g-0 h-100">
                    <Col md={4} className="post-image-container">
                      {post.featuredImage && post.featuredImage !== 'post_default.jpg' ? (
                         <Card.Img 
                          src={`${process.env.REACT_APP_API_URL}/posts/${post.featuredImage}`} 
                          alt={post.title}
                          className="post-image"
                        />
                      ) : (
                        <Card.Img 
                          src={`${process.env.REACT_APP_API_URL}/posts/post_default.jpg`} 
                          alt={post.title}
                          className="post-image"
                        />
                      )}
                    </Col>
                    <Col md={8}>
                      <Card.Body>
                        <Card.Title>{post.title}</Card.Title>
                        <div className="post-excerpt">
                          {post.excerpt}
                        </div>
                      </Card.Body>
                    </Col>
                  </Row>
                  
                  <div className="post-meta-container">
                    <div className="post-categories-row">
                      <FontAwesomeIcon icon={faFolder} className="category-icon" />
                      {post.categories && post.categories.length > 0 ? (
                        <>
                          {post.categories.slice(0, 3).map(cat => (
                            <Badge bg="info" key={cat._id} className="category-badge">
                              {cat.name}
                            </Badge>
                          ))}
                          
                          {post.categories.length > 3 && (
                            <>
                              <Badge 
                                bg="secondary" 
                                className="category-badge-more" 
                                ref={el => categoryRefs.current[post._id] = el}
                                onClick={(e) => handleCategoryBadgeClick(e, post._id)}
                              >
                                +{post.categories.length - 3}
                              </Badge>
                              
                              <Overlay
                                target={categoryRefs.current[post._id]}
                                show={!!showTooltip[post._id]}
                                placement="top"
                                rootClose
                                onHide={() => {
                                  setShowTooltip(prev => ({
                                    ...prev,
                                    [post._id]: false
                                  }));
                                }}
                              >
                                <Tooltip 
                                  id={`tooltip-${post._id}`}
                                  className="white-tooltip"
                                >
                                  <div className="p-1">
                                    {post.categories.slice(3).map(cat => (
                                      <Badge bg="info" key={cat._id} className="me-1 mb-1">
                                        {cat.name}
                                      </Badge>
                                    ))}
                                  </div>
                                </Tooltip>
                              </Overlay>
                            </>
                          )}
                        </>
                      ) : (
                        <Badge bg="secondary">Sin categoría</Badge>
                      )}
                    </div>
                    
                    {/* Sección para mostrar las etiquetas */}
                    <div className="post-tags-row mt-2">
                      <FontAwesomeIcon icon={faTags} className="tag-icon" /> {/* Icono para etiquetas */}
                      {post.tags && post.tags.length > 0 ? (
                        <>
                          {post.tags.slice(0, 3).map(tag => (
                            <Badge bg='primary-orange' key={tag._id} className="tag-badge me-1">
                              {tag.name}
                            </Badge>
                          ))}
                          
                          {post.tags.length > 3 && (
                            <>
                              <Badge 
                                bg="secondary" 
                                className="tag-badge-more" 
                                ref={el => tagRefs.current[post._id] = el}
                                onClick={(e) => handleTagBadgeClick(e, post._id)}
                              >
                                +{post.tags.length - 3}
                              </Badge>
                              
                              <Overlay
                                target={tagRefs.current[post._id]}
                                show={!!showTagTooltip[post._id]}
                                placement="top"
                                rootClose
                                onHide={() => {
                                  setShowTagTooltip(prev => ({
                                    ...prev,
                                    [post._id]: false
                                  }));
                                }}
                              >
                                <Tooltip 
                                  id={`tag-tooltip-${post._id}`}
                                  className="white-tooltip"
                                >
                                  <div className="p-1">
                                    {post.tags.slice(3).map(tag => (
                                      <Badge bg="primary-orange" key={tag._id} className="tag-badge me-1 mb-1">
                                        {tag.name}
                                      </Badge>
                                    ))}
                                  </div>
                                </Tooltip>
                              </Overlay>
                            </>
                          )}
                        </>
                      ) : (
                        <Badge bg="secondary">Sin etiquetas</Badge>
                      )}
                    </div>

                    <div className="post-info-row">
                      <div className="post-date">
                        <FontAwesomeIcon icon={faCalendarAlt} className="date-icon" />
                        <span>
                          {new Date(post.createdAt).toLocaleDateString('es-ES', {
                            day: '2-digit', 
                            month: '2-digit', 
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      
                      <div className="post-status">
                        <Badge bg={post.status === 'published' ? 'success' : 'warning'} className="status-badge">
                          {post.status === 'published' ? 'Publicado' : 'Borrador'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <Card.Footer className="post-footer">
                    <div className="post-author">
                      {post.author && showAuthor && (
                        <>
                          {post.author.avatar ? (
                            // <img 
                            //   src={`${process.env.REACT_APP_API_URL}/avatars/${post.author.avatar}`} 
                            //   alt={`${post.author.first_name} ${post.author.last_name}`}
                            //   className="author-avatar"
                            // />
                            <Avatar
                              src={`${process.env.REACT_APP_API_URL}/avatars/${post.author.avatar}`}
                              size="xs"
                              style={{'marginRight': '5px'}}
                            />
                          ) : (
                            <div className="author-avatar-placeholder">
                              <FontAwesomeIcon icon={faUser} />
                            </div>
                          )}
                          <span>{post.author?.username || post.author?.first_name}</span>
                        </>
                      )}
                    </div>
                    
                    <div className="post-actions">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleView(post._id)}
                        title="Ver"
                        className="action-button"
                      >
                        <FontAwesomeIcon icon={faEye} />
                      </Button>
                      
                      {checkPermission(currentUser, 'post_update') && (
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(post._id)}
                          title="Editar"
                          className="action-button"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </Button>
                      )}
                      
                      {checkPermission(currentUser, 'post_delete') && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(post._id, post.title)}
                          title="Eliminar"
                          className="action-button"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      )}
                    </div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
          
          {renderPagination()}
        </>
      )}
    </div>
  );
};

export default PostList;



