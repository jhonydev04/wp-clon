const mongoose = require('mongoose');
const slugify = require('slugify');

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Por favor, añade un nombre para la categoría'],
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
});

// Crear slug a partir del nombre
CategorySchema.pre('save', function(next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});

module.exports = mongoose.model('Category', CategorySchema);