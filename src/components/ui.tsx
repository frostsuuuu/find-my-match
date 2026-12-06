"use client";

// Petites briques d'interface réutilisées partout.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/session";
import { initials } from "@/lib/format";
import { LogoMark } from "./Logo";
import type { Team } from "@/lib/types";

export function TopBar({ title, back, right }: { title?: string; back?: string | true; right?: React.ReactNode }) {
  const router = useRouter();
  const { profile } = useSession();
  return (
    <header className="topbar">
      {back ? (
        <button
          className="back"
          aria-label="Retour"
          onClick={() => (back === true ? router.back() : router.push(back))}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 12H5M11 5l-7 7 7 7" />
          </svg>
        </button>
      ) : (
        <Link href="/" aria-label="Accueil">
          <LogoMark height={24} />
        </Link>
      )}
      {title && <span className="title">{title}</span>}
      {right ??
        (profile ? (
          <Link href="/profil" className="avatar" aria-label="Mon profil">
            {initials(profile.pseudo)}
          </Link>
        ) : (
          <span style={{ width: 44 }} />
        ))}
    </header>
  );
}

export function Loading({ label = "Chargement…" }: { label?: string }) {
  return <div className="loading">{label}</div>;
}

export function TeamBadge({ team, size, mine }: { team?: Team; size?: "lg"; mine?: boolean }) {
  if (!team) return <span className={`badge ${size ?? ""}`}>?</span>;
  return (
    <span className={`badge ${size ?? ""} ${team.is_demo ? "demo" : ""} ${mine ? "mine" : ""}`}>
      {team.short_name}
    </span>
  );
}

export function LevelBar({ value }: { value: number }) {
  return (
    <span className="level-bar" aria-label={`Niveau ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= value ? "on" : ""} />
      ))}
    </span>
  );
}

// Étiquette pour tout ce qui n'est pas encore réel
export function Sim({ children = "Simulé" }: { children?: React.ReactNode }) {
  return <span className="sim">{children}</span>;
}
export function Soon() {
  return <span className="sim soon">Bientôt</span>;
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  return { msg, show: setMsg, clear: () => setMsg(null) };
}

// Protège une page : redirige si on n'est pas connecté, sans profil, ou sans équipe.
export function Guard({
  need = "profile",
  children,
}: {
  need?: "user" | "profile" | "team";
  children: React.ReactNode;
}) {
  const { loading, user, profile, teams } = useSession();
  const router = useRouter();
  const target = loading
    ? null
    : !user
      ? "/connexion"
      : need !== "user" && !profile
        ? "/profil/creer"
        : need === "team" && teams.length === 0
          ? "/equipe/creer"
          : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  if (loading || target) return <Loading />;
  return <>{children}</>;
}

export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  green,
}: {
  options: { value: T; label: string }[];
  value: T | T[];
  onChange: (v: T) => void;
  green?: boolean;
}) {
  const selected = Array.isArray(value) ? value : [value];
  return (
    <div className="chips">
      {options.map((o) => (
        <button
          type="button"
          key={String(o.value)}
          className={`chip ${green ? "g" : ""}`}
          aria-pressed={selected.includes(o.value)}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function LevelPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="level" role="group" aria-label="Niveau sur 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} aria-pressed={value === n} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
    </div>
  );
}
