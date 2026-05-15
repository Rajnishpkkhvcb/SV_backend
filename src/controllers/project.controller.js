// src/controllers/project.controller.js
const projectService = require('../services/project.service');
const response = require('../utils/response');

module.exports = {
  getProjects: async (req, res, next) => {
    try {
      const projects = await projectService.getAllProjects();
      response.success(res, 'Projects fetched', projects);
    } catch (err) {
      next(err);
    }
  },

  getFeaturedProjects: async (req, res, next) => {
    try {
      const projects = await projectService.getFeaturedProjects();
      response.success(res, 'Featured projects fetched', projects);
    } catch (err) {
      next(err);
    }
  },

  getProjectBySlug: async (req, res, next) => {
    try {
      const project = await projectService.getProjectBySlug(req.params.slug);
      if (!project) return response.notFound(res, 'Project not found');
      response.success(res, 'Project fetched', project);
    } catch (err) {
      next(err);
    }
  },

  createProject: async (req, res, next) => {
    try {
      const project = await projectService.createProject(req.body, req.files);
      response.created(res, 'Project created', project);
    } catch (err) {
      next(err);
    }
  },

  updateProject: async (req, res, next) => {
    try {
      const projectId = parseInt(req.params.id, 10);
      const project = await projectService.updateProject(projectId, req.body, req.files);
      response.success(res, 'Project updated', project);
    } catch (err) {
      next(err);
    }
  },

  deleteProject: async (req, res, next) => {
    try {
      const projectId = parseInt(req.params.id, 10);
      await projectService.deleteProject(projectId);
      response.success(res, 'Project deleted');
    } catch (err) {
      next(err);
    }
  },
};
