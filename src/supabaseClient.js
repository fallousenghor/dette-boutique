import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("xxxxxxxxxxxx") &&
    !supabaseAnonKey.includes("eyJxxxx")
);

// On n'appelle createClient que si les identifiants ont l'air valides :
// avec une URL vide ou factice, le SDK Supabase lève une exception qui
// ferait planter toute l'app avant même l'affichage de l'écran d'aide.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
