const mongoose = require('mongoose');

const simulationSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },
    failedService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    affectedServices: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service'
    }],
    affectedCount: {
      type: Number,
      default: 0
    },
    totalServices: {
      type: Number,
      default: 0
    },
    blastRadiusScore: {
      type: Number,
      default: 0
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Simulation', simulationSchema);