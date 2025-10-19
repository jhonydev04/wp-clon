const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Please add some content for the comment'],
    trim: true,
    maxlength: [500, 'Content can not be more than 500 characters']
  },
  post: {
    type: mongoose.Schema.ObjectId,
    ref: 'Post',
    required: true
  },
  author: { // Cambiado de 'user' a 'author'
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  parentComment: {
    type: mongoose.Schema.ObjectId,
    ref: 'Comment',
    default: null // Para comentarios de nivel superior
  },
  replies: [
    {
      type: mongoose.Schema.ObjectId,
      ref: 'Comment'
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware para manejar respuestas anidadas
CommentSchema.pre('save', async function(next) {
  if (this.parentComment) {
    // Si es una respuesta, añadirla al array de replies del comentario padre
    await this.model('Comment').findByIdAndUpdate(
      this.parentComment,
      { $push: { replies: this._id } },
      { new: true, runValidators: true }
    );
  }
  next();
});

// Middleware para eliminar respuestas anidadas al eliminar un comentario padre
CommentSchema.pre('remove', async function(next) {
  // Eliminar todas las respuestas asociadas a este comentario
  await this.model('Comment').deleteMany({ parentComment: this._id });
  // Si es una respuesta, eliminarla del array de replies del comentario padre
  if (this.parentComment) {
    await this.model('Comment').findByIdAndUpdate(
      this.parentComment,
      { $pull: { replies: this._id } },
      { new: true }
    );
  }
  next();
});

module.exports = mongoose.model('Comment', CommentSchema);