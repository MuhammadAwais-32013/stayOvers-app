import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// export default customSupabaseClient; // Removed duplicate default export

export const supabase = customSupabaseClient;
export default customSupabaseClient;
