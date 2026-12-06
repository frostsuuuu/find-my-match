"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { formatDate, formatLabel, mapsLink } from "@/lib/format";
import type { Match, Team, TeamMember } from "@/lib/types";
import { Guard, Loading, Sim, Soon, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Guard>
        <MatchPage />
      </Guard>
    </Suspense>
  );
}

// La page commune aux deux équipes, créée quand un défi est accepté.
function MatchPage() {
  const id = useSearchParams().get("id") ?? "";
  const { user } = useSession();
  const [m, setM] = useState<Match | null | undefined>(undefined);
  const [home, setHome] = useState<TeamMember[]>([]);
  const [away, setAway] = useState<TeamMember[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  const load = useCallback(async () => {
    const match = await store.getMatch(id);
    setM(match);
    if (match) {
      store.getTeamMembers(match.home_team_id).then(setHome);
      store.getTeamMembers(match.away_team_id).then(setAway);
    }
    return match;
  }, [id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (m === undefined) return <Loading />;
  if (m === null)
    return (
      <main className="page">
        <TopBar back="/defis" />
        <p className="empty">Match introuvable.</p>
      </main>
    );

  const iAmHome = m.home_team?.captain_id === user?.id;
  const iAmAway = m.away_team?.captain_id === user?.id;
  const myConfirmed = iAmHome ? m.home_confirmed : iAmAway ? m.away_confirmed : false;
  const otherConfirmed = iAmHome ? m.away_confirmed : m.home_confirmed;
  const other = iAmHome ? m.away_team : m.home_team;
  const confirmed = m.status === "confirmed";

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      const after = await load();
      if (after?.status === "confirmed") setCelebrate(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <TopBar back="/defis" title="Match" right={<span style={{ width: 44 }} />} />

      <div className={`versus ${confirmed ? "green" : "ink"}`}>
        <p className="code">{m.home_team?.short_name}</p>
        <p className="contre">contre</p>
        <p className="code">{m.away_team?.short_name}</p>
        <p className="sub">
          {m.home_team?.name} reçoit {m.away_team?.name}.
        </p>
      </div>

      {celebrate && (
        <p className="notice" style={{ marginTop: 16 }}>
          <b>C&apos;est officiel : match confirmé par les deux capitaines.</b> Rendez-vous sur le terrain !
        </p>
      )}

      <div className="status-steps" aria-label="Statut du match">
        <div className="on">
          Déclaré<small>Défi accepté</small>
        </div>
        <div className={confirmed ? "on" : ""}>
          Confirmé<small>{confirmed ? "Par les 2 capitaines" : `${Number(m.home_confirmed) + Number(m.away_confirmed)}/2 capitaines`}</small>
        </div>
        <div className="later">
          Vérifié<small>Par un arbitre · plus tard</small>
        </div>
      </div>

      <div className="facts">
        <p className="big">{formatDate(m.match_date, m.match_time)}</p>
        <p className="big">
          {m.city} · {formatLabel(m.format)}
        </p>
        <p className="mute" style={{ margin: "8px 0 0" }}>
          {m.venue || "Terrain à définir"} · {m.indoor ? "Intérieur" : "Extérieur"}
        </p>
        {m.venue && (
          <a className="btn ghost small" style={{ marginTop: 14 }} href={mapsLink(m.venue, m.city)} target="_blank" rel="noreferrer">
            Voir le terrain sur la carte ↗
          </a>
        )}
      </div>

      <section className="section">
        <h2 className="h2">Les équipes</h2>
        <div className="teams2">
          <Roster team={m.home_team} members={home} ok={m.home_confirmed} />
          <Roster team={m.away_team} members={away} ok={m.away_confirmed} />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="h3">Discuter avec l&apos;autre capitaine</h2>
          <Soon />
        </div>
        <p className="mute small" style={{ margin: 0 }}>
          Messagerie pour changer d&apos;heure ou proposer un autre terrain : prévue dans une prochaine étape.
        </p>
      </section>

      {error && <p className="error" style={{ marginTop: 16 }}>{error}</p>}

      {(iAmHome || iAmAway) && !confirmed && (
        <div className="sticky-actions">
          {myConfirmed ? (
            <p className="notice" style={{ margin: 0 }}>
              Tu as confirmé. En attente de {other?.name}.
            </p>
          ) : (
            <button className="btn green" disabled={busy} onClick={() => act(() => store.confirmMatch(m.id))}>
              Confirmer le match
            </button>
          )}
          {store.mode === "demo" && store.simulateOpponent && other?.is_demo && !otherConfirmed && (
            <div className="sim-box" style={{ marginTop: 4 }}>
              <Sim /> <b>Confirmation de {other.name}</b>
              <p>Équipe fictive : tu joues le rôle de son capitaine.</p>
              <button className="btn small" disabled={busy} onClick={() => act(() => store.simulateOpponent!("match", m.id))}>
                Il confirme
              </button>
            </div>
          )}
        </div>
      )}

      {confirmed && (
        <div className="sim-box">
          <b>Après le match : score et évaluations</b> <Soon />
          <p>
            Saisie du score validée par les deux capitaines, puis notes de fair-play et de niveau. C&apos;est la prochaine
            étape du développement.
          </p>
          <Link href="/" className="btn ghost small">Retour à l&apos;accueil</Link>
        </div>
      )}
    </main>
  );
}

function Roster({ team, members, ok }: { team?: Team; members: TeamMember[]; ok: boolean }) {
  return (
    <div>
      <p className="eyebrow">{team?.short_name}</p>
      <p className="h3" style={{ marginTop: 4 }}>{team?.name}</p>
      <p className="small" style={{ margin: "6px 0 0" }}>
        {ok ? <span className="check">✓ A confirmé</span> : <span className="mute">Pas encore confirmé</span>}
      </p>
      <ul>
        {members.map((mb) => (
          <li key={mb.profile_id}>
            {mb.profile?.pseudo ?? "Joueur"}
            {mb.role === "captain" ? " (C)" : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
