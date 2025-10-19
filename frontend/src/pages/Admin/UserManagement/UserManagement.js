import React, { useState, useEffect } from 'react';
import { Card, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUserPlus,
  faPlus
} from '@fortawesome/free-solid-svg-icons';
import './UserManagement.css';
import { useAuth } from '../../../contexts/AuthContext';
import UserList from '../../../components/Users/UserList';
import UserAddModal from '../../../components/Users/UserAddModal';
import axios from 'axios';

const UserManagement = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const { currentUser } = useAuth();
  const [roles, setRoles] = useState([]);
  const [refreshList, setRefreshList] = useState(false);
  
  // Verificar si el usuario tiene permisos para acceder a esta página
  const userRole = currentUser?.role?.name || "";
  const canView = userRole === "superadmin" || userRole === "admin";
  const canAdd = userRole === "superadmin" || userRole === "admin";

  // Fetch roles when component mounts
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/v1/roles');
        if (response.data.success) {
          setRoles(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching roles:', error);
      }
    };
    
    fetchRoles();
  }, []);

  // Si el usuario no tiene permisos, mostrar mensaje
  if (!canView) {
    return (
      <Card>
        <Card.Body className="text-center p-5">
          <h3>Acceso Denegado</h3>
          <p>No tienes permisos para acceder a la gestión de usuarios.</p>
        </Card.Body>
      </Card>
    );
  }

  // Función para manejar el cierre del modal
  const handleCloseModal = () => {
    setShowAddModal(false);
  };

  // Función para manejar cuando se añade un usuario
  const handleUserAdded = () => {
    setShowAddModal(false);
    // Actualizar la lista de usuarios cambiando el estado refreshList
    setRefreshList(prev => !prev);
  };

  return (
    <Card>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h2 className="mb-0">
          <FontAwesomeIcon icon={faUserPlus} className="me-2" />
          Gestión de Usuarios
        </h2>
        
        {canAdd && (
          <Button 
            variant="success" 
            onClick={() => setShowAddModal(true)}
            className="d-flex align-items-center"
          >
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Nuevo Usuario
          </Button>
        )}
      </Card.Header>
      <Card.Body>
        <UserList refreshTrigger={refreshList} />
        
        {/* Modal para añadir usuario */}
        <UserAddModal
          show={showAddModal}
          onHide={handleCloseModal}
          onUserAdded={handleUserAdded}
          roles={roles} // Pass the roles array to the modal
        />
      </Card.Body>
    </Card>
  );
};

export default UserManagement;
