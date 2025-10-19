const express = require('express');
const multer = require('multer'); // Importar multer
const path = require('path');     // Importar path
const {
  getPosts,
  getPost,
  getUserPosts,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/posts');

const Post = require('../models/Post');
const advancedResults = require('../middleware/advancedResults');
const { protect, authorize } = require('../middleware/auth');

// Importar el router de comentarios
const commentRouter = require('./comments');

const router = express.Router();

// Configuración de Multer para la carga de imágenes destacadas de posts
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Asegúrate de que esta ruta sea correcta y exista en tu servidor
    const uploadPath = path.join(__dirname, '../../public/posts');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generar un nombre de archivo único para la imagen
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// Filtro para aceptar solo imágenes
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Por favor, sube solo imágenes'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
});

// Puedes aplicar middleware de protección y autorización aquí si es necesario
// router.use(protect);
// router.use(authorize('admin', 'editor', 'autor')); // Ejemplo: solo ciertos roles pueden gestionar posts

// New route to get posts by user ID - Moved to the top
router
  .route('/user/:userId')
  .get(getUserPosts);

// Montar el router de comentarios bajo /:postId/comments
router.use('/:postId/comments', commentRouter);

router
  .route('/')
  .get(advancedResults(Post, [
    { path: 'author', select: 'first_name last_name username avatar' },
    { path: 'categories', select: 'name' },
    { path: 'tags', select: 'name' } // Añadir esta línea para poblar las etiquetas
  ]), getPosts)
  .post(protect, authorize('superadmin', 'admin', 'editor', 'autor'), upload.single('featuredImage'), createPost); // Aplicar multer aquí

router
  .route('/:id')
  .get(getPost) // Considera si necesitas populate aquí también si getPost no lo hace
  .put(protect, authorize('superadmin', 'admin', 'editor', 'autor'), upload.single('featuredImage'), updatePost) // Aplicar multer aquí
  .delete(protect, authorize('superadmin', 'admin', 'editor'), deletePost); // Protege la eliminación si es necesario


module.exports = router;