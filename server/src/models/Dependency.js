const mongoose = require('mongoose');

const dependencySchema = new mongoose.Schema(
  {
    source: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    target: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },
    relationship: {
      type: String,
      default: 'depends_on'
    }
  },
  { timestamps: true }
);

dependencySchema.index(
  { source: 1, target: 1 },
  { unique: true }
);

module.exports = mongoose.model('Dependency', dependencySchema);