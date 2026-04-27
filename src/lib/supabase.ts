import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'placeholder';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.warn(
    'Supabase credentials missing. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your secrets. Using placeholder configuration.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Student = {
  id: string;
  name: string;
  email: string;
  registration_number: string;
  course: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
};
