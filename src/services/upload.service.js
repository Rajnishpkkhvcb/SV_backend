// src/services/upload.service.js
const supabase = require('../config/supabase');
const path = require('path');

const uploadFile = async (file, bucket, folderPath) => {
  const fileExt = path.extname(file.originalname);
  const fileName = `${folderPath}${fileExt}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  if (error) throw error;

  const { data: publicData } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return publicData.publicUrl;
};

module.exports = {
  uploadProjectFiles: async (slug, files) => {
    const timestamp = Date.now();
    const urls = {};

    // Upload Cover Image
    if (files.coverImage && files.coverImage[0]) {
      urls.coverImageUrl = await uploadFile(
        files.coverImage[0],
        'project-images',
        `${slug}/cover-${timestamp}`
      );
    }

    // Upload Layout Images (Multiple)
    if (files.layoutImage && files.layoutImage.length > 0) {
      const uploadPromises = files.layoutImage.map((file, index) =>
        uploadFile(
          file,
          'project-images',
          `${slug}/layout-${index}-${timestamp}`
        )
      );
      urls.layoutImageUrls = await Promise.all(uploadPromises);
    }

    // Upload Brochure
    if (files.brochure && files.brochure[0]) {
      urls.brochureUrl = await uploadFile(
        files.brochure[0],
        'project-brochures',
        `${slug}/brochure-${timestamp}`
      );
    }

    // Upload Gallery Images
    if (files.galleryImages && files.galleryImages.length > 0) {
      const uploadPromises = files.galleryImages.map((file, index) =>
        uploadFile(
          file,
          'project-images',
          `${slug}/gallery-${index}-${timestamp}`
        )
      );
      urls.galleryImageUrls = await Promise.all(uploadPromises);
    }

    return urls;
  },

  deleteFolder: async (bucket, folderPath) => {
    const { data: list, error: listError } = await supabase.storage
      .from(bucket)
      .list(folderPath);

    if (listError) return;

    if (list && list.length > 0) {
      const filesToRemove = list.map((x) => `${folderPath}/${x.name}`);
      await supabase.storage.from(bucket).remove(filesToRemove);
    }
  },
};
