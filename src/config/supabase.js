// src/config/supabase.js
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn('Supabase credentials missing in .env. Storage uploads will fail.');
}

// Using Service Role Key for backend administrative tasks (bypass RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

module.exports = supabase;
