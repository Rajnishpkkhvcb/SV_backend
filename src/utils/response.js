// src/utils/response.js
const sendResponse = (res, statusCode, success, message, data = null) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
  });
};

module.exports = {
  success: (res, message, data) => sendResponse(res, 200, true, message, data),
  created: (res, message, data) => sendResponse(res, 201, true, message, data),
  badRequest: (res, message) => sendResponse(res, 400, false, message),
  unauthorized: (res, message = 'Unauthorized') => sendResponse(res, 401, false, message),
  forbidden: (res, message = 'Forbidden') => sendResponse(res, 403, false, message),
  notFound: (res, message = 'Resource not found') => sendResponse(res, 404, false, message),
  serverError: (res, message = 'Internal Server Error', error = null) => {
    if (error) console.error(error);
    return sendResponse(res, 500, false, message);
  },
};
