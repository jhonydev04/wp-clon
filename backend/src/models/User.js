const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  first_name: {
    type: String,
    required: [true, 'Por favor, añade un nombre']
  },
  last_name: {
    type: String,
    required: [true, 'Por favor, añade apellidos']
  },
  username: {
    type: String,
    required: [true, 'Por favor, añade un nombre de usuario'],
    unique: true,
    trim: true,
    maxlength: [50, 'El nombre de usuario no puede tener más de 50 caracteres']
  },
  email: {
    type: String,
    required: [true, 'Por favor, añade un email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Por favor, añade un email válido'
    ]
  },
  password: {
    type: String,
    required: [true, 'Por favor, añade una contraseña'],
    minlength: 6,
    select: false
  },
  birthday: {
    type: Date,
    required: [true, 'Por favor, añade una fecha de nacimiento']
  },
  role: {
    type: mongoose.Schema.ObjectId,
    ref: 'Role',
    required: true
  },
  avatar: {
    type: String,
    default: 'avatar_default.png'
  }
}, {
  timestamps: true // Esto agrega createdAt y updatedAt automáticamente
});

// Encriptar contraseña usando bcrypt
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Firmar JWT y devolver
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Comparar contraseña ingresada con la contraseña hasheada en la base de datos
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);