// src/routes/enquiry.routes.js
const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiry.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/', enquiryController.createEnquiry); // Public route for visitors
router.get('/', authMiddleware, enquiryController.getEnquiries);
router.put('/:id/status', authMiddleware, enquiryController.updateStatus);
router.delete('/:id', authMiddleware, enquiryController.deleteEnquiry);

module.exports = router;
