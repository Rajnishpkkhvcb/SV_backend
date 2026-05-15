// prisma.config.js
// Prisma 7 configuration file
const { defineConfig } = require('prisma/config');
require('dotenv').config();

module.exports = defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Use DIRECT_URL for migrations to bypass PgBouncer/Supabase pooler issues
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
