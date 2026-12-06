"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { formatDate, today } from "@/lib/format";
import { FORMATS, levelLabel, type Format, type Listing, type Team } from "@/lib/types";
import { Chips, TeamBadge, TopBar } from "./ui";

// Formulaire « Envoyer un défi ».
// - opponent : l'équipe défiée
// - listing  : si on répond à une annonce, la date et le lieu sont déjà fixés
export function ChallengeForm({ opponent, listing }: { opponent: Team; listing?: Listing }) {
  const router = useRouter();
  const { captainTeams } = useSession();
  const [fromId, setFromId] = useState(captainTeams[0]?.id ?? "");
  const [date, setDate] = useState(listing?.match_date ?? "");
  const [time, setTime] = useState(listing?.match_time.slice(0, 5) ?? "19:00");
  const [city, setCity] = useState(listing?.city ?? opponent.city);
  const [venue, setVenue] = useState(listing?.venue ?? opponent.home_venue);
  const [format, setFormat] = useState<Format>(listing?.format ?? opponent.preferred_format);
  const [indoor, setIndoor] = useState(listing?.indoor ?? false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fixed = !!listing;

  if (captainTeams.length === 0)
    return (
      <main className="page">
        <TopBar back={true} />
        <p className="empty">Seul le capitaine d&apos;une équipe peut envoyer un défi.</p>
      </main>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) return setError("Choisis une date.");
    if (date < today()) return setError("La date est déjà passée.");
    setBusy(true);
    try {
      const c = await store.sendChallenge({
        from_team_id: fromId,
        to_team_id: opponent.id,
        listing_id: listing?.id ?? null,
        match_date: date,
        match_time: time,
        city: city.trim(),
        venue: venue.trim(),
        format,
        indoor,
        message: message.trim(),
      });
      router.push(`/defis/fiche?id=${c.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <TopBar back={true} title="Envoyer un défi" />

      <div className="versus ink" style={{ marginTop: 4 }}>
        <p className="eyebrow" style={{ color: "#a3a5a0" }}>Tu défies</p>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
          <TeamBadge team={opponent} size="lg" />
          <div>
            <p className="h2" style={{ fontSize: 28 }}>{opponent.name}</p>
            <p style={{ margin: "4px 0 0", color: "#c9c9c4" }}>
              {opponent.city} · {levelLabel(opponent.level)}
            </p>
          </div>
        </div>
        {listing?.message && <p className="quote">« {listing.message} »</p>}
        {fixed && (
          <p className="sub">
            {formatDate(listing.match_date, listing.match_time)} · {listing.city} · {listing.format}
          </p>
        )}
      </div>

      <form className="form" onSubmit={submit}>
        {captainTeams.length > 1 && (
          <label className="field">
            <span>Avec quelle équipe ?</span>
            <select className="select" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {captainTeams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
        )}

        {!fixed && (
          <>
            <div className="row2">
              <label className="field">
                <span>Date</span>
                <input className="input" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="field">
                <span>Heure</span>
                <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </label>
            </div>
            <div className="field">
              <span className="label">Format</span>
              <Chips options={FORMATS.map((f) => ({ value: f, label: f }))} value={format} onChange={setFormat} green />
            </div>
            <div className="row2">
              <label className="field">
                <span>Ville</span>
                <input className="input" value={city} onChange={(e) => setCity(e.target.value)} />
              </label>
              <label className="field">
                <span>Terrain proposé</span>
                <input className="input" value={venue} onChange={(e) => setVenue(e.target.value)} />
              </label>
            </div>
            <div className="chips">
              <button type="button" className="chip" aria-pressed={!indoor} onClick={() => setIndoor(false)}>Extérieur</button>
              <button type="button" className="chip" aria-pressed={indoor} onClick={() => setIndoor(true)}>Intérieur</button>
            </div>
          </>
        )}

        <label className="field">
          <span>
            Un mot pour le capitaine <span className="hint">· facultatif</span>
          </span>
          <textarea className="textarea" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={300} placeholder="Salut ! Partants pour un match ?" />
        </label>

        {error && <p className="error">{error}</p>}
        <button className="btn green" disabled={busy}>{busy ? "Envoi…" : "Envoyer le défi"}</button>
        <p className="mute small" style={{ margin: 0, textAlign: "center" }}>
          Le capitaine adverse pourra accepter ou refuser. Tu peux annuler tant qu&apos;il n&apos;a pas répondu.
        </p>
      </form>
    </main>
  );
}
