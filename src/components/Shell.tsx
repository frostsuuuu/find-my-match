"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";

// Le cadre commun à toutes les pages : bandeau démo + barre du bas.
export function Shell({ children }: { children: React.ReactNode }) {
  const { user, profile } = useSession();
  const path = usePathname();
  const router = useRouter();
  const showTabs = !!user && !!profile && !path.startsWith("/inscription") && !path.startsWith("/connexion");

  return (
    <div className="app">
      {store.mode === "demo" && (
        <div className="demo-banner">
          <b>Mode démo</b> · données gardées dans ce navigateur, adversaires fictifs.
          <button
            onClick={() => {
              store.resetDemo?.();
              router.push("/");
            }}
          >
            Tout effacer
          </button>
        </div>
      )}
      {children}
      {showTabs && <TabBar path={path} />}
    </div>
  );
}

function TabBar({ path }: { path: string }) {
  const pending = usePendingCount(path);
  const tabs = [
    { href: "/", label: "Accueil", icon: <IconHome /> },
    { href: "/match", label: "Match", icon: <IconBall /> },
    { href: "/defis", label: "Défis", icon: <IconBolt />, badge: pending },
    { href: "/equipe", label: "Équipe", icon: <IconShield /> },
  ];
  return (
    <div className="tabbar">
      <nav aria-label="Navigation principale">
        {tabs.map((t) => {
          const active =
            t.href === "/"
              ? path === "/"
              : path === t.href ||
                path.startsWith(t.href + "/") ||
                (t.href === "/defis" && (path.startsWith("/matchs") || path.startsWith("/defi/")));
          return (
            <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}>
              {t.icon}
              {t.label}
              {!!t.badge && <span className="dot">{t.badge}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// Nombre de défis reçus en attente (pastille sur l'onglet « Défis »)
function usePendingCount(path: string) {
  const { teams, captainTeams } = useSession();
  const [n, setN] = useState(0);
  useEffect(() => {
    const ids = captainTeams.map((t) => t.id);
    if (!ids.length) return;
    let alive = true;
    store.listMyChallenges(teams.map((t) => t.id)).then((cs) => {
      if (alive) setN(cs.filter((c) => c.status === "pending" && ids.includes(c.to_team_id)).length);
    });
    return () => {
      alive = false;
    };
  }, [teams, captainTeams, path]);
  return n;
}

const s = { width: 24, height: 24, fill: "none", stroke: "currentColor", strokeWidth: 1.8 } as const;
function IconHome() {
  return (
    <svg viewBox="0 0 24 24" {...s} aria-hidden="true">
      <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" strokeLinejoin="round" />
    </svg>
  );
}
function IconBall() {
  return (
    <svg viewBox="0 0 24 24" {...s} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4z" strokeLinejoin="round" />
      <path d="M12 7.5V3.2M16 10.4l4.1-1.3M14.5 15.1l2.6 3.5M9.5 15.1l-2.6 3.5M8 10.4 3.9 9.1" />
    </svg>
  );
}
function IconBolt() {
  return (
    <svg viewBox="0 0 24 24" {...s} aria-hidden="true">
      <path d="M13 2 4 14h7l-1 8 9-12h-7z" strokeLinejoin="round" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg viewBox="0 0 24 24" {...s} aria-hidden="true">
      <path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z" strokeLinejoin="round" />
    </svg>
  );
}
