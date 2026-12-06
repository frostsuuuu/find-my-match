"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { shortDate } from "@/lib/format";
import type { Challenge, Match } from "@/lib/types";
import { Loading, TeamBadge, TopBar } from "@/components/ui";
import { LogoMark } from "@/components/Logo";

export default function Home() {
  const { loading, user, profile } = useSession();
  if (loading) return <Loading />;
  if (!user) return <Welcome />;
  if (!profile) return <ResumeOnboarding />;
  return <Dashboard />;
}

// ---------- Visiteur non connecté ----------
function Welcome() {
  return (
    <main className="page" style={{ paddingBottom: 48 }}>
      <div className="hero-dark">
        <div style={{ color: "#fff" }}>
          <LogoMark height={26} pinColor="var(--green-on-dark)" />
        </div>
        <h1 className="display" style={{ marginTop: 56 }}>
          Find
          <br />
          your <span className="m">match</span>
        </h1>
        <p className="tag">Find your people. Play your game.</p>
        <PitchLines />
      </div>

      <p className="lead" style={{ fontSize: 18, color: "var(--ink)", marginTop: 28 }}>
        Le foot amateur en Île-de-France : trouve une équipe à affronter, du 5 contre 5 au 11 contre 11.
      </p>

      <ol className="steps">
        <li>
          <span>
            <b>Crée ton profil de joueur</b>
            <br />
            <span className="mute small">Poste, pied fort, niveau.</span>
          </span>
        </li>
        <li>
          <span>
            <b>Monte ton équipe</b>
            <br />
            <span className="mute small">Nom, sigle, format préféré.</span>
          </span>
        </li>
        <li>
          <span>
            <b>Défie une équipe de ton niveau</b>
            <br />
            <span className="mute small">Elle accepte, vous confirmez, on joue.</span>
          </span>
        </li>
      </ol>

      <div style={{ display: "grid", gap: 10, marginTop: 28 }}>
        <Link href="/inscription" className="btn green">
          Créer un compte
        </Link>
        <Link href="/connexion" className="btn ghost">
          J&apos;ai déjà un compte
        </Link>
      </div>
    </main>
  );
}

function PitchLines() {
  return (
    <svg className="pitch-lines" viewBox="0 0 200 200" fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true">
      <rect x="10" y="10" width="180" height="180" />
      <line x1="10" y1="100" x2="190" y2="100" />
      <circle cx="100" cy="100" r="28" />
      <rect x="60" y="10" width="80" height="34" />
      <rect x="60" y="156" width="80" height="34" />
    </svg>
  );
}

function ResumeOnboarding() {
  return (
    <main className="page">
      <TopBar />
      <h1 className="display" style={{ marginTop: 24 }}>
        Plus qu&apos;une <em>étape</em>
      </h1>
      <p className="lead">Ton compte est créé. Complète ta fiche de joueur pour continuer.</p>
      <Link href="/profil/creer" className="btn" style={{ marginTop: 28 }}>
        Créer mon profil
      </Link>
    </main>
  );
}

// ---------- Joueur connecté ----------
function Dashboard() {
  const { profile, teams, captainTeams } = useSession();
  const [challenges, setChallenges] = useState<Challenge[] | null>(null);
  const [matches, setMatches] = useState<Match[] | null>(null);

  useEffect(() => {
    const ids = teams.map((t) => t.id);
    store.listMyChallenges(ids).then(setChallenges);
    store.listMyMatches(ids).then(setMatches);
  }, [teams]);

  const capIds = captainTeams.map((t) => t.id);
  const incoming = (challenges ?? []).filter((c) => c.status === "pending" && capIds.includes(c.to_team_id));
  const upcoming = (matches ?? []).filter((m) => m.status !== "cancelled");
  const teamIds = teams.map((t) => t.id);

  return (
    <main className="page">
      <TopBar />
      <h1 className="display" style={{ marginTop: 18, fontSize: "clamp(36px, 10vw, 50px)" }}>
        Tu cherches <em>quoi</em>
        <br />
        ce soir, {profile!.pseudo} ?
      </h1>

      <div className="tiles">
        <Link href="/match" className="tile green">
          <span className="arrow">↗</span>
          <div>
            <strong>Un match</strong>
            <span>Trouve un adversaire</span>
          </div>
        </Link>
        <Link href="/joueurs" className="tile ink">
          <span className="arrow">↗</span>
          <div>
            <strong>Des joueurs</strong>
            <span>Complète ton équipe</span>
          </div>
        </Link>
      </div>

      {incoming.slice(0, 2).map((c) => (
        <Link key={c.id} href={`/defis/fiche?id=${c.id}`} className="strip">
          <span>
            <span className="pulse" />
            {c.from_team?.name} te défie
          </span>
          <span className="go">Voir</span>
        </Link>
      ))}

      {teams.length === 0 && (
        <section className="section">
          <div className="empty" style={{ textAlign: "left", color: "var(--ink)" }}>
            <p className="h3">Pas encore d&apos;équipe</p>
            <p className="mute small" style={{ margin: "6px 0 0" }}>
              Pour défier une équipe, il te faut la tienne. Ça prend une minute.
            </p>
            <Link href="/equipe/creer" className="btn">
              Créer mon équipe
            </Link>
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Tes prochains matchs</h2>
          {upcoming.length > 0 && <Link href="/defis">Tout voir</Link>}
        </div>
        {matches === null ? (
          <Loading />
        ) : upcoming.length === 0 ? (
          <p className="mute">Aucun match prévu pour l&apos;instant. Lance un défi !</p>
        ) : (
          <div className="list">
            {upcoming.slice(0, 3).map((m) => {
              const mineHome = teamIds.includes(m.home_team_id);
              const opp = mineHome ? m.away_team : m.home_team;
              return (
                <Link key={m.id} href={`/matchs/fiche?id=${m.id}`} className="item">
                  <TeamBadge team={opp} />
                  <div>
                    <div className="name">contre {opp?.name}</div>
                    <div className="meta">
                      {shortDate(m.match_date, m.match_time)} · {m.format} · {m.city}
                    </div>
                  </div>
                  <span className={`tag ${m.status === "confirmed" ? "g" : ""}`}>
                    {m.status === "confirmed" ? "Confirmé" : "À confirmer"}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {teams.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="h2">
              Ton <em>équipe</em>
            </h2>
            <Link href="/equipe">Gérer</Link>
          </div>
          <div className="list">
            {teams.map((t) => (
              <Link key={t.id} href={`/equipe/fiche?id=${t.id}`} className="item">
                <TeamBadge team={t} mine />
                <div>
                  <div className="name">{t.name}</div>
                  <div className="meta">
                    {t.city} · {t.preferred_format}
                    {t.captain_id === profile!.id ? " · Capitaine" : ""}
                  </div>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
