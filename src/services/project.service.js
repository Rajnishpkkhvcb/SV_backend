// src/services/project.service.js
const prisma = require('../config/db');
const slugify = require('../utils/slugify');
const uploadService = require('./upload.service');

module.exports = {
  getAllProjects: async () => {
    return await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  getFeaturedProjects: async () => {
    return await prisma.project.findMany({
      where: { featured: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  getProjectBySlug: async (slug) => {
    return await prisma.project.findUnique({
      where: { slug },
      include: { enquiries: true },
    });
  },

  createProject: async (data, files) => {
    if (!data.name) throw new Error('Project name is required');
    
    const slug = slugify(data.name);
    const existing = await prisma.project.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const fileUrls = await uploadService.uploadProjectFiles(finalSlug, files);

    return await prisma.project.create({
      data: {
        ...data,
        slug: finalSlug,
        featured: data.featured === 'true' || data.featured === true,
        amenities: Array.isArray(data.amenities) ? data.amenities : (data.amenities ? data.amenities.split(',') : []),
        ...fileUrls,
      },
    });
  },

  updateProject: async (id, data, files) => {
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) throw new Error('Project not found');

    let fileUrls = {};
    if (files && Object.keys(files).length > 0) {
      fileUrls = await uploadService.uploadProjectFiles(project.slug, files);
    }

    return await prisma.project.update({
      where: { id },
      data: {
        ...data,
        featured: data.featured !== undefined ? (data.featured === 'true' || data.featured === true) : project.featured,
        amenities: data.amenities ? (Array.isArray(data.amenities) ? data.amenities : data.amenities.split(',')) : project.amenities,
        ...fileUrls,
      },
    });
  },

  deleteProject: async (id) => {
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) throw new Error('Project not found');

    // Optional: Delete files from storage
    await uploadService.deleteFolder('project-images', project.slug);
    await uploadService.deleteFolder('project-brochures', project.slug);

    return await prisma.project.delete({ where: { id } });
  },
};
