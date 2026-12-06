"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { FEET, LEVELS, POSITIONS, levelLabel } from "@/lib/types";
import { Chips, Guard, LevelPicker, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard need="user">
      <ProfileForm />
    </Guard>
  );
}

function ProfileForm() {
  const router = useRouter();
  const { user, profile, teams, refresh } = useSession();
  const editing = !!profile;
  const [pseudo, setPseudo] = useState(profile?.pseudo ?? "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [positions, setPositions] = useState<string[]>(profile?.positions ?? []);
  const [foot, setFoot] = useState(profile?.strong_foot ?? "Droit");
  const [style, setStyle] = useState(profile?.play_style ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [level, setLevel] = useState(profile?.declared_level ?? 2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function togglePos(p: string) {
    setPositions((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : cur.length >= 3 ? cur : [...cur, p]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pseudo.trim().length < 2) return setError("Ton pseudo doit faire au moins 2 caractères.");
    if (!city.trim()) return setError("Indique ta ville.");
    if (positions.length === 0) return setError("Choisis au moins un poste.");
    setBusy(true);
    try {
      await store.saveProfile({
        id: user!.id,
        pseudo: pseudo.trim(),
        city: city.trim(),
        age: age ? Number(age) : null,
        positions,
        strong_foot: foot,
        play_style: style.trim(),
        bio: bio.trim(),
        declared_level: level,
      });
      await refresh();
      router.push(editing ? "/profil" : teams.length ? "/" : "/equipe/creer");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <TopBar back={editing ? "/profil" : undefined} right={<span style={{ width: 44 }} />} />
      {!editing && (
        <div className="progress" aria-label="Étape 2 sur 3">
          <i className="on" />
          <i className="on" />
          <i />
        </div>
      )}
      <p className="eyebrow">{editing ? "Modifier" : "Étape 2 sur 3"}</p>
      <h1 className="display" style={{ marginTop: 8 }}>
        Ta fiche de <em>joueur</em>
      </h1>
      <p className="lead">C&apos;est ce que verront les capitaines et les autres joueurs.</p>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Pseudo</span>
          <input className="input" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={30} placeholder="Ex : Yanis K." />
        </label>
        <div className="row2">
          <label className="field">
            <span>Ville</span>
            <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Paris 20e" />
          </label>
          <label className="field">
            <span>
              Âge <span className="hint">· facultatif</span>
            </span>
            <input className="input" type="number" min={12} max={99} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
          </label>
        </div>

        <div className="field">
          <span className="label">
            Postes <span className="hint">· jusqu&apos;à 3</span>
          </span>
          <Chips options={POSITIONS.map((p) => ({ value: p, label: p }))} value={positions} onChange={togglePos} green />
        </div>

        <div className="field">
          <span className="label">Pied fort</span>
          <Chips options={FEET.map((f) => ({ value: f as string, label: f }))} value={foot} onChange={setFoot} />
        </div>

        <div className="field">
          <span className="label">
            Ton niveau <span className="hint">· {levelLabel(level)}</span>
          </span>
          <LevelPicker value={level} onChange={setLevel} />
          <span className="hint">
            {LEVELS.map((l) => `${l.value} ${l.label}`).join(" · ")}. C&apos;est ton niveau <b>déclaré</b> : il sera
            complété par les avis après tes matchs.
          </span>
        </div>

        <label className="field">
          <span>
            Style de jeu <span className="hint">· facultatif</span>
          </span>
          <input className="input" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Box-to-box, technique, gros volume…" maxLength={60} />
        </label>

        <label className="field">
          <span>
            Bio <span className="hint">· facultatif</span>
          </span>
          <textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} placeholder="Ton parcours, ce que tu cherches…" />
        </label>

        {error && <p className="error">{error}</p>}
        <button className="btn green" disabled={busy}>
          {busy ? "Enregistrement…" : editing ? "Enregistrer" : "Continuer"}
        </button>
      </form>
    </main>
  );
}
