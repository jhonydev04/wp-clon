import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRoute } from 'wouter';
import { getPost } from '../../services/postService';
import { Card, Container, Button } from 'react-bootstrap';
import moment from 'moment';
import './PostDetail.css';
import CommentList from '../Comments/CommentList';
import Avatar from '../Avatar/Avatar';

const PostDetail = () => {
  // Usar useRoute de wouter para obtener los parámetros de la URL
  const [match, params] = useRoute('/posts/:id');
  const postId = useMemo(() => params ? params.id : null, [params]); // Memoizar postId

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Memoizar la función fetchPost para evitar recrearla en cada renderizado
  const fetchPost = useCallback(async () => {
    if (!postId) {
      setLoading(false);
      setError('ID de post no proporcionado.');
      return;
    }

    try {
      const response = await getPost(postId);
      setPost(response.data);
    } catch (err) {
      setError('Error al cargar el post.');
      console.error('Error fetching post:', err);
      console.error('Error response data:', err.response?.data);
    } finally {
      setLoading(false);
    }
  }, [postId]); // Dependencia en postId

  useEffect(() => {
    fetchPost();
  }, [fetchPost]); // Dependencia en fetchPost memoizada

  // Memoizar la función para renderizar el contenido HTML
  const renderContent = useMemo(() => {
    if (!post) return { __html: '' };
    return { __html: post.content };
  }, [post?.content]); // Solo se recalcula cuando cambia post.content

  // Memoizar la URL de la imagen destacada
  const featuredImageUrl = useMemo(() => {
    if (!post?.featuredImage) return null;
    return `http://localhost:5000/posts/${post.featuredImage}`;
  }, [post?.featuredImage]);

  // Memoizar la información del autor
  const authorInfo = useMemo(() => {
    if (!post) return { name: 'Autor desconocido', avatar: null };
    return {
      name: post.author ? `${post.author.first_name} ${post.author.last_name}` : 'Autor desconocido',
      avatar: post.author?.avatar ? `http://localhost:5000/avatars/${post.author.avatar}` : null,
      date: moment(post.createdAt).format('DD/MM/YYYY')
    };
  }, [post?.author, post?.createdAt]);

  if (loading) {
    return <Container className="mt-4">Cargando post...</Container>;
  }

  if (error) {
    return <Container className="mt-4"><div className="alert alert-danger">{error}</div></Container>;
  }

  if (!post) {
    return <Container className="mt-4">Post no encontrado.</Container>;
  }

  return (
    <Container className="mt-4 post-detail-container">
      <Card>
        {featuredImageUrl && (
          <Card.Img
            variant="top"
            src={featuredImageUrl}
            alt={post.title}
            className="post-detail-featured-image"
          />
        )}
        <Card.Body>
          <Card.Title as="h1" className="post-detail-title">{post.title}</Card.Title>
          
          <div className="post-content" dangerouslySetInnerHTML={renderContent}>
            {/* El contenido HTML del post se insertará aquí */}
          </div>
          
          {/* Información del autor alineada a la derecha */}
          <div className="post-meta mb-4 mt-3">
            <span className="me-2">Por {authorInfo.name} el {authorInfo.date}</span>
            {authorInfo.avatar && (
              <Avatar 
                src={authorInfo.avatar} 
                size='xs'  
              />
            )}
          </div>
          
          {/* Comentarios */}
          {post._id && <CommentList postId={post._id} />}
        </Card.Body>
      </Card>
      {/* Añadir botón para volver */}
      <div className="mt-4 text-center">
        <Button variant="secondary" onClick={() => window.history.back()}>
          Volver
        </Button>
      </div>
    </Container>
  );
};

export default React.memo(PostDetail); // Usar React.memo para evitar renderizados innecesarios