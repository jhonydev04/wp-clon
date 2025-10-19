import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Form,
  InputGroup,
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
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import Swal from "sweetalert2";
import "./RoleManagement.css";
import { useAuth } from "../../../contexts/AuthContext";
// import {
//   capitalizeRole,
//   getRoleBadgetVariant,
//   getRoleIcon,
// } from "../../../utils/roleUtils";
import RoleBadge from "../../../components/common/RoleBadge";
import RoleModal from "../../../components/Roles/RoleModal";
import PermissionModal from "../../../components/Roles/PermissionModal";
import { translatePermission } from "../../../utils/permissionUtils";
import RoleList from "../../../components/Roles/RoleList";

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [filterText, setFilterText] = useState("");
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

  // Paso 3: Modificar el componente RoleManagement
  
  //Ahora, vamos a modificar el componente RoleManagement para que utilice el nuevo componente RoleList:
  
  return (
    <div>
      <RoleList />
    </div>
  );
};

export default RoleManagement;
