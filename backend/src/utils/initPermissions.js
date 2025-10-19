const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');
const Permission = require('../models/Permission');
const Role = require('../models/Role');

// Cargar variables de entorno
dotenv.config();

mongoose.set('strictQuery', true);


// Conectar a la base de datos
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Permisos predeterminados
const defaultPermissions = [
  // Permisos para usuarios
  { name: 'user_create', description: 'Crear usuarios', resource: 'users', action: 'create' },
  { name: 'user_read', description: 'Ver usuarios', resource: 'users', action: 'read' },
  { name: 'user_update', description: 'Actualizar usuarios', resource: 'users', action: 'update' },
  { name: 'user_delete', description: 'Eliminar usuarios', resource: 'users', action: 'delete' },
  { name: 'user_manage', description: 'Gestionar todos los aspectos de usuarios', resource: 'users', action: 'manage' },
  
  // Permisos para roles
  { name: 'role_read', description: 'Ver roles', resource: 'roles', action: 'read' },
  { name: 'role_create', description: 'Crear roles', resource: 'roles', action: 'create' },
  { name: 'role_update', description: 'Actualizar roles', resource: 'roles', action: 'update' },
  { name: 'role_delete', description: 'Eliminar roles', resource: 'roles', action: 'delete' },
  { name: 'role_manage', description: 'Gestionar todos los aspectos de roles', resource: 'roles', action: 'manage' },
  
  // Permisos para permisos
  { name: 'permission_read', description: 'Ver permisos', resource: 'permissions', action: 'read' },
  { name: 'permission_create', description: 'Crear permisos', resource: 'permissions', action: 'create' },
  { name: 'permission_update', description: 'Actualizar permisos', resource: 'permissions', action: 'update' },
  { name: 'permission_delete', description: 'Eliminar permisos', resource: 'permissions', action: 'delete' },
  { name: 'permission_manage', description: 'Gestionar todos los aspectos de permisos', resource: 'permissions', action: 'manage' },
  
  // Permisos para posts/artículos
  { name: 'post_create', description: 'Crear artículos', resource: 'posts', action: 'create' },
  { name: 'post_read', description: 'Ver artículos', resource: 'posts', action: 'read' },
  { name: 'post_update', description: 'Actualizar artículos', resource: 'posts', action: 'update' },
  { name: 'post_delete', description: 'Eliminar artículos', resource: 'posts', action: 'delete' },
  { name: 'post_manage', description: 'Gestionar todos los aspectos de artículos', resource: 'posts', action: 'manage' },
  
  // Permisos para comentarios
  { name: 'comment_create', description: 'Crear comentarios', resource: 'comments', action: 'create' },
  { name: 'comment_read', description: 'Ver comentarios', resource: 'comments', action: 'read' },
  { name: 'comment_update', description: 'Actualizar comentarios', resource: 'comments', action: 'update' },
  { name: 'comment_delete', description: 'Eliminar comentarios', resource: 'comments', action: 'delete' },
  { name: 'comment_manage', description: 'Gestionar todos los aspectos de comentarios', resource: 'comments', action: 'manage' },
  
  // Permisos para categorías
  { name: 'category_create', description: 'Crear categorías', resource: 'categories', action: 'create' },
  { name: 'category_read', description: 'Ver categorías', resource: 'categories', action: 'read' },
  { name: 'category_update', description: 'Actualizar categorías', resource: 'categories', action: 'update' },
  { name: 'category_delete', description: 'Eliminar categorías', resource: 'categories', action: 'delete' },
  { name: 'category_manage', description: 'Gestionar todos los aspectos de categorías', resource: 'categories', action: 'manage' },
];

// Asignación de permisos a roles
const rolePermissions = {
  superadmin: ['*'], // Todos los permisos
  admin: [
    'user_manage', 'role_read', 'role_update',
    'post_manage', 'comment_manage', 'category_manage'
  ],
  editor: [
    'post_manage', 'comment_manage', 'category_manage',
    'user_read'
  ],
  autor: [
    'post_create', 'post_read', 'post_update',
    'comment_create', 'comment_read', 'comment_update',
    'category_read'
  ],
  subscriptor: [
    'post_read', 'comment_create', 'comment_read', 'category_read'
  ]
};

// Inicializar permisos y asignarlos a roles
const initPermissions = async () => {
  try {
    // Limpiar colección de permisos
    await Permission.deleteMany();
    
    // Crear permisos
    const createdPermissions = await Permission.insertMany(defaultPermissions);
    console.log('Permisos creados...'.green.inverse);
    
    // Mapear permisos por nombre para facilitar la búsqueda
    const permissionMap = {};
    createdPermissions.forEach(permission => {
      permissionMap[permission.name] = permission._id;
    });
    
    // Obtener todos los roles
    const roles = await Role.find();
    
    // Asignar permisos a cada rol
    for (const role of roles) {
      let permissionIds = [];
      
      if (role.name === 'superadmin') {
        // Superadmin tiene todos los permisos
        permissionIds = createdPermissions.map(p => p._id);
      } else if (rolePermissions[role.name]) {
        // Asignar permisos específicos al rol
        permissionIds = rolePermissions[role.name]
          .map(permName => permissionMap[permName])
          .filter(id => id); // Filtrar valores undefined
      }
      
      // Actualizar rol con los permisos asignados
      role.permissions = permissionIds;
      await role.save();
      console.log(`Permisos asignados al rol ${role.name}...`.blue);
    }
    
    console.log('Inicialización de permisos completada'.green.bold);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Ejecutar la inicialización
initPermissions();