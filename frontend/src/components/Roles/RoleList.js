import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Form,
  InputGroup,
  Badge
} from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faPlus,
  faUserTag,
  faSearch,
  faCalendarAlt,
  faListAlt,
  faChevronUp,
  faChevronDown
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import Swal from "sweetalert2";
import "./RoleList.css";
import { useAuth } from "../../contexts/AuthContext";
import RoleBadge from "../../components/common/RoleBadge";
import RoleModal from "../../components/Roles/RoleModal";
import PermissionModal from "../../components/Roles/PermissionModal";
import { translatePermission } from "../../utils/permissionUtils";

const PERMISSIONS_ES = {
  user: "Usuarios",
  role: "Roles",
  permission: "Permisos",
  post: "Publicaciones",
  comment: "Comentarios",
  category: "Categorías"
}

const RoleList = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [expandedRoles, setExpandedRoles] = useState({});
  const { currentUser: loggedUser } = useAuth();

  // Verificar si el usuario tiene permisos para acceder a esta página
  const userRole = loggedUser?.role?.name || "";
  const canView = userRole === "superadmin" || userRole === "admin";
  const canEdit = userRole === "superadmin"; // Solo superadmin puede editar

  // Obtener todos los roles
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/v1/roles");
      if (response.data.success) {
        // Ordenar los roles en el orden deseado
        const orderedRoles = response.data.data.sort((a, b) => {
          const roleOrder = {
            superadmin: 1,
            admin: 2,
            editor: 3,
            autor: 4,
            subscriptor: 5,
          };
          return (roleOrder[a.name] || 999) - (roleOrder[b.name] || 999);
        });
        setRoles(orderedRoles);
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los roles",
      });
    } finally {
      setLoading(false);
    }
  };

  // Cargar roles al iniciar
  useEffect(() => {
    if (canView) {
      fetchRoles();
    }
  }, [canView]);

  // Manejadores para acciones de roles
  const handleAddRole = () => {
    setCurrentRole(null);
    setShowModal(true);
  };

  const handleEditRole = (role) => {
    setCurrentRole(role);
    setShowModal(true);
  };

  const handleDeleteRole = (id, name) => {
    // No permitir eliminar roles predeterminados
    if (
      ["superadmin", "admin", "editor", "autor", "subscriptor"].includes(name)
    ) {
      Swal.fire({
        icon: "error",
        title: "Operación no permitida",
        text: "No se pueden eliminar los roles predeterminados del sistema",
      });
      return;
    }

    Swal.fire({
      title: "¿Estás seguro?",
      html: `¿Deseas eliminar el rol <strong>${name}</strong>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.delete(
            `http://localhost:5000/api/v1/roles/${id}`
          );

          if (response.data.success) {
            Swal.fire(
              "¡Eliminado!",
              "El rol ha sido eliminado correctamente",
              "success"
            );

            // Recargar la lista de roles
            fetchRoles();
          }
        } catch (error) {
          Swal.fire(
            "Error",
            error.response?.data?.error || "No se pudo eliminar el rol",
            "error"
          );
        }
      }
    });
  };

  // Manejador para gestionar permisos
  const handleManagePermissions = (role) => {
    setCurrentRole(role);
    setShowPermissionsModal(true);
  };

  // Manejador para expandir/colapsar permisos
  const togglePermissions = (roleId) => {
    setExpandedRoles(prev => ({
      ...prev,
      [roleId]: !prev[roleId]
    }));
  };

  // Filtrar roles según el texto de búsqueda
  const filteredRoles = roles.filter((role) => {
    const searchText = filterText.toLowerCase();
    return (
      role.name.toLowerCase().includes(searchText) ||
      role.description.toLowerCase().includes(searchText) ||
      (Array.isArray(role.permissions) &&
        role.permissions.some((p) =>
          (p.name || p).toLowerCase().includes(searchText)
        ))
    );
  });

  // Función para agrupar permisos por categoría
  const groupPermissionsByCategory = (permissions) => {
    const groups = {};
    
    permissions.forEach(permission => {
      const permName = permission.name || permission;
      // Extraer la categoría del nombre del permiso (antes del primer "_")
      const category = permName.split('_')[0];
      
      if (!groups[category]) {
        groups[category] = [];
      }
      
      groups[category].push(permName);
    });
    
    return groups;
  };

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h2 className="mb-0">
            <FontAwesomeIcon icon={faUserTag} className="me-2" />
            Gestión de Roles
          </h2>

          {canEdit && (
            <Button variant="success" onClick={handleAddRole}>
              <FontAwesomeIcon icon={faPlus} className="me-2" />
              Nuevo Rol
            </Button>
          )}
        </Card.Header>

        <Card.Body>
          {/* Buscador */}
          <Form className="mb-4">
            <InputGroup>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faSearch} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Buscar roles por nombre, descripción o permisos..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />
            </InputGroup>
          </Form>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="mt-3">Cargando roles...</p>
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="text-center py-5">
              <FontAwesomeIcon
                icon={faListAlt}
                style={{ fontSize: "3rem", color: "#6c757d" }}
              />
              <p className="mt-3">
                No se encontraron roles que coincidan con tu búsqueda.
              </p>
            </div>
          ) : (
            <Row>
              {filteredRoles.map((role) => (
                <Col key={role._id} lg={4} md={6} className="mb-4">
                  <Card className="h-100 role-card">
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <RoleBadge role={role.name} />
                    </Card.Header>
                    <Card.Body>
                      <Card.Text>{role.description}</Card.Text>

                      {/* Mostrar permisos si existen */}
                      {role.permissions && role.permissions.length > 0 && (
                        <div className="permissions-container">
                          <h6 className="text-muted">
                            <FontAwesomeIcon
                              icon={faListAlt}
                              className="me-2"
                            />
                            Permisos ({role.permissions.length})
                          </h6>
                          
                          {!expandedRoles[role._id] ? (
                            // Vista colapsada - mostrar solo 5 permisos
                            <div className="permission-tags">
                              {role.permissions.slice(0, 5).map((permission, index) => (
                                <Badge
                                  key={index}
                                  bg="info"
                                  className="me-1 mb-1 permission-badge"
                                >
                                  {translatePermission(
                                    permission.name || permission
                                  )}
                                </Badge>
                              ))}
                              {role.permissions.length > 5 && (
                                <Badge
                                  bg="secondary"
                                  className="me-1 mb-1 permission-badge"
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => togglePermissions(role._id)}
                                >
                                  +{role.permissions.length - 5} más
                                </Badge>
                              )}
                            </div>
                          ) : (
                            // Vista expandida - mostrar permisos agrupados por categoría
                            <div className="permissions-grid">
                              {Object.entries(groupPermissionsByCategory(role.permissions)).map(([category, perms]) => (
                                <div key={category} className="permission-category">
                                  <div className="permission-category-title">
                                    {PERMISSIONS_ES[category].toUpperCase()}
                                  </div>
                                  <div className="permission-list">
                                    {perms.map((perm, idx) => (
                                      <Badge
                                        key={idx}
                                        bg="info"
                                        className="me-1 mb-1 permission-badge"
                                      >
                                        {translatePermission(perm)}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              ))}
                              <Badge
                                bg="secondary"
                                className="me-1 mb-1 permission-badge"
                                style={{ cursor: 'pointer', width: 'fit-content' }}
                                onClick={() => togglePermissions(role._id)}
                              >
                                <FontAwesomeIcon icon={faChevronUp} /> Mostrar menos
                              </Badge>
                            </div>
                          )}
                        </div>
                      )}
                    </Card.Body>
                    <Card.Footer className="text-muted d-flex justify-content-between align-items-center">
                      <small>
                        <FontAwesomeIcon
                          icon={faCalendarAlt}
                          className="me-2"
                        />
                        Creado:{" "}
                        {new Date(role.createdAt).toLocaleDateString("es-ES", {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </small>
                      {canEdit && (
                        <div>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditRole(role)}
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="me-2"
                            onClick={() => handleDeleteRole(role._id, role.name)}
                            disabled={[
                              "superadmin",
                              "admin",
                              "editor",
                              "autor",
                              "subscriptor",
                            ].includes(role.name)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </Button>
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => handleManagePermissions(role)}
                          >
                            <FontAwesomeIcon icon={faListAlt} />
                          </Button>
                        </div>
                      )}
                    </Card.Footer>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Modal para crear/editar roles */}
      <RoleModal
        show={showModal}
        onHide={() => setShowModal(false)}
        role={currentRole}
        onRoleUpdated={fetchRoles}
      />

      {/* Modal para gestionar permisos */}
      <PermissionModal
        show={showPermissionsModal}
        onHide={() => setShowPermissionsModal(false)}
        role={currentRole}
        onPermissionsUpdated={fetchRoles}
      />
    </>
  );
};

export default RoleList;