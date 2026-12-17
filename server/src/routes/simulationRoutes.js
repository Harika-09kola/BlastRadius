const express = require('express');
const router = express.Router();

const {
  simulateFailure,
  getSimulationHistory
} = require('../controllers/simulationController');

const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, simulateFailure);
router.get('/history/:projectId', protect, getSimulationHistory);

module.exports = router;