const express = require('express');
const router = express.Router();

// Importar rutas
const authRoutes = require('./auth');
const userRoutes = require('./users');
const postRoutes = require('./posts');
const categoryRoutes = require('./categories');
const tagRoutes = require('./tags');
const commentRoutes = require('./comments');

// Montar rutas
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/comments', commentRoutes); // Descomentar esta línea

module.exports = router;