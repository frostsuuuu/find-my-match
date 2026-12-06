// MODE DÉMO
// Tout est enregistré dans le navigateur (localStorage). Rien n'est envoyé
// sur Internet. Les équipes « adverses » sont fictives et l'autre capitaine
// est simulé par des boutons clairement marqués « Simulé ».

import type {
  Challenge,
  Listing,
  Match,
  Profile,
  Team,
  TeamMember,
  User,
} from "../types";
import type { Store } from "./types";

type DB = {
  users: User[];
  session: string | null; // id de l'utilisateur connecté
  profiles: Profile[];
  teams: Team[];
  members: TeamMember[];
  listings: Listing[];
  challenges: Challenge[];
  matches: Match[];
};

const KEY = "fym-demo-v1";
const listeners = new Set<() => void>();

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
const now = () => new Date().toISOString();

function inDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function seed(): DB {
  const t = now();
  const captains: Profile[] = [
    ["Karim", "Paris 20e", ["Milieu"]],
    ["Inès", "Montreuil", ["Attaquant"]],
    ["Moussa", "Saint-Denis", ["Défenseur central"]],
    ["Léa", "Boulogne-Billancourt", ["Ailier"]],
    ["Yanis", "Vincennes", ["Gardien"]],
    ["Sofiane", "Paris 11e", ["Milieu offensif"]],
  ].map(([pseudo, city, positions], i) => ({
    id: `demo-p${i}`,
    pseudo: pseudo as string,
    city: city as string,
    age: null,
    positions: positions as string[],
    strong_foot: "Droit",
    play_style: "",
    bio: "Joueur fictif du mode démo.",
    declared_level: 3,
    created_at: t,
  }));

  const teamRows: [string, string, string, number, Team["preferred_format"], string][] = [
    ["Belleville FC", "BLV", "Paris 20e", 3, "7v7", "City stade de Belleville"],
    ["Montreuil City", "MTC", "Montreuil", 2, "5v5", "Five de Montreuil"],
    ["Étoile de Saint-Denis", "ESD", "Saint-Denis", 4, "11v11", "Stade municipal"],
    ["Boulogne Riverside", "BRS", "Boulogne-Billancourt", 3, "8v8", "Terrain des bords de Seine"],
    ["Vincennes Old Boys", "VOB", "Vincennes", 2, "6v6", "Terrain du bois"],
    ["Ménilmontant Athletic", "MNA", "Paris 11e", 4, "7v7", "Gymnase du quartier"],
  ];
  const teams: Team[] = teamRows.map(([name, short_name, city, level, f, venue], i) => ({
    id: `demo-t${i}`,
    name,
    short_name,
    city,
    description: "Équipe fictive pour essayer l'appli.",
    level,
    preferred_format: f,
    home_venue: venue,
    captain_id: `demo-p${i}`,
    is_demo: true,
    created_at: t,
  }));
  const members: TeamMember[] = teams.map((tm, i) => ({
    team_id: tm.id,
    profile_id: `demo-p${i}`,
    role: "captain",
  }));

  const listings: Listing[] = [
    [0, 2, "19:00", true, false, null, "On a le terrain, il nous manque juste une équipe en face. Chauds ?"],
    [1, 3, "20:30", true, true, 6, "Five réservé, on partage les frais. Niveau tranquille."],
    [2, 5, "15:00", false, false, null, "Match à 11 le dimanche, arbitre bénévole possible."],
    [3, 4, "18:30", false, false, null, "On cherche un adversaire régulier pour le jeudi soir."],
    [5, 6, "21:00", true, true, 8, "Salle réservée, venez avec des chasubles."],
  ].map(([ti, d, time, booked, indoor, budget, message], i) => {
    const tm = teams[ti as number];
    return {
      id: `demo-l${i}`,
      team_id: tm.id,
      match_date: inDays(d as number),
      match_time: time as string,
      city: tm.city,
      venue: tm.home_venue,
      format: tm.preferred_format,
      indoor: indoor as boolean,
      booked: booked as boolean,
      budget_per_player: budget as number | null,
      message: message as string,
      status: "open",
      created_at: t,
    };
  });

  return {
    users: [],
    session: null,
    profiles: captains,
    teams,
    members,
    listings,
    challenges: [],
    matches: [],
  };
}

function load(): DB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {
    /* stockage indisponible : on repart d'une base neuve */
  }
  const db = seed();
  save(db);
  return db;
}

function save(db: DB) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* navigation privée : les données ne seront pas gardées */
  }
}

// Petite pause pour que l'appli démo se comporte comme une vraie (chargements)
const tick = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 120));

function hydrateChallenge(db: DB, c: Challenge): Challenge {
  return {
    ...c,
    from_team: db.teams.find((t) => t.id === c.from_team_id),
    to_team: db.teams.find((t) => t.id === c.to_team_id),
  };
}
function hydrateMatch(db: DB, m: Match): Match {
  return {
    ...m,
    home_team: db.teams.find((t) => t.id === m.home_team_id),
    away_team: db.teams.find((t) => t.id === m.away_team_id),
  };
}

function me(db: DB) {
  if (!db.session) throw new Error("Tu dois être connecté·e.");
  return db.session;
}
function isCaptain(db: DB, teamId: string, userId: string) {
  return db.teams.some((t) => t.id === teamId && t.captain_id === userId);
}

function createMatchFromChallenge(db: DB, c: Challenge): string {
  const m: Match = {
    id: uid(),
    challenge_id: c.id,
    home_team_id: c.to_team_id,
    away_team_id: c.from_team_id,
    match_date: c.match_date,
    match_time: c.match_time,
    city: c.city,
    venue: c.venue,
    format: c.format,
    indoor: c.indoor,
    home_confirmed: false,
    away_confirmed: false,
    status: "declared",
    created_at: now(),
  };
  db.matches.push(m);
  c.status = "accepted";
  c.match_id = m.id;
  if (c.listing_id) {
    const l = db.listings.find((x) => x.id === c.listing_id);
    if (l) l.status = "closed";
  }
  return m.id;
}

function emit() {
  listeners.forEach((l) => l());
}

export const demoStore: Store = {
  mode: "demo",

  async getUser() {
    const db = load();
    return tick(db.users.find((u) => u.id === db.session) ?? null);
  },
  onAuthChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  async signUp(email) {
    const db = load();
    const clean = email.trim().toLowerCase();
    if (db.users.some((u) => u.email === clean))
      throw new Error("Un compte existe déjà avec cet e-mail. Connecte-toi.");
    const u = { id: uid(), email: clean };
    db.users.push(u);
    db.session = u.id;
    save(db);
    emit();
    return tick({ needsEmailConfirmation: false });
  },
  async signIn(email) {
    const db = load();
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u) throw new Error("Aucun compte démo avec cet e-mail sur ce navigateur.");
    db.session = u.id;
    save(db);
    emit();
    await tick(null);
  },
  async signOut() {
    const db = load();
    db.session = null;
    save(db);
    emit();
  },

  async getProfile(id) {
    return tick(load().profiles.find((p) => p.id === id) ?? null);
  },
  async saveProfile(p) {
    const db = load();
    const i = db.profiles.findIndex((x) => x.id === p.id);
    if (i >= 0) db.profiles[i] = { ...db.profiles[i], ...p };
    else db.profiles.push({ ...p, created_at: now() });
    save(db);
    await tick(null);
  },
  async listPlayers() {
    return tick(load().profiles);
  },

  async listTeams() {
    return tick(load().teams);
  },
  async listMyTeams(userId) {
    const db = load();
    const ids = db.members.filter((m) => m.profile_id === userId).map((m) => m.team_id);
    return tick(db.teams.filter((t) => ids.includes(t.id)));
  },
  async getTeam(id) {
    return tick(load().teams.find((t) => t.id === id) ?? null);
  },
  async getTeamMembers(teamId) {
    const db = load();
    return tick(
      db.members
        .filter((m) => m.team_id === teamId)
        .map((m) => ({ ...m, profile: db.profiles.find((p) => p.id === m.profile_id) })),
    );
  },
  async createTeam(t) {
    const db = load();
    const userId = me(db);
    const team: Team = { ...t, id: uid(), created_at: now(), captain_id: userId };
    db.teams.push(team);
    db.members.push({ team_id: team.id, profile_id: userId, role: "captain" });
    // Pour que la démo soit vivante : une équipe fictive t'envoie un défi.
    const rival = db.teams[0];
    db.challenges.push({
      id: uid(),
      from_team_id: rival.id,
      to_team_id: team.id,
      listing_id: null,
      match_date: inDays(5),
      match_time: "19:00",
      city: rival.city,
      venue: rival.home_venue,
      format: team.preferred_format,
      indoor: false,
      message: "Salut ! On a vu ta nouvelle équipe. Partants pour un match ?",
      status: "pending",
      match_id: null,
      created_by: rival.captain_id,
      created_at: now(),
    });
    save(db);
    return tick(team);
  },

  async listListings() {
    const db = load();
    return tick(
      db.listings
        .filter((l) => l.status === "open")
        .map((l) => ({ ...l, team: db.teams.find((t) => t.id === l.team_id) })),
    );
  },
  async getListing(id) {
    const db = load();
    const l = db.listings.find((x) => x.id === id);
    return tick(l ? { ...l, team: db.teams.find((t) => t.id === l.team_id) } : null);
  },
  async createListing(l) {
    const db = load();
    if (!isCaptain(db, l.team_id, me(db)))
      throw new Error("Seul le capitaine peut publier une annonce.");
    const row: Listing = { ...l, id: uid(), status: "open", created_at: now() };
    db.listings.unshift(row);
    save(db);
    return tick(row);
  },

  async listMyChallenges(teamIds) {
    const db = load();
    return tick(
      db.challenges
        .filter((c) => teamIds.includes(c.from_team_id) || teamIds.includes(c.to_team_id))
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((c) => hydrateChallenge(db, c)),
    );
  },
  async getChallenge(id) {
    const db = load();
    const c = db.challenges.find((x) => x.id === id);
    return tick(c ? hydrateChallenge(db, c) : null);
  },
  async sendChallenge(c) {
    const db = load();
    const userId = me(db);
    if (!isCaptain(db, c.from_team_id, userId))
      throw new Error("Seul le capitaine peut envoyer un défi.");
    if (c.from_team_id === c.to_team_id) throw new Error("Tu ne peux pas défier ta propre équipe.");
    const row: Challenge = {
      ...c,
      id: uid(),
      status: "pending",
      match_id: null,
      created_by: userId,
      created_at: now(),
    };
    db.challenges.push(row);
    save(db);
    return tick(hydrateChallenge(db, row));
  },
  async respondChallenge(id, accept) {
    const db = load();
    const c = db.challenges.find((x) => x.id === id);
    if (!c || c.status !== "pending") throw new Error("Ce défi n'est plus en attente.");
    if (!isCaptain(db, c.to_team_id, me(db)))
      throw new Error("Seul le capitaine de l'équipe défiée peut répondre.");
    let matchId: string | null = null;
    if (accept) matchId = createMatchFromChallenge(db, c);
    else c.status = "declined";
    save(db);
    return tick(matchId);
  },
  async cancelChallenge(id) {
    const db = load();
    const c = db.challenges.find((x) => x.id === id);
    if (!c || c.status !== "pending") throw new Error("Ce défi n'est plus en attente.");
    if (!isCaptain(db, c.from_team_id, me(db)))
      throw new Error("Seul le capitaine qui a envoyé le défi peut l'annuler.");
    c.status = "cancelled";
    save(db);
    await tick(null);
  },

  async listMyMatches(teamIds) {
    const db = load();
    return tick(
      db.matches
        .filter((m) => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id))
        .sort((a, b) => (a.match_date + a.match_time).localeCompare(b.match_date + b.match_time))
        .map((m) => hydrateMatch(db, m)),
    );
  },
  async getMatch(id) {
    const db = load();
    const m = db.matches.find((x) => x.id === id);
    return tick(m ? hydrateMatch(db, m) : null);
  },
  async confirmMatch(id) {
    const db = load();
    const userId = me(db);
    const m = db.matches.find((x) => x.id === id);
    if (!m) throw new Error("Match introuvable.");
    if (isCaptain(db, m.home_team_id, userId)) m.home_confirmed = true;
    else if (isCaptain(db, m.away_team_id, userId)) m.away_confirmed = true;
    else throw new Error("Seuls les capitaines des deux équipes peuvent confirmer.");
    if (m.home_confirmed && m.away_confirmed) m.status = "confirmed";
    save(db);
    await tick(null);
  },

  // Fait jouer à l'équipe fictive le rôle de l'autre capitaine.
  async simulateOpponent(kind, id, accept = true) {
    const db = load();
    if (kind === "challenge") {
      const c = db.challenges.find((x) => x.id === id);
      if (!c || c.status !== "pending") return;
      if (accept) createMatchFromChallenge(db, c);
      else c.status = "declined";
    } else {
      const m = db.matches.find((x) => x.id === id);
      if (!m) return;
      const homeIsDemo = db.teams.find((t) => t.id === m.home_team_id)?.is_demo;
      if (homeIsDemo) m.home_confirmed = true;
      else m.away_confirmed = true;
      if (m.home_confirmed && m.away_confirmed) m.status = "confirmed";
    }
    save(db);
    await tick(null);
  },
  resetDemo() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
    emit();
  },
};
