import { type SupabaseClient, createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isSupabaseEnabled, supabaseServiceRoleKey, supabaseUrl } from "./config";

let serviceClient: SupabaseClient | null = null;

function connect(): SupabaseClient {
  if (!isSupabaseEnabled) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env",
    );
  }

  return createSupabaseClient(supabaseUrl as string, supabaseServiceRoleKey as string, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export function createServiceClient(): SupabaseClient {
  if (!serviceClient) serviceClient = connect();
  return serviceClient;
}

export function getServiceClient(): SupabaseClient | null {
  if (!isSupabaseEnabled) return null;
  return createServiceClient();
}
