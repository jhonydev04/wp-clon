import React, { useState, useEffect, useMemo } from 'react';
import { Button, Table, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch,
  faEdit, 
  faTrash,
  faArrowLeft,
  faArrowRight,
  faAngleDoubleLeft,
  faAngleDoubleRight,
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useTable, useSortBy, usePagination, useGlobalFilter } from 'react-table';
import './UserList.css';
import { useAuth } from '../../contexts/AuthContext';
import RoleBadge from '../common/RoleBadge';
import UserAddModal from './UserAddModal';
import UserEditModal from './UserEditModal';
import Avatar from '../Avatar/Avatar';

const UserList = ({ refreshTrigger }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const { currentUser: loggedUserOriginal } = useAuth();
  
  // Crear una copia con _id si no existe
  const loggedUser = useMemo(() => {
    if (loggedUserOriginal) {
      return {
        ...loggedUserOriginal,
        _id: loggedUserOriginal._id || loggedUserOriginal.id // Usar _id si existe, o id como respaldo
      };
    }
    return loggedUserOriginal;
  }, [loggedUserOriginal]);

  const [roles, setRoles] = useState([]);
  
  // Definir permisos básicos basados en el rol del usuario actual
  const canEdit = loggedUser?.role?.name === 'superadmin' || loggedUser?.role?.name === 'admin';
  const canDelete = loggedUser?.role?.name === 'superadmin' || loggedUser?.role?.name === 'admin';
  
  // Añadir este useEffect para actualizar el avatar del usuario logueado en la lista local
  useEffect(() => {
    if (loggedUser && loggedUser._id) {
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user._id === loggedUser._id ? { ...user, avatar: loggedUser.avatar } : user
        )
      );
    }
  }, [loggedUser]); // Dependencia: loggedUser

  // Cargar usuarios y roles al iniciar o cuando cambia refreshTrigger
  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [refreshTrigger]);

  // Obtener todos los roles
  const fetchRoles = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/v1/roles');
      if (response.data.success) {
        setRoles(response.data.data);
      }
    } catch (error) {
      console.error('Error al cargar roles:', error);
    }
  };
  
  // Obtener todos los usuarios
  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/v1/users');
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los usuarios'
      });
    } finally {
      setLoading(false);
    }
  };

  // Función para verificar si el usuario actual puede editar a otro usuario
  const canEditUser = (user) => {
    // Si el usuario actual es superadmin
    if (loggedUser?.role?.name === 'superadmin') {
      // Solo puede editar a otros superadmin si es él mismo
      if (user.role?.name === 'superadmin') {
        return user._id === loggedUser._id;
      }
      // Puede editar a todos los demás roles
      return true;
    }
    
    // Si el usuario actual es admin
    if (loggedUser?.role?.name === 'admin') {
      // No puede editar a superadmin
      if (user.role?.name === 'superadmin') {
        return false;
      }
      // No puede editar a otros admin, solo a sí mismo
      if (user.role?.name === 'admin') {
        return user._id === loggedUser._id;
      }
      // Puede editar a todos los demás roles
      return true;
    }
    
    // Para otros roles, usar la lógica existente
    return canEdit;
  };
  
  // Función para verificar si el usuario actual puede eliminar a otro usuario
  const canDeleteUser = (user) => {
    // Si el usuario actual es superadmin
    if (loggedUser?.role?.name === 'superadmin') {
      // No puede eliminar a otros superadmin
      if (user.role?.name === 'superadmin') {
        return false;
      }
      // Puede eliminar a todos los demás roles
      return true;
    }
    
    // Si el usuario actual es admin
    if (loggedUser?.role?.name === 'admin') {
      // No puede eliminar a superadmin ni a otros admin
      if (user.role?.name === 'superadmin' || user.role?.name === 'admin') {
        return false;
      }
      // Puede eliminar a todos los demás roles
      return true;
    }
    
    // Para otros roles, usar la lógica existente
    return canDelete;
  };

  // Definir columnas para React Table
  const allColumns = useMemo(
    () => [
      // Columna oculta para el ID (no visible en la tabla)
      {
        Header: 'ID',
        accessor: '_id',
        id: 'id',
        disableFilters: true,
        disableSortBy: true,
        Cell: () => null,
        show: false,
      },
      {
        Header: 'Avatar',
        id: 'avatar',
        Cell: ({ row }) => (
          <div className="text-center">
            {row.original.avatar ? (
              // <img 
              //   src={row.original.avatar} 
              //   alt={`Avatar de ${row.original.username}`} 
              //   style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
              // />
              <Avatar
                src={row.original.avatar}
                alt={`Avatar de ${row.original.username}`}
                size="sm"
                editable={false}
                />
            ) : (
              <div 
                style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  backgroundColor: '#FF7A00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                {row.original.first_name?.charAt(0) || row.original.username?.charAt(0) || 'U'}
              </div>
            )}
          </div>
        )
      },
      {
        Header: 'Nombre',
        accessor: row => `${row.first_name || ''} ${row.last_name || ''}`,
        id: 'fullName',
        Cell: ({ row }) => (
          <div style={{ textAlign: "left" }}>
            {row.original.first_name} {row.original.last_name}
          </div>
        )
      },
      {
        Header: 'Usuario',
        accessor: 'username',
        Cell: ({ row }) => (
          <div style={{ textAlign: "left" }}>
            {row.original.username}
          </div>
        )
      },
      {
        Header: 'Roles',
        accessor: 'role',
        Cell: ({ row }) => {
          const role = row.original.role;
          return (
            <div className="role-column">
              {role ? (
                <RoleBadge role={role} />
              ) : (
                <RoleBadge role='Sin rol' />
              )}
            </div>
          );
        }
      },
      {
        Header: 'Email',
        accessor: 'email',
        Cell: ({ row }) => (
          <div style={{ textAlign: "left" }}>
            {row.original.email}
          </div>
        )
      },
      {
        Header: 'Registrado',
        accessor: 'createdAt',
        Cell: ({ value }) => (
          <div style={{ textAlign: "right" }}>
            {new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </div>
        )
      },
      {
        Header: 'Modificado',
        accessor: 'updatedAt',
        Cell: ({ value }) => (
          <div style={{ textAlign: "right" }}>
            {new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </div>
        )
      },
      {
        Header: 'Acciones',
        id: 'actions',
        Cell: ({ row }) => (
          <div className="text-center">
            <Button
              variant="outline-primary"
              size="sm"
              className="me-2"
              onClick={() => handleEditUser(row.original)}
              disabled={!canEditUser(row.original)}
            >
              <FontAwesomeIcon icon={faEdit} />
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => handleDeleteUser(row.original)}
              disabled={!canDeleteUser(row.original)}
            >
              <FontAwesomeIcon icon={faTrash} />
            </Button>
          </div>
        )
      }
    ],
    [loggedUser] // Asegurarse de que las columnas se re-rendericen si loggedUser cambia (aunque el useEffect anterior ya actualiza los datos)
  );

  // Función para editar un usuario
  const handleEditUser = (user) => {
    setCurrentUser(user);
    setShowEditModal(true);
  };

  // Función para eliminar un usuario
  const handleDeleteUser = (user) => {
    // No permitir eliminar al usuario actual
    if (user._id === loggedUser?._id) {
      return;
    }

    Swal.fire({
      title: '¿Estás seguro?',
      html: `¿Deseas eliminar al usuario <strong>${user.username}</strong>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.delete(`http://localhost:5000/api/v1/users/${user._id}`);
          
          if (response.data.success) {
            Swal.fire(
              '¡Eliminado!',
              'El usuario ha sido eliminado correctamente',
              'success'
            );
            
            // Recargar la lista de usuarios
            fetchUsers();
          }
        } catch (error) {
          Swal.fire(
            'Error',
            error.response?.data?.error || 'No se pudo eliminar el usuario',
            'error'
          );
        }
      }
    });
  };

  // Configuración de la tabla
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    setGlobalFilter,
    state: { pageIndex, pageSize, globalFilter }
  } = useTable(
    {
      columns: allColumns,
      data: users,
      initialState: { pageIndex: 0, pageSize: 10 }
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  return (
    <>
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <Form.Group className="d-flex align-items-center">
          <InputGroup>
            <InputGroup.Text>
              <FontAwesomeIcon icon={faSearch} />
            </InputGroup.Text>
            <Form.Control
              value={globalFilter || ''}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Buscar usuarios..."
              className="search-input"
            />
          </InputGroup>
        </Form.Group>
        <div>
          <Form.Select
            value={pageSize}
            onChange={e => setPageSize(Number(e.target.value))}
            className="d-inline-block me-2"
            style={{ width: 'auto' }}
          >
            {[10, 20, 30, 40, 50].map(pageSize => (
              <option key={pageSize} value={pageSize}>
                Mostrar {pageSize}
              </option>
            ))}
          </Form.Select>
        </div>
      </div>

      <div className="table-responsive">
        <Table striped bordered hover {...getTableProps()}>
          <thead>
            {headerGroups.map(headerGroup => {
              const { key: headerGroupKey, ...restHeaderGroupProps } = headerGroup.getHeaderGroupProps();
              return (
                <tr key={headerGroupKey} {...restHeaderGroupProps}>
                  {headerGroup.headers.map(column => {
                    // Extract key from props
                    const { key, ...restProps } = column.getHeaderProps(column.getSortByToggleProps());
                    return (
                      <th key={key} {...restProps}>
                        {column.render('Header')}
                        <span>
                          {column.isSorted
                            ? column.isSortedDesc
                              ? ' 🔽'
                              : ' 🔼'
                            : ''}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <tbody {...getTableBodyProps()}>
            {page.map(row => {
              prepareRow(row);
              // Extract key from props
              const { key, ...restRowProps } = row.getRowProps();
              return (
                <tr key={key} {...restRowProps}>
                  {row.cells.map(cell => {
                    // Extract key from cell props too
                    const { key: cellKey, ...restCellProps } = cell.getCellProps();
                    return (
                      <td key={cellKey} {...restCellProps}>
                        {cell.render('Cell')}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {page.length === 0 && (
              <tr>
                <td colSpan={allColumns.length} className="text-center py-3">
                  {loading ? 'Cargando usuarios...' : 'No hay usuarios para mostrar'}
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <div className="pagination-container">
        <div className="pagination-info">
          Página{' '}
          <strong>
            {pageIndex + 1} de {pageOptions.length}
          </strong>
        </div>
        <div className="pagination-controls">
          <Button
            variant="outline-primary"
            onClick={() => gotoPage(0)}
            disabled={!canPreviousPage}
            className="me-2"
          >
            <FontAwesomeIcon icon={faAngleDoubleLeft} />
          </Button>
          <Button
            variant="outline-primary"
            onClick={() => previousPage()}
            disabled={!canPreviousPage}
            className="me-2"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </Button>
          <Button
            variant="outline-primary"
            onClick={() => nextPage()}
            disabled={!canNextPage}
            className="me-2"
          >
            <FontAwesomeIcon icon={faArrowRight} />
          </Button>
          <Button
            variant="outline-primary"
            onClick={() => gotoPage(pageCount - 1)}
            disabled={!canNextPage}
          >
            <FontAwesomeIcon icon={faAngleDoubleRight} />
          </Button>
        </div>
      </div>

      {/* Modales para añadir y editar usuarios */}
      <UserAddModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        roles={roles}
        onUserAdded={fetchUsers}
      />

      <UserEditModal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        user={currentUser}
        roles={roles}
        onUserUpdated={fetchUsers}
        loggedUserId={loggedUser?._id}
      />
    </>
  );
};

export default UserList;