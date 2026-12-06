"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { shortDate } from "@/lib/format";
import type { Challenge, Match } from "@/lib/types";
import { Guard, Loading, TeamBadge, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <Inbox />
    </Guard>
  );
}

const STATUS_LABEL: Record<Challenge["status"], string> = {
  pending: "En attente",
  accepted: "Accepté",
  declined: "Refusé",
  cancelled: "Annulé",
};

function Inbox() {
  const { teams } = useSession();
  const [challenges, setChallenges] = useState<Challenge[] | null>(null);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [tab, setTab] = useState<"received" | "sent">("received");
  const ids = teams.map((t) => t.id);

  useEffect(() => {
    const myIds = teams.map((t) => t.id);
    store.listMyChallenges(myIds).then(setChallenges);
    store.listMyMatches(myIds).then(setMatches);
  }, [teams]);

  const received = (challenges ?? []).filter((c) => ids.includes(c.to_team_id));
  const sent = (challenges ?? []).filter((c) => ids.includes(c.from_team_id));
  const shown = tab === "received" ? received : sent;
  const pendingReceived = received.filter((c) => c.status === "pending").length;

  return (
    <main className="page">
      <TopBar />
      <h1 className="display" style={{ marginTop: 16 }}>
        Défis <em>&amp; matchs</em>
      </h1>

      <section className="section" style={{ marginTop: 24 }}>
        <h2 className="h2">Matchs à venir</h2>
        {matches === null ? (
          <Loading />
        ) : matches.length === 0 ? (
          <p className="mute">Aucun match pour l&apos;instant. Un défi accepté devient un match.</p>
        ) : (
          <div className="list" style={{ marginTop: 12 }}>
            {matches.map((m) => {
              const opp = ids.includes(m.home_team_id) ? m.away_team : m.home_team;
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

      <div className="tabs" role="tablist" style={{ marginTop: 32 }}>
        <button role="tab" aria-selected={tab === "received"} onClick={() => setTab("received")}>
          Reçus{pendingReceived ? ` · ${pendingReceived}` : ""}
        </button>
        <button role="tab" aria-selected={tab === "sent"} onClick={() => setTab("sent")}>
          Envoyés
        </button>
      </div>

      {challenges === null ? (
        <Loading />
      ) : shown.length === 0 ? (
        <div className="empty">
          {tab === "received" ? "Aucun défi reçu pour l'instant." : "Tu n'as encore défié personne."}
          {tab === "sent" && (
            <Link href="/match" className="btn">
              Trouver un adversaire
            </Link>
          )}
        </div>
      ) : (
        <div className="list">
          {shown.map((c) => {
            const other = tab === "received" ? c.from_team : c.to_team;
            return (
              <Link key={c.id} href={`/defis/fiche?id=${c.id}`} className="item">
                <TeamBadge team={other} />
                <div>
                  <div className="name">{tab === "received" ? `${other?.name} te défie` : `Défi à ${other?.name}`}</div>
                  <div className="meta">
                    {shortDate(c.match_date, c.match_time)} · {c.format}
                  </div>
                </div>
                <span className={`tag ${c.status === "pending" ? "k" : c.status === "accepted" ? "g" : "soft"}`}>
                  {STATUS_LABEL[c.status]}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
