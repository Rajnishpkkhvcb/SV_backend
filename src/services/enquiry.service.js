// src/services/enquiry.service.js
const prisma = require('../config/db');

module.exports = {
  createEnquiry: async (data) => {
    if (!data.name || !data.message) {
      throw new Error('Name and message are required');
    }

    if (data.name.trim().length < 3) {
      throw new Error('Full name must be at least 3 characters long');
    }

    if (!data.email) {
      throw new Error('Email address is required');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error('Please provide a valid email address');
    }

    if (!data.phone) {
      throw new Error('Mobile phone number is required');
    }
    const cleanPhone = data.phone.replace(/[^0-9]/g, '');
    const isIndian = cleanPhone.length === 10 && /^[6-9]/.test(cleanPhone);
    const isIntl = cleanPhone.length >= 10 && cleanPhone.length <= 15;
    if (!isIndian && !isIntl) {
      throw new Error('Please provide a valid 10-digit mobile number');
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
