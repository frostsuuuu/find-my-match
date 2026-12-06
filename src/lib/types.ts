// Les "types" décrivent la forme de nos données.
// Ils correspondent aux tables de la base Supabase (voir supabase/schema.sql).

export type Format = "5v5" | "6v6" | "7v7" | "8v8" | "11v11";
export const FORMATS: Format[] = ["5v5", "6v6", "7v7", "8v8", "11v11"];

export const LEVELS = [
  { value: 1, label: "Débutant" },
  { value: 2, label: "Loisir" },
  { value: 3, label: "Intermédiaire" },
  { value: 4, label: "Confirmé" },
  { value: 5, label: "Élite amateur" },
] as const;

export function levelLabel(n: number) {
  return LEVELS.find((l) => l.value === n)?.label ?? "—";
}

export const POSITIONS = [
  "Gardien",
  "Défenseur central",
  "Latéral",
  "Milieu défensif",
  "Milieu",
  "Milieu offensif",
  "Ailier",
  "Attaquant",
];

export const FEET = ["Droit", "Gauche", "Les deux"] as const;

export type User = { id: string; email: string };

export type Profile = {
  id: string;
  pseudo: string;
  city: string;
  age: number | null;
  positions: string[];
  strong_foot: string;
  play_style: string;
  bio: string;
  declared_level: number;
  created_at: string;
};

export type Team = {
  id: string;
  name: string;
  short_name: string; // 3 lettres, ex : BLV
  city: string;
  description: string;
  level: number;
  preferred_format: Format;
  home_venue: string;
  captain_id: string;
  is_demo?: boolean; // équipe fictive (mode démo uniquement)
  created_at: string;
};

export type TeamMember = {
  team_id: string;
  profile_id: string;
  role: "captain" | "admin" | "player";
  profile?: Profile;
};

export type Listing = {
  id: string;
  team_id: string;
  match_date: string; // AAAA-MM-JJ
  match_time: string; // HH:MM
  city: string;
  venue: string;
  format: Format;
  indoor: boolean;
  booked: boolean;
  budget_per_player: number | null;
  message: string;
  status: "open" | "closed";
  created_at: string;
  team?: Team;
};

export type ChallengeStatus = "pending" | "accepted" | "declined" | "cancelled";

export type Challenge = {
  id: string;
  from_team_id: string;
  to_team_id: string;
  listing_id: string | null;
  match_date: string;
  match_time: string;
  city: string;
  venue: string;
  format: Format;
  indoor: boolean;
  message: string;
  status: ChallengeStatus;
  match_id: string | null;
  created_by: string;
  created_at: string;
  from_team?: Team;
  to_team?: Team;
};

// declared = défi accepté, rendez-vous pris
// confirmed = les deux capitaines ont confirmé
// (verified = vérifié par un arbitre : prévu pour plus tard)
export type MatchStatus = "declared" | "confirmed" | "cancelled";

export type Match = {
  id: string;
  challenge_id: string;
  home_team_id: string;
  away_team_id: string;
  match_date: string;
  match_time: string;
  city: string;
  venue: string;
  format: Format;
  indoor: boolean;
  home_confirmed: boolean;
  away_confirmed: boolean;
  status: MatchStatus;
  created_at: string;
  home_team?: Team;
  away_team?: Team;
};

export type NewChallenge = Pick<
  Challenge,
  | "from_team_id"
  | "to_team_id"
  | "listing_id"
  | "match_date"
  | "match_time"
  | "city"
  | "venue"
  | "format"
  | "indoor"
  | "message"
>;

export type SignUpResult = { needsEmailConfirmation: boolean };
