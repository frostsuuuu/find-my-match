import { demoStore } from "./demo";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

// Si les clés Supabase sont renseignées (fichier .env.local ou Vercel),
// l'appli utilise la vraie base. Sinon, elle démarre en mode démo.
const hasSupabase =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export const store: Store = hasSupabase ? supabaseStore : demoStore;
export type { Store };
