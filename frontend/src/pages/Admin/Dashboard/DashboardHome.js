import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { 
  faUsers, 
  faUserTag, 
  faNewspaper, 
  faComments,
  faChartLine,
  faTags
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import './DashboardHome.css';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    users: 0,
    roles: 0,
    posts: 0,
    comments: 0,
    categories: 0,
    tags: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Aquí puedes hacer una llamada a tu API para obtener estadísticas
        // Por ahora, usaremos datos de ejemplo
        
        // Ejemplo de llamada a API (descomenta cuando tengas el endpoint)
        // const response = await axios.get('http://localhost:5000/api/v1/stats');
        // setStats(response.data);
        
        // Datos de ejemplo (reemplaza con datos reales de tu API)
        const usersResponse = await axios.get('http://localhost:5000/api/v1/users');
        const rolesResponse = await axios.get('http://localhost:5000/api/v1/roles');
        const postsResponse = await axios.get('http://localhost:5000/api/v1/posts');
        const commentsResponse = await axios.get('http://localhost:5000/api/v1/comments/all');
        const categoriesResonse = await axios.get('http://localhost:5000/api/v1/categories')
        const tagsResponse = await axios.get('http://localhost:5000/api/v1/tags');
        
        setStats({
          users: usersResponse.data.data.length,
          roles: rolesResponse.data.data.length,
          posts: postsResponse.data.data.length, 
          comments: commentsResponse.data.data.length, 
          categories: categoriesResonse.data.data.length, 
          tags: tagsResponse.data.data.length 
        });
        
        setLoading(false);
      } catch (err) {
        setError('Error al cargar las estadísticas');
        setLoading(false);
        console.error('Error fetching stats:', err);
      }
    };

    fetchStats();
  }, []);

  // Definir las tarjetas de estadísticas
  const statCards = [
    { title: 'Usuarios', value: stats.users, icon: faUsers, color: '#FF7A00' },
    { title: 'Roles', value: stats.roles, icon: faUserTag, color: '#dc3545' },
    { title: 'Publicaciones', value: stats.posts, icon: faNewspaper, color: '#0d6efd' },
    { title: 'Comentarios', value: stats.comments, icon: faComments, color: '#198754' },
    { title: 'Categorías', value: stats.categories, icon: faTags, color: '#6f42c1' },
    { title: 'Etiquetas', value: stats.tags, icon: faTags, color: '#fd7e14' }
  ];

  if (loading) {
    return <div className="text-center p-5">Cargando estadísticas...</div>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <Card>
      <Card.Header className="d-flex justify-content-between align-items-center">
      <h2 className="mb-4">
        <FontAwesomeIcon icon={faChartLine} className="me-2" />
        Resumen del Sistema
      </h2>
      </Card.Header>
      <Card.Body>
      <Row>
        {statCards.map((card, index) => (
          <Col key={index} md={6} lg={4} className="mb-4">
            <Card className="stat-card h-100">
              <Card.Body>
                <div className="d-flex align-items-center">
                  <div 
                    className="stat-icon-container me-3" 
                    style={{ backgroundColor: card.color }}
                  >
                    <FontAwesomeIcon icon={card.icon} className="stat-icon" />
                  </div>
                  <div>
                    <h3 className="stat-value">{card.value}</h3>
                    <div className="stat-title">{card.title}</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      

      </Card.Body>
    </Card>
  );
};

export default DashboardHome;

// <Row className="mt-4">
// <Col md={12}>
//   <Card>
//     <Card.Header>
//       <h4 className="mb-0">Actividad Reciente</h4>
//     </Card.Header>
//     <Card.Body>
//       <p>Aquí puedes mostrar un registro de actividad reciente, como nuevos usuarios registrados, comentarios publicados, etc.</p>
//       {/* Aquí puedes agregar una tabla o lista de actividades recientes */}
//       <div className="text-center text-muted">
//         <em>Próximamente: Registro de actividad</em>
//       </div>
//     </Card.Body>
//   </Card>
// </Col>
// </Row>