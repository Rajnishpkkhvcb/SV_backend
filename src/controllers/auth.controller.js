// src/controllers/auth.controller.js
const authService = require('../services/auth.service');
const response = require('../utils/response');

module.exports = {
  login: async (req, res, next) => {
    try {
      const result = await authService.login(req.body);
      response.success(res, 'Login successful', result);
    } catch (err) {
      next(err);
    }
  },

  me: async (req, res, next) => {
    try {
      const user = await authService.me(req.user.id);
      response.success(res, 'User data fetched', user);
    } catch (err) {
      next(err);
    }
  },
};
