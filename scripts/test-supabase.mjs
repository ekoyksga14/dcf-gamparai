import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(path = './.env') {
  try {
    const content = fs.readFileSync(path, 'utf8');
    const lines = content.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!(key in process.env)) process.env[key] = val.replace(/^\"|\"$/g, '');
    }
  } catch (e) {
    // ignore if no .env
  }
}

loadEnvFile();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment or .env');
  process.exit(2);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function test() {
  try {
    const { data, error, status } = await supabase.from('transactions').select('id').limit(1);
    if (error) {
      console.error('Supabase returned error:', error.message || error);
      console.error('Status:', status);
      process.exit(3);
    }
    console.log('Supabase connected. Sample rows:', data);
    process.exit(0);
  } catch (e) {
    console.error('Unexpected error testing Supabase:', e.message || e);
    process.exit(4);
  }
}

test();
