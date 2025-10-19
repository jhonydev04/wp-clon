import React from 'react';
import { Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserShield,
  faUserTie,
  faUserEdit,
  faUserPen,
  faUser,
  faUserCog,
  faUserTag,
  faUserGear,
  faUserCheck,
  faUserClock
} from '@fortawesome/free-solid-svg-icons';
import './RoleBadge.css';

// Función para capitalizar el nombre del rol
const capitalizeRole = (roleName) => {
  const roleNames = {
    'superadmin': 'Superadministrador',
    'admin': 'Administrador',
    'editor': 'Editor',
    'autor': 'Autor',
    'subscriptor': 'Subscriptor'
  };
  if (roleNames[roleName]) {
    return roleNames[roleName];
  }
  return roleName.charAt(0).toUpperCase() + roleName.slice(1).toLowerCase();
};

// Función para obtener la variante del badge según el rol
const getRoleBadgetVariant = (roleName) => {
  const variants = {
    'superadmin': 'dark',
    'admin': 'danger',
    'editor': 'warning',
    'autor': 'primary',
    'subscriptor': 'success'
  };
  if (variants[roleName]) {
    return variants[roleName];
  }
  const customColors = ['info', 'secondary', 'indigo', 'purple', 'pink', 'teal'];
  return customColors[1];
};

// Función para obtener el icono según el rol
const getRoleIcon = (roleName) => {
  const icons = {
    'superadmin': faUserShield,
    'admin': faUserTie,
    'editor': faUserEdit,
    'autor': faUserPen,
    'subscriptor': faUser
  };
  if (icons[roleName]) {
    return icons[roleName];
  }
  const customIcons = [faUserCog, faUserTag, faUserGear, faUserCheck, faUserClock];
  const index = roleName.charCodeAt(0) % customIcons.length;
  return customIcons[index];
};

/**
 * Componente para mostrar el rol de un usuario con un estilo consistente
 * @param {Object} props - Propiedades del componente
 * @param {Object|string} props.role - El rol del usuario (objeto o string)
 * @param {string} props.size - Tamaño del badge ('sm', 'md', 'lg')
 * @param {boolean} props.showIcon - Si se debe mostrar el icono
 * @param {string} props.className - Clases adicionales
 */
const RoleBadge = ({ role, size = 'md', showIcon = true, className = '' }) => {
  // Manejar diferentes formatos de rol (objeto o string)
  const roleName = typeof role === 'object' && role !== null 
    ? (role.name || 'subscriptor') 
    : (role || 'subscriptor');
  
  // Obtener la variante de color para el badge
  const badgeVariant = getRoleBadgetVariant(roleName);
  
  // Construir la clase CSS basada en el tamaño
  const sizeClass = `role-badge-${size}`;
  
  return (
    <Badge 
      bg={badgeVariant} 
      className={`role-badge ${sizeClass} ${className}`}
    >
      {showIcon && (
        <FontAwesomeIcon 
          icon={getRoleIcon(roleName)} 
          className="role-icon" 
        />
      )}
      <span className="role-text">{capitalizeRole(roleName)}</span>
    </Badge>
  );
};

export default RoleBadge;