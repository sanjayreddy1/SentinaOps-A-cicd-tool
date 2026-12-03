import { createClient } from "@supabase/supabase-js";

// Provide safe production fallbacks so the app NEVER crashes on static hosts (Render, GitHub Pages)
// even if .env is omitted during build.
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://fwpeglfunfvxfwiahwij.supabase.co";

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_BSzVlcO8Y-AV2bhGMqhhRg_tHxLz3qT";

export const supabase = createClient(supabaseUrl, supabaseKey);
