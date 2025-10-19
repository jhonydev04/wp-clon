const express = require('express');
const {
  getTags,
  createTag,
  searchTags,
  updateTag, // Importar updateTag
  deleteTag  // Importar deleteTag
} = require('../controllers/tags');

const router = express.Router();

router.route('/')
  .get(getTags)
  .post(createTag);

router.route('/search').get(searchTags);

router.route('/:id') // Nueva ruta para operaciones por ID
  .put(updateTag)    // Añadir ruta PUT para actualizar
  .delete(deleteTag); // Añadir ruta DELETE para eliminar

module.exports = router;