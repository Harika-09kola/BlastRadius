const express = require('express');
const router = express.Router();

const {
  createDependency,
  getDependencies
} = require('../controllers/dependencyController');

const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createDependency);
router.get('/:projectId', protect, getDependencies);

module.exports = router;