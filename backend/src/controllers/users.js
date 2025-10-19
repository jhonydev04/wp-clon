const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Comment = require('../models/Comment'); // Importar el modelo Comment

// @desc    Obtener todos los usuarios
// @route   GET /api/v1/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().populate({
    path: 'role',
    populate: {
      path: 'permissions'
    }
  });

  // Construir la URL completa del avatar para cada usuario
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const usersWithAvatarUrl = users.map(user => {
    let avatarUrl = null;
    if (user.avatar) {
      if (user.avatar.startsWith('http')) {
        avatarUrl = user.avatar;
      } else {
        avatarUrl = `${baseUrl}/avatars/${user.avatar}`;
      }
    }
    
    // Convertir el documento de Mongoose a objeto plano y reemplazar el campo avatar
    const userObj = user.toObject();
    userObj.avatar = avatarUrl;
    
    // Transformar los permisos de IDs a códigos
    if (userObj.role && userObj.role.permissions) {
      userObj.role.permissions = userObj.role.permissions.map(permission => 
        typeof permission === 'object' ? permission.name : permission
      );
    }
    
    return userObj;
  });

  res.status(200).json({
    success: true,
    count: usersWithAvatarUrl.length,
    data: usersWithAvatarUrl
  });
});

// @desc    Obtener un usuario por ID
// @route   GET /api/v1/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).populate({
    path: 'role',
    populate: {
      path: 'permissions'
    }
  });
  
  if (!user) {
    return next(new ErrorResponse(`No se encontró un usuario con el ID ${req.params.id}`, 404));
  }

  // Transformar los permisos de IDs a códigos
  const userObj = user.toObject();
  if (userObj.role && userObj.role.permissions) {
    userObj.role.permissions = userObj.role.permissions.map(permission => 
      typeof permission === 'object' ? permission.name : permission
    );
  }

  res.status(200).json({
    success: true,
    data: userObj
  });
});

// @desc    Obtener comentarios del usuario autenticado
// @route   GET /api/v1/users/me/comments
// @access  Private
exports.getUserComments = asyncHandler(async (req, res, next) => {
  // Obtener comentarios donde el autor es el usuario autenticado
  const comments = await Comment.find({ author: req.user.id })
    .populate({
      path: 'author',
      select: 'first_name last_name avatar' // Incluir first_name y last_name
    })
    .populate({
      path: 'post',
      select: '_id title' // Poblar el post con su ID y título
    })
    .sort('-createdAt'); // Ordenar por fecha descendente

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});

// @desc    Crear un usuario
// @route   POST /api/v1/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);
  
  res.status(201).json({
    success: true,
    data: user
  });
});

// @desc    Actualizar un usuario
// @route   PUT /api/v1/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
  let user = await User.findById(req.params.id);
  
  if (!user) {
    return next(new ErrorResponse(`No se encontró un usuario con el ID ${req.params.id}`, 404));
  }
  
  // Si se proporciona una contraseña, hashearla antes de actualizar
  if (req.body.password) {
    user.password = req.body.password;
    await user.save();
    
    // Eliminar la contraseña del objeto para que no se actualice de nuevo
    delete req.body.password;
  }
  
  // Actualizar los demás campos
  user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate({
    path: 'role',
    populate: {
      path: 'permissions'
    }
  });
  
  // Transformar los permisos de IDs a códigos
  const userObj = user.toObject();
  if (userObj.role && userObj.role.permissions) {
    userObj.role.permissions = userObj.role.permissions.map(permission => 
      typeof permission === 'object' ? permission.name : permission
    );
  }
  
  res.status(200).json({
    success: true,
    data: userObj
  });
});

// @desc    Eliminar un usuario
// @route   DELETE /api/v1/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).populate('role');
  
  if (!user) {
    return next(new ErrorResponse(`No se encontró un usuario con el ID ${req.params.id}`, 404));
  }

  // // No permitir que un usuario se elimine a sí mismo
  // if (req.user.id === req.params.id) {
  //   return next(new ErrorResponse('No puedes eliminarte a ti mismo.', 403));
  // }

  // // Obtener roles del usuario autenticado y del usuario a eliminar
  // const reqUserRole = typeof req.user.role === 'object' ? req.user.role.name : req.user.role;
  // const targetUserRole = user.role && (typeof user.role === 'object' ? user.role.name : user.role);

  // // Lógica para superadmin
  // if (reqUserRole === 'superadmin') {
  //   if (targetUserRole === 'superadmin') {
  //     return next(new ErrorResponse('Un superadministrador no puede eliminar a otro superadministrador.', 403));
  //   }
  //   // Puede eliminar cualquier otro usuario (excepto a sí mismo, ya controlado arriba)
  // } else if (reqUserRole === 'admin') {
  //   // Un admin no puede eliminar a otros admins ni a superadmins
  //   if (targetUserRole === 'admin' || targetUserRole === 'superadmin') {
  //     return next(new ErrorResponse('Un administrador no puede eliminar a otros administradores ni a superadministradores.', 403));
  //   }
  //   // Puede eliminar usuarios de menor rango
  // } else {
  //   // Otros roles no pueden eliminar usuarios
  //   return next(new ErrorResponse('No tienes permisos para eliminar usuarios.', 403));
  // }

  await user.deleteOne();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});