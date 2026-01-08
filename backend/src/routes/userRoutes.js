const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { createUserValidation, uuidValidation } = require('../middleware/validators');

// All routes require authentication and admin role
router.use(authenticate, isAdmin);

router.get('/', getUsers);
router.get('/:id', uuidValidation, getUser);
router.post('/', createUserValidation, createUser);
router.put('/:id', uuidValidation, updateUser);
router.delete('/:id', uuidValidation, deleteUser);

module.exports = router;
