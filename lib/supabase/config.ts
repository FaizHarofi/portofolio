export const supabaseUrl = process.env.SUPABASE_URL;
export const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isSupabaseEnabled = Boolean(
  supabaseUrl && supabaseServiceRoleKey && supabaseUrl.startsWith("http"),
);
