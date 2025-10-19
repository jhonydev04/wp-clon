const jwt = require('jsonwebtoken');
const asyncHandler = require('./async');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');

// Proteger rutas
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Obtener token del header
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.token) {
    // Obtener token de la cookie
    token = req.cookies.token;
  }

  // Verificar que el token existe
  if (!token) {
    return next(new ErrorResponse('No autorizado para acceder a esta ruta', 401));
  }

  try {
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id);

    next();
  } catch (err) {
    return next(new ErrorResponse('No autorizado para acceder a esta ruta', 401));
  }
});

// Otorgar acceso a roles específicos
exports.authorize = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).populate({
      path: 'role',
      populate: {
        path: 'permissions'
      }
    });
    
    if (!user) {
      return next(
        new ErrorResponse('Usuario no encontrado', 404)
      );
    }
    
    // Verificar si el usuario tiene un rol permitido
    if (!roles.includes(user.role.name)) {
      return next(
        new ErrorResponse(
          `El rol ${user.role.name} no está autorizado para acceder a esta ruta`,
          403
        )
      );
    }
    
    // Añadir los permisos del usuario al objeto req para uso posterior
    req.userPermissions = user.role.permissions || [];
    
    next();
  });
};

// Verificar permisos específicos
exports.checkPermission = (resource, action) => {
  return asyncHandler(async (req, res, next) => {
    // Si el usuario es superadmin, permitir todo
    if (req.user.role.name === 'superadmin') {
      return next();
    }
    
    // Verificar si el usuario tiene el permiso específico
    const hasPermission = req.userPermissions.some(
      permission => 
        permission.resource === resource && 
        (permission.action === action || permission.action === 'manage')
    );
    
    if (!hasPermission) {
      return next(
        new ErrorResponse(
          `No tienes permiso para ${action} en ${resource}`,
          403
        )
      );
    }
    
    next();
  });
};