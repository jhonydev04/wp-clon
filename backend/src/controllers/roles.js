const Role = require('../models/Role');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Obtener todos los roles
// @route   GET /api/v1/roles
// @access  Private/Admin
exports.getRoles = asyncHandler(async (req, res, next) => {
  const roles = await Role.find().populate('permissions');
  
  // Transformar los roles para que los permisos sean nombres en lugar de IDs
  const transformedRoles = roles.map(role => {
    const roleObj = role.toObject();
    if (roleObj.permissions) {
      roleObj.permissions = roleObj.permissions.map(permission => 
        typeof permission === 'object' ? permission.name : permission
      );
    }
    return roleObj;
  });
  
  res.status(200).json({
    success: true,
    count: transformedRoles.length,
    data: transformedRoles
  });
});

// @desc    Obtener un rol
// @route   GET /api/v1/roles/:id
// @access  Private/Admin
exports.getRole = asyncHandler(async (req, res, next) => {
  const role = await Role.findById(req.params.id).populate('permissions');
  
  if (!role) {
    return next(
      new ErrorResponse(`No se encontró el rol con id ${req.params.id}`, 404)
    );
  }
  
  // Transformar los permisos a nombres en lugar de IDs
  const roleObj = role.toObject();
  if (roleObj.permissions) {
    roleObj.permissions = roleObj.permissions.map(permission => 
      typeof permission === 'object' ? permission.name : permission
    );
  }
  
  res.status(200).json({
    success: true,
    data: roleObj
  });
});

// @desc    Crear un rol
// @route   POST /api/v1/roles
// @access  Private/Admin
exports.createRole = asyncHandler(async (req, res, next) => {
  const role = await Role.create(req.body);
  
  res.status(201).json({
    success: true,
    data: role
  });
});

// @desc    Actualizar un rol
// @route   PUT /api/v1/roles/:id
// @access  Private/Admin
exports.updateRole = asyncHandler(async (req, res, next) => {
  let role = await Role.findById(req.params.id);
  
  if (!role) {
    return next(
      new ErrorResponse(`No se encontró el rol con id ${req.params.id}`, 404)
    );
  }
  
  // No permitir actualizar roles predeterminados
  if (['superadmin'].includes(role.name)) {
    return next(
      new ErrorResponse(`No se pueden modificar los roles predeterminados`, 400)
    );
  }
  
  role = await Role.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: role
  });
});

// @desc    Eliminar un rol
// @route   DELETE /api/v1/roles/:id
// @access  Private/Admin
exports.deleteRole = asyncHandler(async (req, res, next) => {
  const role = await Role.findById(req.params.id);
  
  if (!role) {
    return next(
      new ErrorResponse(`No se encontró el rol con id ${req.params.id}`, 404)
    );
  }
  
  // No permitir eliminar roles predeterminados
  if (['superadmin', 'admin', 'editor', 'autor', 'subscriptor'].includes(role.name)) {
    return next(
      new ErrorResponse(`No se pueden eliminar los roles predeterminados`, 400)
    );
  }
  
  await role.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Asignar permisos a un rol
// @route   POST /api/v1/roles/:id/permissions
// @access  Private/Admin
exports.assignPermissions = asyncHandler(async (req, res, next) => {
  const { permissions } = req.body;
  
  if (!permissions || !Array.isArray(permissions)) {
    return next(
      new ErrorResponse('Por favor, proporciona un array de IDs de permisos', 400)
    );
  }
  
  let role = await Role.findById(req.params.id);
  
  if (!role) {
    return next(
      new ErrorResponse(`No se encontró el rol con id ${req.params.id}`, 404)
    );
  }
  
  // No permitir modificar permisos del superadmin
  if (role.name === 'superadmin') {
    return next(
      new ErrorResponse('No se pueden modificar los permisos del superadmin', 400)
    );
  }
  
  // Actualizar permisos
  role.permissions = permissions;
  await role.save();
  
  // Devolver el rol actualizado con los permisos poblados
  role = await Role.findById(req.params.id).populate('permissions');
  
  // Transformar los permisos a nombres en lugar de IDs
  const roleObj = role.toObject();
  if (roleObj.permissions) {
    roleObj.permissions = roleObj.permissions.map(permission => 
      typeof permission === 'object' ? permission.name : permission
    );
  }
  
  res.status(200).json({
    success: true,
    data: roleObj
  });
});