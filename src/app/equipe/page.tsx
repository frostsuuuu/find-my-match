"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";
import { Guard, TeamBadge, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <MyTeams />
    </Guard>
  );
}

function MyTeams() {
  const { teams, profile } = useSession();
  return (
    <main className="page">
      <TopBar />
      <h1 className="display" style={{ marginTop: 16 }}>
        Tes <em>équipes</em>
      </h1>
      <p className="lead">Un joueur peut appartenir à plusieurs équipes.</p>

      {teams.length === 0 ? (
        <div className="empty" style={{ marginTop: 24 }}>
          Tu n&apos;as pas encore d&apos;équipe.
          <Link href="/equipe/creer" className="btn">Créer mon équipe</Link>
        </div>
      ) : (
        <div className="list" style={{ marginTop: 24 }}>
          {teams.map((t) => (
            <Link key={t.id} href={`/equipe/fiche?id=${t.id}`} className="item">
              <TeamBadge team={t} mine />
              <div>
                <div className="name">{t.name}</div>
                <div className="meta">
                  {t.city} · {t.preferred_format} · {t.captain_id === profile?.id ? "Capitaine" : "Joueur"}
                </div>
              </div>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      )}

      {teams.length > 0 && (
        <Link href="/equipe/creer" className="btn ghost" style={{ marginTop: 24 }}>
          Créer une autre équipe
        </Link>
      )}
    </main>
  );
}
