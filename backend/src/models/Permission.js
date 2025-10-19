const mongoose = require('mongoose');

const PermissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Por favor, añade un nombre de permiso'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Por favor, añade una descripción del permiso']
  },
  resource: {
    type: String,
    required: [true, 'Por favor, especifica el recurso al que aplica este permiso'],
    trim: true
  },
  action: {
    type: String,
    required: [true, 'Por favor, especifica la acción permitida'],
    enum: ['create', 'read', 'update', 'delete', 'manage', '*'],
    default: 'read'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Índice compuesto para evitar duplicados de resource+action
PermissionSchema.index({ resource: 1, action: 1 }, { unique: true });

module.exports = mongoose.model('Permission', PermissionSchema);