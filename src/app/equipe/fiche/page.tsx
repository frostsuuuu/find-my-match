"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { formatLabel, isRecent } from "@/lib/format";
import { levelLabel, type Team, type TeamMember } from "@/lib/types";
import { Guard, LevelBar, Loading, Sim, Soon, TeamBadge, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Guard>
        <TeamPage />
      </Guard>
    </Suspense>
  );
}

const ROLE: Record<TeamMember["role"], string> = { captain: "Capitaine", admin: "Admin", player: "Joueur" };

function TeamPage() {
  const id = useSearchParams().get("id") ?? "";
  const { user, teams, captainTeams } = useSession();
  const [team, setTeam] = useState<Team | null | undefined>(undefined);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invited, setInvited] = useState(false);

  useEffect(() => {
    store.getTeam(id).then(setTeam);
    store.getTeamMembers(id).then(setMembers);
  }, [id]);

  if (team === undefined) return <Loading />;
  if (team === null)
    return (
      <main className="page">
        <TopBar back="/equipe" />
        <p className="empty">Équipe introuvable.</p>
      </main>
    );

  const isMine = teams.some((t) => t.id === team.id);
  const isCaptain = team.captain_id === user?.id;
  const isNew = isCaptain && isRecent(team.created_at, 2 * 60 * 1000);

  return (
    <main className="page">
      <TopBar back={true} />

      {isNew && (
        <p className="notice" style={{ marginBottom: 16 }}>
          <b>Équipe créée.</b> Ton compte est prêt : il ne reste plus qu&apos;à trouver un adversaire.
        </p>
      )}

      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <TeamBadge team={team} size="lg" mine={isMine} />
        <div>
          <h1 className="h2" style={{ fontSize: 30 }}>{team.name}</h1>
          <p className="mute" style={{ margin: "2px 0 0" }}>
            {team.city} · {formatLabel(team.preferred_format)}
          </p>
          {team.is_demo && <Sim>Équipe fictive</Sim>}
        </div>
      </div>

      {team.description && <p style={{ marginTop: 18 }}>{team.description}</p>}

      <div className="list" style={{ marginTop: 22 }}>
        <div className="item" style={{ gridTemplateColumns: "1fr auto" }}>
          <div>
            <div className="name">Niveau sportif</div>
            <div className="meta">{levelLabel(team.level)} (déclaré par le capitaine)</div>
          </div>
          <LevelBar value={team.level} />
        </div>
        <div className="item" style={{ gridTemplateColumns: "1fr auto" }}>
          <div>
            <div className="name">Réputation</div>
            <div className="meta">Fair-play, ponctualité, fiabilité : notée après les matchs.</div>
          </div>
          <span className="tag soft">Nouvelle équipe</span>
        </div>
        {team.home_venue && (
          <div className="item" style={{ gridTemplateColumns: "1fr" }}>
            <div>
              <div className="name">Terrain habituel</div>
              <div className="meta">{team.home_venue}</div>
            </div>
          </div>
        )}
      </div>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Effectif</h2>
          <span className="mute small">{members.length} joueur{members.length > 1 ? "s" : ""}</span>
        </div>
        <div className="list">
          {members.map((m) => (
            <div key={m.profile_id} className="item">
              <span className="avatar" style={{ width: 40, height: 40, fontSize: 13 }}>
                {(m.profile?.pseudo ?? "?").slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="name" style={{ fontSize: 16 }}>{m.profile?.pseudo ?? "Joueur"}</div>
                <div className="meta">{m.profile?.positions.join(", ")}</div>
              </div>
              <span className={`tag ${m.role === "captain" ? "k" : ""}`}>{ROLE[m.role]}</span>
            </div>
          ))}
        </div>
        {isCaptain && (
          <div className="sim-box">
            <b>Inviter des joueurs</b> <Soon />
            <p>Lien d&apos;invitation et recherche de joueurs : prochaine étape du développement.</p>
            <button className="btn ghost small" onClick={() => setInvited(true)} disabled={invited}>
              {invited ? "Noté : bientôt disponible" : "Inviter (non disponible)"}
            </button>
          </div>
        )}
      </section>

      <div className="sticky-actions">
        {isCaptain && (
          <>
            <Link href="/match" className="btn green">Trouver un adversaire</Link>
            <Link href="/match/publier" className="btn ghost">Publier une annonce</Link>
          </>
        )}
        {!isMine && captainTeams.length > 0 && (
          <Link href={`/defi/equipe?id=${team.id}`} className="btn green">
            Défier {team.name}
          </Link>
        )}
      </div>
    </main>
  );
}
