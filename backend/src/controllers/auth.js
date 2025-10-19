const User = require('../models/User');
const Role = require('../models/Role');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');
const fs = require('fs');
const path = require('path');

// @desc    Registrar usuario
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { first_name, last_name, username, email, password, birthday } = req.body;

    // Verificar si el email ya existe
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
    return next(new ErrorResponse('El correo electrónico ya está registrado', 400));
    }

    // Verificar si el username ya existe
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
    return next(new ErrorResponse('El nombre de usuario ya está en uso', 400));
    }

  // Verificar si hay usuarios en la base de datos
  const userCount = await User.countDocuments();
  
  // Determinar el rol basado en si es el primer usuario o no
  let role;
  if (userCount === 0) {
    // Si es el primer usuario, asignar rol de administrador
    role = await Role.findOne({ name: 'admin' });
  } else {
    // Si no es el primer usuario, asignar rol de subscriptor
    role = await Role.findOne({ name: 'subscriptor' });
  }

  if (!role) {
    return next(new ErrorResponse('Rol no encontrado', 404));
  }

  // Crear usuario
  const user = await User.create({
    first_name,
    last_name,
    username,
    email,
    password,
    birthday,
    role: role._id
  });

  sendTokenResponse(user, 200, res);
});

// @desc    Login usuario
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validar email y password
  if (!email || !password) {
    return next(new ErrorResponse('Por favor, proporciona un email y una contraseña', 400));
  }

  // Verificar usuario
  const user = await User.findOne({ email }).select('+password').populate('role');

  if (!user) {
    return next(new ErrorResponse('Credenciales inválidas', 401));
  }

  // Verificar si la contraseña coincide
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return next(new ErrorResponse('Credenciales inválidas', 401));
  }

  sendTokenResponse(user, 200, res);
});

// @desc    Obtener usuario actual
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'role',
    populate: {
      path: 'permissions'
    }
  });

  // Construir la URL completa del avatar si existe
  let avatarUrl = null;
  if (user.avatar) {
    if (user.avatar.startsWith('http')) {
      avatarUrl = user.avatar;
    } else {
      const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
      avatarUrl = `${baseUrl}/avatars/${user.avatar}`;
    }
  }

  // Transformar los permisos de IDs a códigos
  let userRole = null;
  if (user.role) {
    userRole = {
      ...user.role.toObject(),
      permissions: user.role.permissions.map(permission => permission.name)
    };
  }

  // Devolver los datos del usuario con la URL completa del avatar
  res.status(200).json({
    success: true,
    data: {
      id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      email: user.email,
      avatar: avatarUrl,
      role: userRole,
      birthday: user.birthday
    }
  });
});

// @desc    Cerrar sesión / limpiar cookie
// @route   GET /api/v1/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});

// Función auxiliar para enviar token de respuesta
const sendTokenResponse = (user, statusCode, res) => {
  // Crear token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  // Construir la URL completa del avatar si existe
  let avatarUrl = null;
  if (user.avatar) {
    // Si el avatar ya es una URL completa, no la modifiques
    if (user.avatar.startsWith('http')) {
      avatarUrl = user.avatar;
    } else {
      const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
      avatarUrl = `${baseUrl}/avatars/${user.avatar}`;
    }
  }

  // Transformar los permisos de IDs a códigos si el usuario tiene un rol con permisos
  let userRole = null;
  if (user.role) {
    // Si el rol es un objeto (ya poblado)
    if (typeof user.role === 'object' && user.role !== null) {
      userRole = {
        ...user.role.toObject(),
        permissions: user.role.permissions.map(permission => 
          typeof permission === 'object' ? permission.name : permission
        )
      };
    } else {
      // Si el rol es solo un ID, no podemos transformar los permisos aquí
      userRole = user.role;
    }
  }

  // Incluir datos del usuario en la respuesta
  res.status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      data: {
        id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        email: user.email,
        avatar: avatarUrl,
        role: userRole,
        birthday: user.birthday
      }
    });
};



// @desc    Actualizar detalles del usuario
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const { first_name, last_name, username, email, birthday } = req.body;

  // Verificar si el email ya existe (si se está cambiando)
  if (email !== req.user.email) {
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return next(new ErrorResponse('El correo electrónico ya está registrado', 400));
    }
  }

  // Verificar si el username ya existe (si se está cambiando)
  if (username !== req.user.username) {
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return next(new ErrorResponse('El nombre de usuario ya está en uso', 400));
    }
  }

  // Actualizar usuario
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { first_name, last_name, username, email, birthday },
    { new: true, runValidators: true }
  ).populate('role');

  // Construir la URL completa del avatar si existe
  let avatarUrl = null;
  if (user.avatar) {
    if (user.avatar.startsWith('http')) {
      avatarUrl = user.avatar;
    } else {
      const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
      avatarUrl = `${baseUrl}/avatars/${user.avatar}`;
    }
  }

  res.status(200).json({
    success: true,
    data: {
      id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      email: user.email,
      avatar: avatarUrl,
      birthday: user.birthday,
      role: user.role
    }
  });
});

// @desc    Actualizar contraseña del usuario
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Verificar que se proporcionaron ambas contraseñas
  if (!currentPassword || !newPassword) {
    return next(new ErrorResponse('Por favor proporciona la contraseña actual y la nueva', 400));
  }

  // Obtener usuario con la contraseña
  const user = await User.findById(req.user.id).select('+password');

  // Verificar si la contraseña actual es correcta
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return next(new ErrorResponse('La contraseña actual es incorrecta', 401));
  }

  // Establecer la nueva contraseña
  user.password = newPassword;
  await user.save();

  // Enviar respuesta
  res.status(200).json({
    success: true,
    message: 'Contraseña actualizada correctamente'
  });
});


// @desc    Update user avatar
// @route   PUT /api/v1/auth/updateavatar
// @access  Private
exports.updateAvatar = asyncHandler(async (req, res, next) => {
  // req.file contiene la información del archivo subido por Multer
  if (!req.file) {
    return next(new ErrorResponse('Por favor, sube una imagen', 400));
  }

  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('Usuario no encontrado', 404));
  }

  // Eliminar el avatar anterior si no es el predeterminado
  if (user.avatar && user.avatar !== 'no-photo.jpg') {
    const oldAvatarPath = path.join(__dirname, '../../public/avatars', path.basename(user.avatar));
    fs.unlink(oldAvatarPath, (err) => {
      if (err) console.error('Error al eliminar el avatar anterior:', err);
    });
  }

  // Actualizar el campo avatar del usuario con el nuevo nombre de archivo
  // La URL se construye en el frontend o se sirve estáticamente desde public/avatars
  user.avatar = req.file.filename;

  await user.save();

  res.status(200).json({
    success: true,
    data: user
  });
});