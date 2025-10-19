// const express = require('express');
// const router = express.Router();
// const { register, login, logout, getMe, forgotPassword, resetPassword, updateDetails, updatePassword, updateAvatar } = require('../controllers/auth');

// const { protect } = require('../middleware/auth');

// const multer = require('multer');
// const path = require('path');

// // Configuración de Multer para la carga de avatares
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     // Asegúrate de que esta ruta sea correcta y exista
//     const uploadPath = path.join(__dirname, '../../public/avatars');
//     console.log('Multer Destination:', uploadPath); // Log de depuración
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     // Nombre del archivo: user_<userId>.<extensión>
//     const userId = req.user ? req.user.id : 'unknown'; // Manejar caso donde req.user no está definido
//     const ext = path.extname(file.originalname);
//     const filename = `user_${userId}${ext}`;
//     console.log('Multer Filename:', filename); // Log de depuración
//     cb(null, filename);
//   }
// });

// // Filtro para aceptar solo imágenes
// const fileFilter = (req, file, cb) => {
//   if (file.mimetype.startsWith('image/')) {
//     cb(null, true);
//   } else {
//     cb(new Error('Por favor, sube solo imágenes'), false);
//   }
// };

// const upload = multer({
//   storage: storage,
//   limits: {
//     fileSize: 5 * 1024 * 1024 // 5MB
//   },
//   fileFilter: fileFilter
// });

// router.post('/register', register);
// router.post('/login', login);
// router.get('/logout', logout);
// router.get('/me', protect, getMe);

// // Añadir las nuevas rutas
// router.put('/updatedetails', protect, updateDetails);
// router.put('/updatepassword', protect, updatePassword);

// router.put('/updateavatar', protect, upload.single('avatar'), updateAvatar);

// module.exports = router;

const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  updateAvatar,
  removeAvatar,
  updateDetails,
  updatePassword
} = require('../controllers/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);

// Añadir las nuevas rutas
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/avatars'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/avatar', protect, upload.single('avatar'), updateAvatar);
router.put('/updateavatar', protect,
  (req, res, next) => {
    console.log('Llegando al middleware de Multer para /updateavatar');
    console.log('Content-Type:', req.headers['content-type']); // Añadir este log
    // Opcional: console.log('Request Body:', req.body); // Puedes añadir este también, aunque puede estar vacío antes de Multer
    next();
  },
  upload.single('avatar'),
  updateAvatar
);

module.exports = router;