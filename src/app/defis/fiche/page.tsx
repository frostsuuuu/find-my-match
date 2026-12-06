"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { formatDate, formatLabel, isRecent, mapsLink } from "@/lib/format";
import type { Challenge } from "@/lib/types";
import { Guard, Loading, Sim, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Guard>
        <ChallengeDetail />
      </Guard>
    </Suspense>
  );
}

function ChallengeDetail() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { user } = useSession();
  const [c, setC] = useState<Challenge | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => store.getChallenge(id).then(setC), [id]);
  useEffect(() => {
     
    load();
  }, [load]);

  if (c === undefined) return <Loading />;
  if (c === null)
    return (
      <main className="page">
        <TopBar back="/defis" />
        <p className="empty">Défi introuvable.</p>
      </main>
    );

  const iAmReceiver = c.to_team?.captain_id === user?.id;
  const iAmSender = c.from_team?.captain_id === user?.id;
  const justSent = iAmSender && c.status === "pending" && isRecent(c.created_at, 60_000);

  async function act(fn: () => Promise<unknown>, after?: (r: unknown) => void) {
    setBusy(true);
    setError(null);
    try {
      const r = await fn();
      if (after) after(r);
      else await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const headline = iAmReceiver
    ? `${c.from_team?.name} défie ton équipe, ${c.to_team?.name}.`
    : `Ton équipe ${c.from_team?.name} défie ${c.to_team?.name}.`;

  return (
    <main className="page">
      <TopBar back="/defis" title={iAmReceiver ? "Nouveau défi" : "Défi envoyé"} right={<span style={{ width: 44 }} />} />

      <div className={`versus ${iAmReceiver && c.status === "pending" ? "green" : "ink"}`}>
        <p className="code">{c.from_team?.short_name}</p>
        <p className="contre">contre</p>
        <p className="code">{c.to_team?.short_name}</p>
        <p className="sub">{headline}</p>
      </div>

      {justSent && (
        <p className="notice" style={{ marginTop: 16 }}>
          <b>Défi envoyé.</b> Le capitaine de {c.to_team?.name} va recevoir ta proposition.
        </p>
      )}

      <div className="facts">
        <p className="big">{formatDate(c.match_date, c.match_time)}</p>
        <p className="big">
          {c.city} · {formatLabel(c.format)}
        </p>
        <p className="mute" style={{ margin: "8px 0 0" }}>
          {c.venue || "Terrain à définir"} · {c.indoor ? "Intérieur" : "Extérieur"}
        </p>
        {c.venue && (
          <a className="btn ghost small" style={{ marginTop: 14 }} href={mapsLink(c.venue, c.city)} target="_blank" rel="noreferrer">
            Voir le terrain sur la carte ↗
          </a>
        )}
        {c.message && <p className="quote">« {c.message} »</p>}
      </div>

      {error && <p className="error" style={{ marginTop: 16 }}>{error}</p>}

      {/* Le capitaine défié répond */}
      {iAmReceiver && c.status === "pending" && (
        <div className="sticky-actions">
          <button
            className="btn"
            disabled={busy}
            onClick={() =>
              act(
                () => store.respondChallenge(c.id, true),
                (matchId) => router.push(`/matchs/fiche?id=${matchId as string}`),
              )
            }
          >
            J&apos;accepte
          </button>
          <button className="link-btn" disabled={busy} onClick={() => act(() => store.respondChallenge(c.id, false))}>
            Pas cette fois
          </button>
        </div>
      )}

      {/* Le capitaine qui a défié attend la réponse */}
      {iAmSender && c.status === "pending" && (
        <>
          <p className="notice" style={{ marginTop: 20 }}>En attente de la réponse de {c.to_team?.name}.</p>
          <button className="btn danger" style={{ marginTop: 12 }} disabled={busy} onClick={() => act(() => store.cancelChallenge(c.id))}>
            Annuler le défi
          </button>
          {store.mode === "demo" && store.simulateOpponent && (
            <div className="sim-box">
              <Sim /> <b>Réponse de l&apos;adversaire</b>
              <p>
                {c.to_team?.name} est une équipe fictive. En vrai, son capitaine répondrait depuis son téléphone. Ici, tu
                joues son rôle :
              </p>
              <div className="btn-row">
                <button className="btn small" disabled={busy} onClick={() => act(() => store.simulateOpponent!("challenge", c.id, true))}>
                  Il accepte
                </button>
                <button className="btn ghost small" disabled={busy} onClick={() => act(() => store.simulateOpponent!("challenge", c.id, false))}>
                  Il refuse
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {c.status === "accepted" && c.match_id && (
        <div className="sticky-actions">
          <p className="notice" style={{ margin: 0 }}>
            <b>Défi accepté !</b> Le match est créé : il reste à le confirmer des deux côtés.
          </p>
          <Link href={`/matchs/fiche?id=${c.match_id}`} className="btn green">
            Voir la page du match
          </Link>
        </div>
      )}
      {c.status === "declined" && (
        <p className="notice" style={{ marginTop: 20, borderColor: "var(--mute)" }}>
          Défi refusé. Pas grave : d&apos;autres équipes cherchent un adversaire.{" "}
          <Link href="/match" className="green" style={{ fontWeight: 700 }}>Voir les annonces</Link>
        </p>
      )}
      {c.status === "cancelled" && (
        <p className="notice" style={{ marginTop: 20, borderColor: "var(--mute)" }}>Ce défi a été annulé.</p>
      )}
    </main>
  );
}
