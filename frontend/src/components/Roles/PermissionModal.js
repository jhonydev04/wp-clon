import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Row, Col, Badge, Spinner } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldAlt,
  faCheck,
  faSave,
  faTimes,
  faInfoCircle
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import Swal from "sweetalert2";
import RoleBadge from "../common/RoleBadge";
import { translatePermission } from "../../utils/permissionUtils";
import "./PermissionModal.css";

const PermissionModal = ({ show, onHide, role, onPermissionsUpdated }) => {
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Cargar permisos disponibles cuando se abre el modal
  useEffect(() => {
    if (show && role) {
      fetchPermissions();
    }
  }, [show, role]);

  // Obtener todos los permisos disponibles
  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "http://localhost:5000/api/v1/permissions"
      );
      
      if (response.data.success) {
        setAvailablePermissions(response.data.data);
        
        // Establecer permisos seleccionados basados en los permisos actuales del rol
        if (role && role.permissions) {
          // Crear un mapa para buscar IDs por nombre de permiso
          const permissionMap = {};
          response.data.data.forEach(p => {
            permissionMap[p.name] = p._id;
          });
          
          // Extraer los IDs de los permisos del rol
          const rolePermissionIds = Array.isArray(role.permissions) 
            ? role.permissions.map(p => {
                // Si es un objeto, usar el ID
                if (typeof p === 'object' && p._id) {
                  return p._id;
                }
                // Si es un string, podría ser un ID o un nombre
                if (typeof p === 'string') {
                  // Si el string está en el mapa de nombres, usar el ID correspondiente
                  return permissionMap[p] || p;
                }
                return p;
              })
            : [];
          
          setSelectedPermissions(rolePermissionIds);
        }
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los permisos disponibles"
      });
    } finally {
      setLoading(false);
    }
  };

  // Manejar cambio en la selección de permisos
  const handlePermissionChange = (permissionId) => {
    setSelectedPermissions((prev) => {
      if (prev.includes(permissionId)) {
        return prev.filter((p) => p !== permissionId);
      } else {
        return [...prev, permissionId];
      }
    });
  };

  // Seleccionar todos los permisos de una categoría
  const selectAllInCategory = (category) => {
    const categoryPermissions = availablePermissions
      .filter(permission => {
        const permName = permission.name || permission;
        const [resource] = permName.split("_");
        return resource === category;
      })
      .map(permission => permission._id);
    
    setSelectedPermissions(prev => {
      const newPermissions = [...prev];
      categoryPermissions.forEach(permId => {
        if (!newPermissions.includes(permId)) {
          newPermissions.push(permId);
        }
      });
      return newPermissions;
    });
  };

  // Deseleccionar todos los permisos de una categoría
  const deselectAllInCategory = (category) => {
    const categoryPermissionIds = availablePermissions
      .filter(permission => {
        const permName = permission.name || permission;
        const [resource] = permName.split("_");
        return resource === category;
      })
      .map(permission => permission._id);
    
    setSelectedPermissions(prev => 
      prev.filter(permId => !categoryPermissionIds.includes(permId))
    );
  };

  // Guardar permisos actualizados
  const savePermissions = async () => {
    try {
      setSaving(true);
      const response = await axios.post(
        `http://localhost:5000/api/v1/roles/${role._id}/permissions`,
        {
          permissions: selectedPermissions,
        }
      );

      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Permisos actualizados",
          text: "Los permisos del rol han sido actualizados correctamente",
        });

        // Notificar al componente padre
        if (onPermissionsUpdated) {
          onPermissionsUpdated();
        }
        
        // Cerrar modal
        onHide();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.error ||
          "No se pudieron actualizar los permisos",
      });
    } finally {
      setSaving(false);
    }
  };

  // Agrupar permisos por categoría
  const groupPermissionsByCategory = () => {
    const permissionsByCategory = {};

    availablePermissions.forEach((permission) => {
      const permName = permission.name || permission;
      const [resource] = permName.split("_");

      if (!permissionsByCategory[resource]) {
        permissionsByCategory[resource] = [];
      }

      permissionsByCategory[resource].push(permission);
    });

    return permissionsByCategory;
  };

  // Filtrar permisos por término de búsqueda
  const filteredPermissions = () => {
    if (!searchTerm.trim()) {
      return groupPermissionsByCategory();
    }

    const filtered = {};
    const term = searchTerm.toLowerCase();

    Object.entries(groupPermissionsByCategory()).forEach(([category, permissions]) => {
      const matchingPermissions = permissions.filter(permission => {
        const permName = permission.name || permission;
        const translated = translatePermission(permName);
        return permName.toLowerCase().includes(term) || 
               translated.toLowerCase().includes(term);
      });

      if (matchingPermissions.length > 0) {
        filtered[category] = matchingPermissions;
      }
    });

    return filtered;
  };

  // Verificar si todos los permisos de una categoría están seleccionados
  const areAllSelected = (permissions) => {
    return permissions.every(permission => 
      selectedPermissions.includes(permission._id)
    );
  };

  // Verificar si algunos permisos de una categoría están seleccionados
  const areSomeSelected = (permissions) => {
    return permissions.some(permission => 
      selectedPermissions.includes(permission._id)
    ) && !areAllSelected(permissions);
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      className="permission-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <FontAwesomeIcon icon={faShieldAlt} className="me-2" />
          Gestionar Permisos: {role ? <RoleBadge role={role.name} /> : ""}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Cargando permisos disponibles...</p>
          </div>
        ) : (
          <>
            <div className="permission-search mb-4">
              <Form.Control
                type="text"
                placeholder="Buscar permisos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="permission-description mb-3">
              <div className="d-flex align-items-center">
                <FontAwesomeIcon icon={faInfoCircle} className="text-info me-2" />
                <span>Selecciona los permisos que deseas asignar a este rol.</span>
              </div>
            </div>

            <div className="permissions-container">
              {Object.entries(filteredPermissions()).map(([category, permissions]) => {
                // Traducir el nombre de la categoría al español
                const categoryNames = {
                  user: "Usuarios",
                  role: "Roles",
                  permission: "Permisos",
                  category: "Categorías",
                  post: "Publicaciones",
                  comment: "Comentarios",
                };

                const allSelected = areAllSelected(permissions);
                const someSelected = areSomeSelected(permissions);

                return (
                  <div key={category} className="permission-category-section mb-4">
                    <div className="permission-category-header">
                      <h6 className="permission-category-title">
                        {categoryNames[category] ||
                          category.charAt(0).toUpperCase() + category.slice(1) + "s"}
                      </h6>
                      <div className="permission-category-actions">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => selectAllInCategory(category)}
                          disabled={allSelected}
                          className="me-2"
                        >
                          <FontAwesomeIcon icon={faCheck} className="me-1" />
                          Todos
                        </Button>
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => deselectAllInCategory(category)}
                          disabled={!allSelected && !someSelected}
                        >
                          <FontAwesomeIcon icon={faTimes} className="me-1" />
                          Ninguno
                        </Button>
                      </div>
                    </div>

                    <div className="permission-items">
                      <Row>
                        {permissions.map((permission) => (
                          <Col xs={12} md={6} key={permission._id} className="mb-2">
                            <Form.Check
                              type="checkbox"
                              id={`permission-${permission._id}`}
                              label={translatePermission(permission.name || permission)}
                              checked={selectedPermissions.includes(permission._id)}
                              onChange={() => handlePermissionChange(permission._id)}
                              className="permission-checkbox"
                            />
                          </Col>
                        ))}
                      </Row>
                    </div>
                  </div>
                );
              })}

              {Object.keys(filteredPermissions()).length === 0 && (
                <div className="text-center py-3">
                  <p className="text-muted">No se encontraron permisos que coincidan con la búsqueda.</p>
                </div>
              )}
            </div>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <div className="permission-counter">
          <Badge bg="info">
            {selectedPermissions.length} permisos seleccionados
          </Badge>
        </div>
        <Button variant="secondary" onClick={onHide} disabled={saving}>
          <FontAwesomeIcon icon={faTimes} className="me-2" />
          Cancelar
        </Button>
        <Button 
          variant="primary" 
          onClick={savePermissions} 
          disabled={loading || saving}
        >
          {saving ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
                className="me-2"
              />
              Guardando...
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faSave} className="me-2" />
              Guardar Cambios
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default PermissionModal;