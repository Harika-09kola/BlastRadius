const Service = require('../models/Service');
const Project = require('../models/Project');

const createService = async (req, res) => {
  try {
    const { name, type, description, projectId } = req.body;

    if (!name || !projectId) {
      return res.status(400).json({
        success: false,
        message: 'Service name and projectId are required'
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      owner: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied'
      });
    }

    const service = await Service.create({
      name,
      type,
      description,
      project: projectId
    });

    res.status(201).json({
      success: true,
      service
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getServices = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied'
      });
    }

    const services = await Service.find({
      project: project._id
    }).sort({ createdAt: 1 });

    res.json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { createService, getServices };
