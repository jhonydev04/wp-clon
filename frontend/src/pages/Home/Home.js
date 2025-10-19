import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel } from 'react-bootstrap';
import { Link } from 'wouter';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faLaptopCode, 
  faPencilAlt, 
  faChartLine, 
  faUsers, 
  faArrowRight 
} from '@fortawesome/free-solid-svg-icons';
import { getPosts } from '../../services/postService';
import './Home.css';

const Home = () => {
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar las publicaciones recientes al montar el componente
  useEffect(() => {
    const fetchRecentPosts = async () => {
      try {
        // Obtener las últimas 3 publicaciones publicadas
        const response = await getPosts(1, 3, { status: 'published' });
        if (response.success) {
          setRecentPosts(response.data);
        }
      } catch (error) {
        console.error('Error al cargar publicaciones recientes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentPosts();
  }, []);

  // Función para formatear la fecha
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  // Función para truncar el texto del extracto
  const truncateText = (text, maxLength = 120) => {
    if (!text) return '';
    // Eliminar etiquetas HTML si las hay
    const plainText = text.replace(/<[^>]+>/g, '');
    if (plainText.length <= maxLength) return plainText;
    return plainText.substr(0, maxLength) + '...';
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} md={12} className="hero-content">
              <h1>Crea tu sitio web con WP Clon</h1>
              <p>
                Una plataforma moderna para gestionar tu contenido web, 
                construida con tecnologías de vanguardia para un rendimiento óptimo.
              </p>
              <div className="hero-buttons">
                <Button as={Link} href="/register" variant="primary" size="lg" className="me-3">
                  Comenzar Ahora
                </Button>
                <Button as={Link} href="/about" variant="outline-primary" size="lg">
                  Saber Más
                </Button>
              </div>
            </Col>
            <Col lg={6} md={12} className="hero-image">
              <img 
                src="/logo.png" 
                alt="WP Clon Dashboard" 
                className="img-fluid animated"
              />
            </Col>
          </Row>
        </Container>
      </section>

      {/* Recent Posts Section */}
      <section className="recent-posts-section">
        <Container>
          <div className="section-header text-center">
            <h2>Publicaciones Recientes</h2>
            <p>Mantente al día con nuestro contenido más reciente</p>
          </div>
          <Row>
            {loading ? (
              <Col className="text-center">
                <p>Cargando publicaciones recientes...</p>
              </Col>
            ) : recentPosts.length > 0 ? (
              recentPosts.map((post) => (
                <Col lg={4} md={6} sm={12} key={post._id} className="mb-4">
                  <Card className="post-card">
                    <Card.Img 
                      variant="top" 
                      src={post.featuredImage ? 
                        `${process.env.REACT_APP_API_URL}/posts/${post.featuredImage}` : 
                        '/post_default.jpg'} 
                      alt={post.title}
                    />
                    <Card.Body>
                      <Card.Title>{post.title}</Card.Title>
                      <Card.Text>
                        {truncateText(post.excerpt || post.content)}
                      </Card.Text>
                      <Button
                        as={Link}
                        href={`/posts/${post._id}`} // Cambiado de /post/ a /posts/
                        variant="link"
                        className="read-more"
                      >
                        Leer más <FontAwesomeIcon icon={faArrowRight} />
                      </Button>
                    </Card.Body>
                    <Card.Footer>
                      <small className="text-muted">
                        Publicado el {formatDate(post.createdAt)}
                      </small>
                    </Card.Footer>
                  </Card>
                </Col>
              ))
            ) : (
              <Col className="text-center">
                <p>No hay publicaciones recientes disponibles.</p>
              </Col>
            )}
          </Row>
          <div className="text-center mt-4">
            <Button as={Link} href="/posts" variant="outline-primary" size="lg">
              Ver Todas las Publicaciones
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;