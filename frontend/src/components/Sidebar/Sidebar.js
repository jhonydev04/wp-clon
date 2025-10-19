import React from 'react';
import { Nav } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUsers, 
  faUserTag, 
  faChevronLeft,
  faChevronRight,
  faUser,
  faHome,
  faFolderOpen,
  faNewspaper,
  faComments,
  faTags // Importar el icono para tags
} from '@fortawesome/free-solid-svg-icons';
import './Sidebar.css';
import { useAuth } from '../../contexts/AuthContext';
import { checkPermission } from '../../utils/permissionUtils';

const Sidebar = ({ collapsed, toggleSidebar, onSelectTab, activeKey }) => {
  const { currentUser } = useAuth();
  
  // Verificar permisos para mostrar elementos del menú
  const canViewCategories = checkPermission(currentUser, 'categories_read');
  const canViewPosts = checkPermission(currentUser, 'post_read');
  const canViewComments = checkPermission(currentUser, 'comment_read');
  const canViewTags = checkPermission(currentUser, 'tags_read'); // Añadir permiso para tags
  
  return (
    <div className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button 
        className="sidebar-toggle" 
        onClick={toggleSidebar}
        type="button"
      >
        <FontAwesomeIcon icon={collapsed ? faChevronRight : faChevronLeft} />
      </button>
      <Nav className="flex-column" activeKey={activeKey} onSelect={onSelectTab}>
        <Nav.Link eventKey="home" className="sidebar-item">
          <FontAwesomeIcon icon={faHome} className="sidebar-icon" />
          {!collapsed && <span className="sidebar-text">Inicio</span>}
        </Nav.Link>
        <Nav.Link eventKey="profile" className="sidebar-item">
          <FontAwesomeIcon icon={faUser} className="sidebar-icon" />
          {!collapsed && <span className="sidebar-text">Perfil</span>}
        </Nav.Link>
        <Nav.Link eventKey="users" className="sidebar-item">
          <FontAwesomeIcon icon={faUsers} className="sidebar-icon" />
          {!collapsed && <span className="sidebar-text">Usuarios</span>}
        </Nav.Link>
        <Nav.Link eventKey="roles" className="sidebar-item">
          <FontAwesomeIcon icon={faUserTag} className="sidebar-icon" />
          {!collapsed && <span className="sidebar-text">Roles</span>}
        </Nav.Link>
        {canViewCategories && (
          <Nav.Link eventKey="categories" className="sidebar-item">
            <FontAwesomeIcon icon={faFolderOpen} className="sidebar-icon" />
            {!collapsed && <span className="sidebar-text">Categorías</span>}
          </Nav.Link>
        )}
        {canViewPosts && (
          <Nav.Link eventKey="posts" className="sidebar-item">
            <FontAwesomeIcon icon={faNewspaper} className="sidebar-icon" />
            {!collapsed && <span className="sidebar-text">Publicaciones</span>}
          </Nav.Link>
        )}
        {canViewComments && (
          <Nav.Link eventKey="comments" className="sidebar-item">
            <FontAwesomeIcon icon={faComments} className="sidebar-icon" />
            {!collapsed && <span className="sidebar-text">Comentarios</span>}
          </Nav.Link>
        )}
        {canViewTags && (
          <Nav.Link eventKey="tags" className="sidebar-item">
            <FontAwesomeIcon icon={faTags} className="sidebar-icon" />
            {!collapsed && <span className="sidebar-text">Etiquetas</span>}
          </Nav.Link>
        )}
      </Nav>
    </div>
  );
};

export default Sidebar;