// MODE RÉEL : les données sont dans votre base Supabase.
// La sécurité (qui a le droit de lire / modifier quoi) est garantie par
// la base elle-même, grâce aux règles « RLS » de supabase/schema.sql.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Challenge, Listing, Match, Profile, Team, TeamMember } from "../types";
import type { Store } from "./types";

let client: SupabaseClient | null = null;
function sb() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)!,
    );
  }
  return client;
}

// Transforme une erreur technique en message compréhensible
function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) {
    const m = res.error.message;
    if (m.includes("Invalid login credentials")) throw new Error("E-mail ou mot de passe incorrect.");
    if (m.includes("already registered")) throw new Error("Un compte existe déjà avec cet e-mail.");
    if (m.includes("Email not confirmed"))
      throw new Error("Confirme d'abord ton e-mail avec le lien reçu.");
    if (m.includes("Password should be")) throw new Error("Mot de passe trop court (6 caractères minimum).");
    if (m.includes("row-level security")) throw new Error("Tu n'as pas le droit de faire ça.");
    if (m.includes("teams_short_name")) throw new Error("Ce sigle est déjà pris.");
    throw new Error(m);
  }
  return res.data;
}

const CHALLENGE_SELECT =
  "*, from_team:teams!challenges_from_team_id_fkey(*), to_team:teams!challenges_to_team_id_fkey(*)";
const MATCH_SELECT =
  "*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)";

export const supabaseStore: Store = {
  mode: "live",

  async getUser() {
    const { data } = await sb().auth.getSession();
    const u = data.session?.user;
    return u ? { id: u.id, email: u.email ?? "" } : null;
  },
  onAuthChange(cb) {
    const { data } = sb().auth.onAuthStateChange(() => cb());
    return () => data.subscription.unsubscribe();
  },
  async signUp(email, password) {
    const data = check(
      await sb().auth.signUp({
        email,
        password,
        options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/" : undefined },
      }),
    );
    return { needsEmailConfirmation: !data.session };
  },
  async signIn(email, password) {
    const { error } = await sb().auth.signInWithPassword({ email, password });
    check({ data: null, error });
  },
  async signOut() {
    await sb().auth.signOut();
  },

  async getProfile(id) {
    return check(await sb().from("profiles").select("*").eq("id", id).maybeSingle()) as Profile | null;
  },
  async saveProfile(p) {
    check(await sb().from("profiles").upsert(p));
  },
  async listPlayers() {
    return check(
      await sb().from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
    ) as Profile[];
  },

  async listTeams() {
    return check(
      await sb().from("teams").select("*").order("created_at", { ascending: false }).limit(200),
    ) as Team[];
  },
  async listMyTeams(userId) {
    const rows = check(
      await sb().from("team_members").select("team:teams(*)").eq("profile_id", userId),
    ) as unknown as { team: Team }[];
    return rows.map((r) => r.team).filter(Boolean);
  },
  async getTeam(id) {
    return check(await sb().from("teams").select("*").eq("id", id).maybeSingle()) as Team | null;
  },
  async getTeamMembers(teamId) {
    return check(
      await sb().from("team_members").select("*, profile:profiles(*)").eq("team_id", teamId),
    ) as TeamMember[];
  },
  async createTeam(t) {
    // Le capitaine est ajouté automatiquement à l'effectif par la base (trigger).
    return check(await sb().from("teams").insert(t).select().single()) as Team;
  },

  async listListings() {
    return check(
      await sb()
        .from("listings")
        .select("*, team:teams(*)")
        .eq("status", "open")
        .order("match_date", { ascending: true })
        .limit(200),
    ) as Listing[];
  },
  async getListing(id) {
    return check(
      await sb().from("listings").select("*, team:teams(*)").eq("id", id).maybeSingle(),
    ) as Listing | null;
  },
  async createListing(l) {
    return check(await sb().from("listings").insert(l).select().single()) as Listing;
  },

  async listMyChallenges(teamIds) {
    if (!teamIds.length) return [];
    const ids = teamIds.join(",");
    return check(
      await sb()
        .from("challenges")
        .select(CHALLENGE_SELECT)
        .or(`from_team_id.in.(${ids}),to_team_id.in.(${ids})`)
        .order("created_at", { ascending: false }),
    ) as Challenge[];
  },
  async getChallenge(id) {
    return check(
      await sb().from("challenges").select(CHALLENGE_SELECT).eq("id", id).maybeSingle(),
    ) as Challenge | null;
  },
  async sendChallenge(c) {
    return check(
      await sb().from("challenges").insert(c).select(CHALLENGE_SELECT).single(),
    ) as Challenge;
  },
  async respondChallenge(id, accept) {
    // Fonction côté base : vérifie que tu es bien le capitaine défié
    return check(
      await sb().rpc("respond_challenge", { p_challenge: id, p_accept: accept }),
    ) as string | null;
  },
  async cancelChallenge(id) {
    check(await sb().rpc("cancel_challenge", { p_challenge: id }));
  },

  async listMyMatches(teamIds) {
    if (!teamIds.length) return [];
    const ids = teamIds.join(",");
    return check(
      await sb()
        .from("matches")
        .select(MATCH_SELECT)
        .or(`home_team_id.in.(${ids}),away_team_id.in.(${ids})`)
        .order("match_date", { ascending: true }),
    ) as Match[];
  },
  async getMatch(id) {
    return check(
      await sb().from("matches").select(MATCH_SELECT).eq("id", id).maybeSingle(),
    ) as Match | null;
  },
  async confirmMatch(id) {
    check(await sb().rpc("confirm_match", { p_match: id }));
  },
};
