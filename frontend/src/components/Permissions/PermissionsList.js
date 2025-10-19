import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';
import { getPermissions, deletePermission } from '../../services/permissionService';
import Swal from 'sweetalert2';
import PermissionModal from './PermissionModal';

const PermissionsList = () => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPermission, setCurrentPermission] = useState(null);

  // Cargar permisos al montar el componente
  useEffect(() => {
    fetchPermissions();
  }, []);

  // Función para cargar los permisos
  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const response = await getPermissions();
      setPermissions(response.data);
      setError(null);
    } catch (err) {
      setError(err.error || 'Error al cargar los permisos');
    } finally {
      setLoading(false);
    }
  };

  // Función para abrir el modal de creación
  const handleCreate = () => {
    setCurrentPermission(null);
    setShowModal(true);
  };

  // Función para abrir el modal de edición
  const handleEdit = (permission) => {
    setCurrentPermission(permission);
    setShowModal(true);
  };

  // Función para eliminar un permiso
  const handleDelete = async (id) => {
    try {
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: "Esta acción no se puede revertir",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#FF7A00',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        await deletePermission(id);
        await fetchPermissions();
        Swal.fire(
          '¡Eliminado!',
          'El permiso ha sido eliminado.',
          'success'
        );
      }
    } catch (err) {
      Swal.fire(
        'Error',
        err.error || 'No se pudo eliminar el permiso',
        'error'
      );
    }
  };

  // Función para cerrar el modal
  const handleCloseModal = (refresh = false) => {
    setShowModal(false);
    if (refresh) {
      fetchPermissions();
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Cargando permisos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        {error}
      </Alert>
    );
  }

  return (
    <div className="permissions-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="admin-title">Permisos</h3>
        <Button 
          variant="primary" 
          onClick={handleCreate}
          className="d-flex align-items-center"
        >
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Nuevo Permiso
        </Button>
      </div>

      <div className="table-responsive">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Recurso</th>
              <th>Acción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {permissions.length > 0 ? (
              permissions.map((permission) => (
                <tr key={permission._id}>
                  <td>{permission.name}</td>
                  <td>{permission.description}</td>
                  <td>{permission.resource}</td>
                  <td>{permission.action}</td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleEdit(permission)}
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDelete(permission._id)}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">
                  No hay permisos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <PermissionModal 
        show={showModal} 
        onHide={handleCloseModal} 
        permission={currentPermission} 
      />
    </div>
  );
};

export default PermissionsList;