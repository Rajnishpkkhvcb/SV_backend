// src/services/enquiry.service.js
const prisma = require('../config/db');

module.exports = {
  createEnquiry: async (data) => {
    if (!data.name || !data.message) {
      throw new Error('Name and message are required');
    }
    return await prisma.enquiry.create({
      data,
    });
  },

  getAllEnquiries: async () => {
    return await prisma.enquiry.findMany({
      include: { project: { select: { name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  updateEnquiryStatus: async (id, status) => {
    return await prisma.enquiry.update({
      where: { id },
      data: { status },
    });
  },

  deleteEnquiry: async (id) => {
    return await prisma.enquiry.delete({
      where: { id },
    });
  },
};
