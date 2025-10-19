const express = require('express');
const {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission
} = require('../controllers/permissions');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'superadmin'));

router
  .route('/')
  .get(getPermissions)
  .post(createPermission);

router
  .route('/:id')
  .get(getPermission)
  .put(updatePermission)
  .delete(deletePermission);

module.exports = router;