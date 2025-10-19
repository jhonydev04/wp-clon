import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, Badge } from 'react-bootstrap'; // Importar Badge
import { getPosts } from '../services/postService';
import { getCategories } from '../services/categoryService';
import Avatar from '../components/Avatar/Avatar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'wouter';

const AllPostsScreen = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [, navigate] = useLocation();

  const fetchPosts = async (categoryId = '') => {
    setLoading(true);
    setError(null);
    try {
      const filters = categoryId ? { category: categoryId } : {};
      const response = await getPosts(1, 10, filters);
      setPosts(response.data);
      setLoading(false);
    } catch (err) {
      setError('Error al cargar las publicaciones.');
      setLoading(false);
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPosts(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const responseData = await getCategories();
        const fetchedCategories = responseData.data || responseData;

        if (Array.isArray(fetchedCategories)) {
          setCategories(fetchedCategories);
        } else {
          console.error('La respuesta de la API de categorías no es un array válido:', responseData);
        }
      } catch (err) {
        console.error('Error al cargar las categorías:', err);
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId === selectedCategory ? '' : categoryId); // Toggle selection
  };

  return (
    <Container className="mt-5">
      <h1 className="mb-4">Todas las Publicaciones</h1>

      {/* Filtro por Categoría con Badges */}
      <Row className="mb-4">
        <Col>
          <h5>Filtrar por Categoría:</h5>
          <div className="d-flex flex-wrap gap-2">
            <Badge
              pill
              bg={selectedCategory === '' ? 'post-category-badge' : 'secondary'}
              onClick={() => handleCategoryClick('')}
              style={{ cursor: 'pointer', backgroundColor: '#FF7A00' || '#FF7A00' }}
            >
              Todas
            </Badge>
            {categories.map((category) => (
              <Badge
                key={category._id}
                pill
                bg={selectedCategory === category._id ? 'post-category-badge' : 'secondary'}
                onClick={() => handleCategoryClick(category._id)}
                style={{ cursor: 'pointer', backgroundColor: category.color || '#FF7A00' }} // Usar el color de la categoría o un color por defecto
              >
                {category.name}
              </Badge>
            ))}
          </div>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando publicaciones...</span>
          </Spinner>
        </div>
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : (
        <Row>
          {posts.map((post) => (
            <Col md={12} lg={12} className="mb-4" key={post._id}>
              <Card>
                <Card.Body style={{ position: 'relative' }}>
                  <div className='post-eye-icon'
                    onClick={() => navigate(`/posts/${post._id}`)}>
                    <FontAwesomeIcon icon={faEye} size="lg" />
                  </div>
                  <Row className="align-items-center">
                    {post.featuredImage && (
                      <Col xs={12} md={4} className="text-center">
                        <Card.Img
                          variant="top"
                          src={`${process.env.REACT_APP_API_URL}/posts/${post.featuredImage}`}
                          alt={post.title}
                          style={{
                            maxWidth: '100%',
                            height: '150px',
                            objectFit: 'cover',
                            display: 'block',
                            margin: '0 auto',
                            paddingBottom: '10px',
                          }}
                        />
                      </Col>
                    )}
                    <Col xs={12} md={post.featuredImage ? 8 : 12}>
                      <Card.Title style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '10px' }}>
                        {post.title}
                      </Card.Title>
                    </Col>
                  </Row>
                  <div className="post-content-container">
                    <div
                      className="post-content"
                      dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                  </div>
                  <div className="d-flex align-items-center justify-content-end">
                    {post.author && post.author.avatar && (
                      <Avatar
                        src={`${process.env.REACT_APP_API_URL}/avatars/${post.author.avatar}`}
                        alt={post.author.name}
                        size='sm'
                        style={{ marginRight: '10px' }}
                      />
                    )}
                    Por {post.author.first_name} {post.author.last_name} el{' '}
                    {new Date(post.createdAt).toLocaleDateString('es-ES', {day: '2-digit', month: '2-digit', year: 'numeric'})}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default AllPostsScreen;