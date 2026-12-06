"use client";

import { useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { initials } from "@/lib/format";
import { POSITIONS, levelLabel, type Profile } from "@/lib/types";
import { Guard, LevelBar, Loading, Soon, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <FindAPlayer />
    </Guard>
  );
}

// « Find a Player » : la liste des joueurs est réelle, le recrutement arrive ensuite.
function FindAPlayer() {
  const { user } = useSession();
  const [players, setPlayers] = useState<Profile[] | null>(null);
  const [pos, setPos] = useState("");

  useEffect(() => {
    store.listPlayers().then(setPlayers);
  }, []);

  const shown = (players ?? []).filter((p) => p.id !== user?.id).filter((p) => !pos || p.positions.includes(pos));

  return (
    <main className="page">
      <TopBar back="/" />
      <h1 className="display" style={{ marginTop: 16 }}>
        Trouve des <em>joueurs</em>
      </h1>
      <p className="lead">
        Recruter un joueur ou proposer un match ponctuel : <Soon /> Pour l&apos;instant, tu peux parcourir les fiches.
      </p>

      <div className="filters" style={{ marginTop: 18 }}>
        <button className="chip" aria-pressed={!pos} onClick={() => setPos("")}>Tous</button>
        {POSITIONS.map((p) => (
          <button key={p} className="chip" aria-pressed={pos === p} onClick={() => setPos(pos === p ? "" : p)}>
            {p}
          </button>
        ))}
      </div>

      {players === null ? (
        <Loading />
      ) : shown.length === 0 ? (
        <div className="empty">Aucun joueur pour ce poste pour l&apos;instant.</div>
      ) : (
        <div className="list">
          {shown.map((p) => (
            <div key={p.id} className="item">
              <span className="avatar">{initials(p.pseudo)}</span>
              <div>
                <div className="name">{p.pseudo}</div>
                <div className="meta">
                  {p.positions.join(", ")} · {p.city}
                </div>
                <span className="tag soft">{levelLabel(p.declared_level)}</span>
                {p.id.startsWith("demo-") && <span className="tag soft">Fictif</span>}
              </div>
              <LevelBar value={p.declared_level} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
