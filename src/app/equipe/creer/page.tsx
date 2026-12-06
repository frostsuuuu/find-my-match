"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { FORMATS, levelLabel, type Format } from "@/lib/types";
import { Chips, Guard, LevelPicker, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <TeamForm />
    </Guard>
  );
}

function suggestCode(name: string) {
  const words = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .split(/\s+/)
    .filter((w) => w && !["FC", "AS", "DE", "DU", "LA", "LE", "LES", "CITY", "UNITED"].includes(w));
  if (words.length >= 3) return words.slice(0, 3).map((w) => w[0]).join("");
  if (words.length === 2) return (words[0].slice(0, 2) + words[1][0]).slice(0, 3);
  return (words[0] ?? "").slice(0, 3);
}

function TeamForm() {
  const router = useRouter();
  const { user, profile, teams, refresh } = useSession();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);
  const [city, setCity] = useState(profile?.city ?? "");
  const [format, setFormat] = useState<Format>("7v7");
  const [level, setLevel] = useState(profile?.declared_level ?? 2);
  const [venue, setVenue] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = teams.length === 0;

  const shownCode = codeTouched ? code : suggestCode(name);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("Donne un nom à ton équipe.");
    if (!/^[A-Z0-9]{2,4}$/.test(shownCode)) return setError("Le sigle doit faire 2 à 4 lettres ou chiffres.");
    if (!city.trim()) return setError("Indique la ville de l'équipe.");
    setBusy(true);
    try {
      const team = await store.createTeam({
        name: name.trim(),
        short_name: shownCode,
        city: city.trim(),
        description: description.trim(),
        level,
        preferred_format: format,
        home_venue: venue.trim(),
        captain_id: user!.id,
      });
      await refresh();
      router.push(`/equipe/fiche?id=${team.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <TopBar back={first ? undefined : "/equipe"} right={<span style={{ width: 44 }} />} />
      {first && (
        <div className="progress" aria-label="Étape 3 sur 3">
          <i className="on" />
          <i className="on" />
          <i className="on" />
        </div>
      )}
      <p className="eyebrow">{first ? "Étape 3 sur 3" : "Nouvelle équipe"}</p>
      <h1 className="display" style={{ marginTop: 8 }}>
        Monte ton <em>équipe</em>
      </h1>
      <p className="lead">Tu en seras le capitaine. Tu pourras inviter tes joueurs ensuite.</p>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Nom de l&apos;équipe</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Ex : Oberkampf United" />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 14, alignItems: "end" }}>
          <span className="badge lg mine" aria-hidden="true">{shownCode || "—"}</span>
          <label className="field">
            <span>
              Sigle <span className="hint">· 2 à 4 caractères</span>
            </span>
            <input
              className="input"
              value={shownCode}
              onChange={(e) => {
                setCodeTouched(true);
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4));
              }}
              placeholder="OBK"
            />
          </label>
        </div>
        <p className="hint mute small" style={{ marginTop: -8 }}>
          Le sigle sert de logo pour l&apos;instant. L&apos;envoi d&apos;un vrai logo arrivera avec le stockage des photos.
        </p>

        <label className="field">
          <span>Ville</span>
          <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Paris 11e" />
        </label>

        <div className="field">
          <span className="label">Format préféré</span>
          <Chips options={FORMATS.map((f) => ({ value: f, label: f }))} value={format} onChange={setFormat} green />
        </div>

        <div className="field">
          <span className="label">
            Niveau de l&apos;équipe <span className="hint">· {levelLabel(level)}</span>
          </span>
          <LevelPicker value={level} onChange={setLevel} />
        </div>

        <label className="field">
          <span>
            Terrain habituel <span className="hint">· facultatif</span>
          </span>
          <input className="input" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="City stade, complexe…" />
        </label>

        <label className="field">
          <span>
            Présentation <span className="hint">· facultatif</span>
          </span>
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} placeholder="Votre état d'esprit, vos créneaux…" />
        </label>

        {error && <p className="error">{error}</p>}
        <button className="btn green" disabled={busy}>
          {busy ? "Création…" : "Créer l'équipe"}
        </button>
      </form>
    </main>
  );
}
