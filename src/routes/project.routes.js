// src/routes/project.routes.js
const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { createProjectUpload, updateProjectUpload } = require('../middlewares/upload.middleware');

router.get('/', projectController.getProjects);
router.get('/featured', projectController.getFeaturedProjects);
router.get('/:slug', projectController.getProjectBySlug);

// Admin routes
router.post('/',authMiddleware, createProjectUpload, projectController.createProject);
router.put('/:id',authMiddleware, updateProjectUpload, projectController.updateProject);
router.delete('/:id',authMiddleware, projectController.deleteProject);


module.exports = router;
