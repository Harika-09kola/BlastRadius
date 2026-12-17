const Service = require('../models/Service');
const Project = require('../models/Project');
const Dependency = require('../models/Dependency');
const Simulation = require('../models/Simulation');
const graphService = require('../services/graphService');

const simulateFailure = async (req, res) => {
  try {
    const { projectId, serviceId } = req.body;

    if (!projectId || !serviceId) {
      return res.status(400).json({
        success: false,
        message: 'projectId and serviceId are required'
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

    const [failedService, services, dependencies] = await Promise.all([
      Service.findOne({ _id: serviceId, project: projectId }),
      Service.find({ project: projectId }),
      Dependency.find({ project: projectId })
    ]);

    if (!failedService) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Reverse dependency edges to find services affected by failure.
    const reversedDependencies = dependencies.map((dependency) => ({
      source: dependency.target,
      target: dependency.source
    }));

    const graph = graphService.buildGraph(
      services,
      reversedDependencies
    );

    const affectedIds = graphService.bfs(graph, serviceId)
      .filter((id) => id !== serviceId);

    const affectedServices = services.filter((service) =>
      affectedIds.includes(service._id.toString())
    );

    const totalServices = services.length;
    const affectedCount = affectedServices.length;

    const blastRadiusScore = totalServices > 0
      ? Math.round((affectedCount / totalServices) * 100)
      : 0;

    let severity = 'low';

    if (blastRadiusScore >= 75) severity = 'critical';
    else if (blastRadiusScore >= 50) severity = 'high';
    else if (blastRadiusScore >= 25) severity = 'medium';

    const simulation = await Simulation.create({
      project: projectId,
      failedService: serviceId,
      affectedServices: affectedServices.map((service) => service._id),
      affectedCount,
      totalServices,
      blastRadiusScore,
      severity
    });

    res.status(201).json({
      success: true,
      message: 'Failure simulation completed',
      simulation,
      failedService,
      affectedServices,
      affectedCount,
      totalServices,
      blastRadiusScore,
      severity
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getSimulationHistory = async (req, res) => {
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

    const simulations = await Simulation.find({
      project: project._id
    })
      .populate('failedService', 'name status')
      .populate('affectedServices', 'name status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: simulations.length,
      simulations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { simulateFailure, getSimulationHistory };