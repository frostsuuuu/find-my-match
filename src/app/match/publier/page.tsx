"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { today } from "@/lib/format";
import { FORMATS, type Format } from "@/lib/types";
import { Chips, Guard, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard need="team">
      <PublishListing />
    </Guard>
  );
}

function PublishListing() {
  const router = useRouter();
  const { captainTeams } = useSession();
  const [teamId, setTeamId] = useState(captainTeams[0]?.id ?? "");
  const team = captainTeams.find((t) => t.id === teamId);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [city, setCity] = useState(team?.city ?? "");
  const [venue, setVenue] = useState(team?.home_venue ?? "");
  const [format, setFormat] = useState<Format>(team?.preferred_format ?? "7v7");
  const [indoor, setIndoor] = useState(false);
  const [booked, setBooked] = useState(false);
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (captainTeams.length === 0)
    return (
      <main className="page">
        <TopBar back="/match" />
        <p className="empty">Seul un capitaine peut publier une annonce.</p>
      </main>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) return setError("Choisis une date.");
    if (date < today()) return setError("La date est déjà passée.");
    if (!city.trim()) return setError("Indique la ville.");
    setBusy(true);
    try {
      await store.createListing({
        team_id: teamId,
        match_date: date,
        match_time: time,
        city: city.trim(),
        venue: venue.trim(),
        format,
        indoor,
        booked,
        budget_per_player: budget ? Number(budget) : null,
        message: message.trim(),
      });
      router.push("/match");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <TopBar back="/match" title="Nouvelle annonce" />
      <h1 className="display" style={{ marginTop: 16 }}>
        On cherche <em>un adversaire</em>
      </h1>
      <p className="lead">Ton annonce sera visible par toutes les équipes. Elles pourront te défier en un clic.</p>

      <form className="form" onSubmit={submit}>
        {captainTeams.length > 1 && (
          <label className="field">
            <span>Équipe</span>
            <select className="select" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              {captainTeams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
        )}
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
            <span>Terrain</span>
            <input className="input" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Nom du terrain" />
          </label>
        </div>
        <div className="field">
          <span className="label">Terrain</span>
          <div className="chips">
            <button type="button" className="chip" aria-pressed={!indoor} onClick={() => setIndoor(false)}>Extérieur</button>
            <button type="button" className="chip" aria-pressed={indoor} onClick={() => setIndoor(true)}>Intérieur</button>
            <button type="button" className="chip g" aria-pressed={booked} onClick={() => setBooked((v) => !v)}>
              {booked ? "✓ Déjà réservé" : "Déjà réservé ?"}
            </button>
          </div>
        </div>
        <label className="field">
          <span>
            Participation par joueur <span className="hint">· en €, vide si gratuit</span>
          </span>
          <input className="input" type="number" min={0} max={100} inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </label>
        <label className="field">
          <span>
            Message <span className="hint">· facultatif</span>
          </span>
          <textarea className="textarea" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={300} placeholder="On a le terrain, il nous manque juste une équipe en face." />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn green" disabled={busy}>{busy ? "Publication…" : "Publier l'annonce"}</button>
      </form>
    </main>
  );
}
