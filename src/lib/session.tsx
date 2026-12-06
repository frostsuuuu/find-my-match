"use client";

// Le « contexte de session » : qui est connecté, son profil et ses équipes.
// N'importe quel écran peut le lire avec useSession().

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { store } from "./store";
import type { Profile, Team, User } from "./types";

type Session = {
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  teams: Team[];
  captainTeams: Team[];
  refresh: () => Promise<void>;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Omit<Session, "refresh" | "captainTeams">>({
    loading: true,
    user: null,
    profile: null,
    teams: [],
  });

  const refresh = useCallback(async () => {
    const user = await store.getUser();
    if (!user) {
      setState({ loading: false, user: null, profile: null, teams: [] });
      return;
    }
    const [profile, teams] = await Promise.all([
      store.getProfile(user.id),
      store.listMyTeams(user.id),
    ]);
    setState({ loading: false, user, profile, teams });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    return store.onAuthChange(() => refresh());
  }, [refresh]);

  const captainTeams = state.teams.filter((t) => t.captain_id === state.user?.id);

  return <Ctx.Provider value={{ ...state, captainTeams, refresh }}>{children}</Ctx.Provider>;
}

export function useSession() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession doit être utilisé dans SessionProvider");
  return s;
}
