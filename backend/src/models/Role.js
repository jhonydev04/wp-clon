const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Por favor, añade un nombre de rol'],
    unique: true,
    // Se ha eliminado la restricción enum para permitir nombres personalizados
    // enum: ['superadmin', 'admin', 'editor', 'autor', 'subscriptor'],
    default: 'subscriptor'
  },
  description: {
    type: String,
    required: [true, 'Por favor, añade una descripción del rol']
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Role', RoleSchema);