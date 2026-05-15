// src/middlewares/upload.middleware.js
// Multer configuration for handling multipart/form-data uploads
// Files are stored in memory (buffer) so we can directly upload to Supabase Storage
const multer = require('multer');

// Memory storage keeps files in RAM as Buffer objects
const storage = multer.memoryStorage();

// Limits: total size up to 20 MB per request, max 20 gallery files
const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per file
    fields: 50, // Increased to allow all project metadata fields
  },
});

// Export field-specific upload handlers used in routes
module.exports = {
  // For creating a project: coverImage (single), layoutImage (multiple), brochure (single), galleryImages (multiple up to 20)
  createProjectUpload: upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'layoutImage', maxCount: 10 },
    { name: 'brochure', maxCount: 1 },
    { name: 'galleryImages', maxCount: 20 },
  ]),
  // For updating a project (same fields, optional)
  updateProjectUpload: upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'layoutImage', maxCount: 10 },
    { name: 'brochure', maxCount: 1 },
    { name: 'galleryImages', maxCount: 20 },
  ]),
};
