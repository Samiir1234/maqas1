import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mwxinzgspkezymhmarmy.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_uRwk-4NAXEdlKjzKQfky7g_nEnSpq0K';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
