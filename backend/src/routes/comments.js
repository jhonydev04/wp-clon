const express = require('express');
const {
  getComments,
  addComment,
  updateComment,
  deleteComment,
  getUserComments,
  getAllComments // Añadir la nueva función
} = require('../controllers/comments');

const Comment = require('../models/Comment');

const router = express.Router({ mergeParams: true }); // mergeParams permite acceder a params del router padre (postId)

const advancedResults = require('../middleware/advancedResults');
const { protect, authorize } = require('../middleware/auth');

// Ruta para obtener todos los comentarios (solo para administradores)
router.get('/all', protect, authorize('admin', 'superadmin'), getAllComments);

// New route to get comments by user ID - Moved to the top
router
  .route('/user/:userId')
  .get(getUserComments);

// Rutas para comentarios anidados bajo un post
router
  .route('/')
  .get(advancedResults(Comment, { path: 'author', select: 'first_name last_name avatar' }), getComments)
  .post(protect, addComment);

// Rutas para comentarios individuales (update, delete)
router
  .route('/:id')
  .put(protect, updateComment)
  .delete(protect, deleteComment);


module.exports = router;