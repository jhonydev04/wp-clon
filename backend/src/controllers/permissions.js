const Permission = require('../models/Permission');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Obtener todos los permisos
// @route   GET /api/v1/permissions
// @access  Private/Admin
exports.getPermissions = asyncHandler(async (req, res, next) => {
  const permissions = await Permission.find();
  
  res.status(200).json({
    success: true,
    count: permissions.length,
    data: permissions
  });
});

// @desc    Obtener un permiso
// @route   GET /api/v1/permissions/:id
// @access  Private/Admin
exports.getPermission = asyncHandler(async (req, res, next) => {
  const permission = await Permission.findById(req.params.id);
  
  if (!permission) {
    return next(
      new ErrorResponse(`No se encontró el permiso con id ${req.params.id}`, 404)
    );
  }
  
  res.status(200).json({
    success: true,
    data: permission
  });
});

// @desc    Crear un permiso
// @route   POST /api/v1/permissions
// @access  Private/Admin
exports.createPermission = asyncHandler(async (req, res, next) => {
  const permission = await Permission.create(req.body);
  
  res.status(201).json({
    success: true,
    data: permission
  });
});

// @desc    Actualizar un permiso
// @route   PUT /api/v1/permissions/:id
// @access  Private/Admin
exports.updatePermission = asyncHandler(async (req, res, next) => {
  let permission = await Permission.findById(req.params.id);
  
  if (!permission) {
    return next(
      new ErrorResponse(`No se encontró el permiso con id ${req.params.id}`, 404)
    );
  }
  
  permission = await Permission.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: permission
  });
});

// @desc    Eliminar un permiso
// @route   DELETE /api/v1/permissions/:id
// @access  Private/Admin
exports.deletePermission = asyncHandler(async (req, res, next) => {
  const permission = await Permission.findById(req.params.id);
  
  if (!permission) {
    return next(
      new ErrorResponse(`No se encontró el permiso con id ${req.params.id}`, 404)
    );
  }
  
  await permission.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});