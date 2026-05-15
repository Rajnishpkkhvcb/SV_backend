// src/middlewares/error.middleware.js
const response = require('../utils/response');

const errorMiddleware = (err, req, res, next) => {
  console.error('Error Stack:', err.stack);

  // Prisma specific errors
  if (err.code === 'P2002') {
    return response.badRequest(res, `Duplicate field value: ${err.meta.target}`);
  }

  // Ensure statusCode is a valid integer
  let statusCode = parseInt(err.status || err.statusCode);
  if (isNaN(statusCode)) statusCode = 500;

  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorMiddleware;
