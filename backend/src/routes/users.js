const express = require('express');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUserComments // Importar la nueva función controladora
} = require('../controllers/users');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Ruta para obtener comentarios del usuario autenticado
// Esta ruta solo requiere protección (autenticación), no autorización de admin
router.get('/me/comments', protect, getUserComments);

// Proteger las siguientes rutas y autorizar solo a administradores
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router
  .route('/')
  .get(getUsers)
  .post(createUser);

router
  .route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;