const Dependency = require('../models/Dependency');
const Service = require('../models/Service');
const Project = require('../models/Project');
const graphService = require('../services/graphService');

const createDependency = async (req, res) => {
  try {
    const { projectId, sourceId, targetId } = req.body;

    if (!projectId || !sourceId || !targetId) {
      return res.status(400).json({
        success: false,
        message: 'projectId, sourceId and targetId are required'
      });
    }

    if (sourceId === targetId) {
      return res.status(400).json({
        success: false,
        message: 'A service cannot depend on itself'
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

    const [source, target] = await Promise.all([
      Service.findOne({ _id: sourceId, project: projectId }),
      Service.findOne({ _id: targetId, project: projectId })
    ]);

    if (!source || !target) {
      return res.status(404).json({
        success: false,
        message: 'Both services must belong to this project'
      });
    }

    const existing = await Dependency.findOne({
      source: sourceId,
      target: targetId
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Dependency already exists'
      });
    }

    const [services, dependencies] = await Promise.all([
      Service.find({ project: projectId }),
      Dependency.find({ project: projectId })
    ]);

    const graph = graphService.buildGraph(services, dependencies);
    const reachable = graphService.bfs(graph, targetId);

    if (reachable.includes(sourceId)) {
      return res.status(400).json({
        success: false,
        message: 'Dependency rejected: it would create a cycle'
      });
    }

    const dependency = await Dependency.create({
      source: sourceId,
      target: targetId,
      project: projectId
    });

    res.status(201).json({
      success: true,
      message: 'Dependency created successfully',
      dependency
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getDependencies = async (req, res) => {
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

    const dependencies = await Dependency.find({
      project: project._id
    })
      .populate('source', 'name status')
      .populate('target', 'name status');

    res.json({
      success: true,
      count: dependencies.length,
      dependencies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { createDependency, getDependencies };