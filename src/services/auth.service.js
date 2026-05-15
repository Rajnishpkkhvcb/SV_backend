// src/services/auth.service.js
// Authentication service: login and get current user data
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

// Helper to generate JWT
function generateToken(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(payload, secret, { expiresIn });
}

module.exports = {
  // Login with email and password, returns token and user data
  async login({ email, password }) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new Error('Invalid credentials');
    }
    const token = generateToken(user);
    // Omit password from returned user object
    const { password: _pwd, ...userSafe } = user;
    return { token, user: userSafe };
  },

  // Retrieve the currently authenticated user (the middleware attaches req.user)
  async me(userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }
    const { password: _pwd, ...userSafe } = user;
    return userSafe;
  },
};

