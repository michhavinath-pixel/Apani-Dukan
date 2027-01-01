import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://mgbicgncedwkvivmmkgp.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_0X3qZFCQOhKz4X5FmZJHQw_N4wxegKn";

export const isCloudEnabled = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_URL.startsWith("https://")
);

export const supabase = isCloudEnabled
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
