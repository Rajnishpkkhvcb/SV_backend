// src/controllers/enquiry.controller.js
const enquiryService = require('../services/enquiry.service');
const response = require('../utils/response');

module.exports = {
  createEnquiry: async (req, res, next) => {
    try {
      const enquiry = await enquiryService.createEnquiry(req.body);
      response.created(res, 'Enquiry submitted', enquiry);
    } catch (err) {
      next(err);
    }
  },

  getEnquiries: async (req, res, next) => {
    try {
      const enquiries = await enquiryService.getAllEnquiries();
      response.success(res, 'Enquiries fetched', enquiries);
    } catch (err) {
      next(err);
    }
  },

  updateStatus: async (req, res, next) => {
    try {
      const enquiry = await enquiryService.updateEnquiryStatus(req.params.id, req.body.status);
      response.success(res, 'Status updated', enquiry);
    } catch (err) {
      next(err);
    }
  },

  deleteEnquiry: async (req, res, next) => {
    try {
      await enquiryService.deleteEnquiry(req.params.id);
      response.success(res, 'Enquiry deleted');
    } catch (err) {
      next(err);
    }
  },
};
