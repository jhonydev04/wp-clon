import React, { useState, Suspense } from 'react';
import { Container, Row, Col, Card, Tab } from 'react-bootstrap';
import Sidebar from '../../../components/Sidebar/Sidebar';
import './Dashboard.css';

// Use lazy loading for all components
const DashboardHome = React.lazy(() => import('./DashboardHome'));
const UserManagement = React.lazy(() => import('../UserManagement/UserManagement'));
const RoleManagement = React.lazy(() => import('../RoleManagement/RoleManagement'));
const CategoryManagement = React.lazy(() => import('../CategoryManagement/CategoryManagement'));
const PostManagement = React.lazy(() => import('../PostManagement/PostManagement'));
const CommentManagement = React.lazy(() => import('../CommentManagement/CommentManagement')); // Importar el nuevo componente
const TagManagement = React.lazy(() => import('../TagManagement/TagManagement')); // Importar el nuevo componente
const Profile = React.lazy(() => import('../../../components/Profile/Profile'));

const Dashboard = () => {
  const [activeKey, setActiveKey] = useState('home');
  const [collapsed, setCollapsed] = useState(false);

  const handleSelect = (key) => {
    setActiveKey(key);
  };

  const toggleSidebar = () => {
    setCollapsed(prevState => !prevState);
  };

  return (
    <Container fluid className="py-4">
      <Card className="admin-card">
        <Card.Header>
          <h2>Panel de Administración</h2>
        </Card.Header>
        <Card.Body>
          <Tab.Container activeKey={activeKey} onSelect={handleSelect}>
            <Row className="dashboard-row">
              <Col className={`sidebar-col ${collapsed ? 'collapsed' : ''}`} md="auto">
                <Sidebar 
                  collapsed={collapsed} 
                  toggleSidebar={toggleSidebar} 
                  onSelectTab={handleSelect}
                  activeKey={activeKey}
                />
              </Col>
              <Col className="content-col">
                <Suspense fallback={<div className="text-center p-5">Cargando...</div>}>
                  <Tab.Content>
                    <Tab.Pane eventKey="home" active={activeKey === 'home'}>
                      <DashboardHome />
                    </Tab.Pane>
                    <Tab.Pane eventKey="profile" active={activeKey === 'profile'}>
                      <Profile />
                    </Tab.Pane>
                    <Tab.Pane eventKey="users" active={activeKey === 'users'}>
                      <UserManagement />
                    </Tab.Pane>
                    <Tab.Pane eventKey="roles" active={activeKey === 'roles'}>
                      <RoleManagement />
                    </Tab.Pane>
                    <Tab.Pane eventKey="categories" active={activeKey === 'categories'}>
                      <CategoryManagement />
                    </Tab.Pane>
                    <Tab.Pane eventKey="posts" active={activeKey === 'posts'}>
                      <PostManagement />
                    </Tab.Pane>
                    <Tab.Pane eventKey="comments" active={activeKey === 'comments'}>
                      <CommentManagement />
                    </Tab.Pane>
                    <Tab.Pane eventKey="tags" active={activeKey === 'tags'}>
                      <TagManagement />
                    </Tab.Pane>
                  </Tab.Content>
                </Suspense>
              </Col>
            </Row>
          </Tab.Container>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;