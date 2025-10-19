const express = require('express');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categories');

const Category = require('../models/Category');
const advancedResults = require('../middleware/advancedResults');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .get(advancedResults(Category), getCategories)
  .post(protect, authorize('superadmin', 'admin', 'editor'), createCategory);

router
  .route('/:id')
  .get(getCategory)
  .put(protect, authorize('superadmin', 'admin', 'editor'), updateCategory)
  .delete(protect, authorize('superadmin', 'admin'), deleteCategory);

module.exports = router;