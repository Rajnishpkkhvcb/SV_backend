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

    const { newLayoutNames, ...cleanData } = data;

    // Apply layout names if provided
    if (fileUrls.layoutImageUrls && fileUrls.layoutImageUrls.length > 0 && newLayoutNames) {
      let parsedNames = [];
      try {
        parsedNames = JSON.parse(newLayoutNames);
      } catch (e) {
        parsedNames = Array.isArray(newLayoutNames) ? newLayoutNames : [newLayoutNames];
      }
      fileUrls.layoutImageUrls = fileUrls.layoutImageUrls.map((url, idx) => {
        const name = parsedNames[idx];
        return name ? `${url}?name=${encodeURIComponent(name.trim())}` : url;
      });
    }

    return await prisma.project.create({
      data: {
        ...cleanData,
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

    const { 
      existingGalleryImageUrls, 
      existingLayoutImageUrls, 
      newLayoutNames,
      ...cleanData 
    } = data;

    // Handle Cover Image: if frontend sends coverImageUrl explicitly (could be existing URL or null)
    let coverImageUrl = project.coverImageUrl;
    if (cleanData.hasOwnProperty('coverImageUrl')) {
      coverImageUrl = cleanData.coverImageUrl === 'null' || cleanData.coverImageUrl === '' ? null : cleanData.coverImageUrl;
    }
    if (fileUrls.coverImageUrl) {
      coverImageUrl = fileUrls.coverImageUrl;
    }

    // Handle Brochure: if frontend sends brochureUrl explicitly (could be existing URL or null)
    let brochureUrl = project.brochureUrl;
    if (cleanData.hasOwnProperty('brochureUrl')) {
      brochureUrl = cleanData.brochureUrl === 'null' || cleanData.brochureUrl === '' ? null : cleanData.brochureUrl;
    }
    if (fileUrls.brochureUrl) {
      brochureUrl = fileUrls.brochureUrl;
    }

    // Parse and merge gallery images
    let finalGalleryImageUrls = project.galleryImageUrls;
    if (existingGalleryImageUrls !== undefined) {
      let existingGallery = [];
      try {
        existingGallery = JSON.parse(existingGalleryImageUrls);
      } catch (e) {
        existingGallery = Array.isArray(existingGalleryImageUrls)
          ? existingGalleryImageUrls
          : [existingGalleryImageUrls].filter(Boolean);
      }
      const newGallery = fileUrls.galleryImageUrls || [];
      finalGalleryImageUrls = [...existingGallery, ...newGallery];
    } else if (fileUrls.galleryImageUrls) {
      finalGalleryImageUrls = [...project.galleryImageUrls, ...fileUrls.galleryImageUrls];
    }

    // Parse and merge layout images with name params
    let finalLayoutImageUrls = project.layoutImageUrls;
    if (existingLayoutImageUrls !== undefined) {
      let existingLayouts = [];
      try {
        existingLayouts = JSON.parse(existingLayoutImageUrls);
      } catch (e) {
        existingLayouts = Array.isArray(existingLayoutImageUrls)
          ? existingLayoutImageUrls
          : [existingLayoutImageUrls].filter(Boolean);
      }

      let newLayouts = fileUrls.layoutImageUrls || [];
      if (newLayouts.length > 0 && newLayoutNames) {
        let parsedNames = [];
        try {
          parsedNames = JSON.parse(newLayoutNames);
        } catch (e) {
          parsedNames = Array.isArray(newLayoutNames) ? newLayoutNames : [newLayoutNames];
        }
        newLayouts = newLayouts.map((url, idx) => {
          const name = parsedNames[idx];
          return name ? `${url}?name=${encodeURIComponent(name.trim())}` : url;
        });
      }
      finalLayoutImageUrls = [...existingLayouts, ...newLayouts];
    } else if (fileUrls.layoutImageUrls) {
      let newLayouts = fileUrls.layoutImageUrls;
      if (newLayoutNames) {
        let parsedNames = [];
        try {
          parsedNames = JSON.parse(newLayoutNames);
        } catch (e) {
          parsedNames = Array.isArray(newLayoutNames) ? newLayoutNames : [newLayoutNames];
        }
        newLayouts = newLayouts.map((url, idx) => {
          const name = parsedNames[idx];
          return name ? `${url}?name=${encodeURIComponent(name.trim())}` : url;
        });
      }
      finalLayoutImageUrls = [...project.layoutImageUrls, ...newLayouts];
    }

    // Prevent direct update of image fields through cleanData, we set them explicitly
    delete cleanData.coverImageUrl;
    delete cleanData.brochureUrl;
    delete cleanData.galleryImageUrls;
    delete cleanData.layoutImageUrls;
    delete cleanData.existingGalleryImageUrls;
    delete cleanData.existingLayoutImageUrls;
    delete cleanData.newLayoutNames;

    return await prisma.project.update({
      where: { id },
      data: {
        ...cleanData,
        coverImageUrl,
        brochureUrl,
        galleryImageUrls: finalGalleryImageUrls,
        layoutImageUrls: finalLayoutImageUrls,
        featured: data.featured !== undefined ? (data.featured === 'true' || data.featured === true) : project.featured,
        amenities: data.amenities ? (Array.isArray(data.amenities) ? data.amenities : data.amenities.split(',')) : project.amenities,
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
