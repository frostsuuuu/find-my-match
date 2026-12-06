import type {
  Challenge,
  Listing,
  Match,
  NewChallenge,
  Profile,
  SignUpResult,
  Team,
  TeamMember,
  User,
} from "../types";

// Toutes les opérations de l'appli passent par ce "Store".
// Il existe deux versions :
//  - supabase.ts : la vraie, avec une base de données en ligne
//  - demo.ts     : une version d'essai qui garde tout dans le navigateur
// Les écrans ne savent pas laquelle est utilisée : c'est voulu.
export interface Store {
  mode: "live" | "demo";

  // Compte
  getUser(): Promise<User | null>;
  onAuthChange(cb: () => void): () => void;
  signUp(email: string, password: string): Promise<SignUpResult>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;

  // Profil
  getProfile(id: string): Promise<Profile | null>;
  saveProfile(p: Omit<Profile, "created_at">): Promise<void>;
  listPlayers(): Promise<Profile[]>;

  // Équipes
  listTeams(): Promise<Team[]>;
  listMyTeams(userId: string): Promise<Team[]>;
  getTeam(id: string): Promise<Team | null>;
  getTeamMembers(teamId: string): Promise<TeamMember[]>;
  createTeam(t: Omit<Team, "id" | "created_at" | "is_demo">): Promise<Team>;

  // Annonces (« on cherche un adversaire »)
  listListings(): Promise<Listing[]>;
  getListing(id: string): Promise<Listing | null>;
  createListing(
    l: Omit<Listing, "id" | "created_at" | "status" | "team">,
  ): Promise<Listing>;

  // Défis
  listMyChallenges(teamIds: string[]): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | null>;
  sendChallenge(c: NewChallenge): Promise<Challenge>;
  respondChallenge(id: string, accept: boolean): Promise<string | null>;
  cancelChallenge(id: string): Promise<void>;

  // Matchs
  listMyMatches(teamIds: string[]): Promise<Match[]>;
  getMatch(id: string): Promise<Match | null>;
  confirmMatch(id: string): Promise<void>;

  // Mode démo uniquement : simule ce que ferait l'autre capitaine
  simulateOpponent?(kind: "challenge" | "match", id: string, accept?: boolean): Promise<void>;
  resetDemo?(): void;
}
