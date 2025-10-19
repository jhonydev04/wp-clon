// Función para traducir el nombre del recurso
export const translateResource = (resource) => {
  const resourceTranslations = {
    'user': 'usuario',
    'role': 'rol',
    'permission': 'permiso',
    'post': 'publicación',
    'comment': 'comentario',
    'category': 'categoría'
  };
  
  return resourceTranslations[resource] || resource;
};

// Función para traducir la acción
export const translateAction = (action) => {
  const actionTranslations = {
    'create': 'crear',
    'read': 'leer',
    'update': 'actualizar',
    'delete': 'eliminar',
    'manage': 'gestionar'
  };
  
  return actionTranslations[action] || action;
};

// Función para traducir el permiso completo (recurso_acción)
// export const translatePermission = (permission) => {
//   // Si el permiso es '*', significa 'todos los permisos'
//   if (permission === '*') return 'todos los permisos';
  
//   // Dividir el permiso en recurso y acción
//   const [resource, action] = permission.split('_');
  
//   // Si la acción es 'manage', usar una frase específica
//   if (action === 'manage') {
//     return `gestionar ${translateResource(resource)}s`;
//   }
  
//   // Traducir recurso y acción
//   const translatedResource = translateResource(resource);
//   const translatedAction = translateAction(action);
  
//   // Construir el permiso traducido
//   return `${translatedAction} ${translatedResource}`;
// };

// Función para obtener todos los permisos traducidos
export const getAllPermissionsTranslated = () => {
  const permissions = [
    'user_create', 'user_read', 'user_update', 'user_delete', 'user_manage',
    'role_create', 'role_read', 'role_update', 'role_delete', 'role_manage',
    'permission_create', 'permission_read', 'permission_update', 'permission_delete', 'permission_manage',
    'post_create', 'post_read', 'post_update', 'post_delete', 'post_manage',
    'comment_create', 'comment_read', 'comment_update', 'comment_delete', 'comment_manage',
    'category_create', 'category_read', 'category_update', 'category_delete', 'category_manage'
  ];
  
  // Crear un objeto con los permisos traducidos
  const translatedPermissions = {};
  
  permissions.forEach(permission => {
    translatedPermissions[permission] = translatePermission(permission);
  });
  
  return translatedPermissions;
};

// Función para agrupar permisos por recurso
export const getPermissionsByResource = () => {
  const allPermissions = getAllPermissionsTranslated();
  const permissionsByResource = {};
  
  // Agrupar permisos por recurso
  Object.keys(allPermissions).forEach(permission => {
    const [resource] = permission.split('_');
    
    if (!permissionsByResource[resource]) {
      permissionsByResource[resource] = [];
    }
    
    permissionsByResource[resource].push({
      id: permission,
      name: allPermissions[permission]
    });
  });
  
  return permissionsByResource;
};

// Función para obtener el nombre del recurso en español
export const getResourceName = (resource) => {
  const resourceNames = {
    'user': 'Usuarios',
    'role': 'Roles',
    'permission': 'Permisos',
    'post': 'Publicaciones',
    'comment': 'Comentarios',
    'category': 'Categorías'
  };
  
  return resourceNames[resource] || resource;
};

/**
 * Verifica si un usuario tiene un permiso específico
 * @param {Object} user - El objeto de usuario actual
 * @param {String} permission - El código del permiso a verificar
 * @returns {Boolean} - true si tiene permiso, false si no
 */
export const checkPermission = (user, permission) => {
  // Si no hay usuario o no tiene rol, o el rol no tiene permisos, no tiene permisos
  if (!user || !user.role || !user.role.permissions) {
    return false;
  }

  // Si es superadmin, tiene todos los permisos
  if (user.role.name === 'superadmin') {
    return true;
  }

  // Añadir log para ver la lista de permisos del usuario

  // Verificar si el rol del usuario tiene el permiso específico
  // Acomodar si los permisos son strings o objetos con 'code'
  const hasPermission = user.role.permissions.some(p => {
    let permissionCode = p;
    // Si p es un objeto y tiene una propiedad 'code'
    if (typeof p === 'object' && p !== null && p.code) {
      permissionCode = p.code;
    }
  
    return permissionCode === permission;
  });

  return hasPermission;
};

/**
 * Verifica si un usuario es propietario de un recurso
 * @param {Object} user - El objeto de usuario actual
 * @param {Object} resource - El recurso a verificar (post, comentario, etc.)
 * @returns {Boolean} - true si es propietario, false si no
 */
export const isOwner = (user, resource) => {
  if (!user || !resource) {
    return false;
  }
  
  // Verificar si el ID del autor del recurso coincide con el ID del usuario
  return resource.author && 
         (resource.author._id === user._id || resource.author === user._id);
};

/**
 * Verifica si un usuario puede realizar una acción en un recurso
 * (tiene el permiso o es propietario)
 * @param {Object} user - El objeto de usuario actual
 * @param {Object} resource - El recurso a verificar
 * @param {String} permission - El código del permiso a verificar
 * @returns {Boolean} - true si puede realizar la acción, false si no
 */
export const canPerformAction = (user, resource, permission) => {
  return checkPermission(user, permission) || isOwner(user, resource);
};

/**
 * Traduce un nombre de permiso a español
 * @param {String} permissionName - Nombre del permiso (ej: 'categories_read')
 * @returns {String} - Traducción en español
 */
export const translatePermission = (permissionName) => {
  if (!permissionName) return '';
  
  const [resource, action] = permissionName.split('_');
  
  const resources = {
    'users': 'Usuarios',
    'roles': 'Roles',
    'posts': 'Entradas',
    'comments': 'Comentarios',
    'categories': 'Categorías',
    'tags': 'Etiquetas',
    'profile': 'Perfil',
    'dashboard': 'Panel',
    'settings': 'Configuración',
    'permissions': 'Permisos'
  };
  
  const actions = {
    'create': 'Crear',
    'read': 'Ver',
    'update': 'Actualizar',
    'delete': 'Eliminar',
    'manage': 'Gestionar'
  };
  
  const actionText = actions[action] || action;
  
  // return `${actionText} ${resourceText}`;
  return `${actionText}`;
};
