const mongoose = require('mongoose');

const TagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Por favor, añade un nombre para el tag'],
    unique: true,
    trim: true,
    maxlength: [50, 'El nombre no puede tener más de 50 caracteres']
  },
  slug: {
    type: String,
    unique: true
  },
  description: {
    type: String,
    maxlength: [500, 'La descripción no puede tener más de 500 caracteres']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Middleware para generar slug antes de guardar
TagSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-');
  }
  next();
});

// Definir virtual para posts relacionados
TagSchema.virtual('posts', {
  ref: 'Post',
  localField: '_id',
  foreignField: 'tags',
  justOne: false
});

module.exports = mongoose.model('Tag', TagSchema);