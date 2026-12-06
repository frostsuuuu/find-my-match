"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { initials } from "@/lib/format";
import { levelLabel } from "@/lib/types";
import { Guard, LevelBar, Soon, TeamBadge, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <MyProfile />
    </Guard>
  );
}

function MyProfile() {
  const router = useRouter();
  const { profile: p, user, teams, refresh } = useSession();
  if (!p) return null;

  return (
    <main className="page">
      <TopBar back="/" right={<Link href="/profil/creer" className="btn ghost small">Modifier</Link>} />

      <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 12 }}>
        <span className="avatar" style={{ width: 76, height: 76, fontSize: 24 }}>
          {initials(p.pseudo)}
        </span>
        <div>
          <h1 className="h2" style={{ fontSize: 32 }}>{p.pseudo}</h1>
          <p className="mute" style={{ margin: "2px 0 0" }}>
            {p.city}
            {p.age ? ` · ${p.age} ans` : ""}
          </p>
        </div>
      </div>

      <div className="chips" style={{ marginTop: 18 }}>
        {p.positions.map((pos) => (
          <span key={pos} className="tag k" style={{ marginTop: 0 }}>{pos}</span>
        ))}
        <span className="tag" style={{ marginTop: 0 }}>Pied {p.strong_foot.toLowerCase()}</span>
        {p.play_style && <span className="tag soft" style={{ marginTop: 0 }}>{p.play_style}</span>}
      </div>

      {p.bio && <p style={{ marginTop: 18 }}>{p.bio}</p>}

      <section className="section">
        <h2 className="h2">Niveau</h2>
        <div className="list" style={{ marginTop: 12 }}>
          <div className="item" style={{ gridTemplateColumns: "1fr auto" }}>
            <div>
              <div className="name">Déclaré</div>
              <div className="meta">{levelLabel(p.declared_level)}</div>
            </div>
            <LevelBar value={p.declared_level} />
          </div>
          <div className="item" style={{ gridTemplateColumns: "1fr auto" }}>
            <div>
              <div className="name">Communautaire</div>
              <div className="meta">Calculé à partir des avis après tes matchs confirmés.</div>
            </div>
            <Soon />
          </div>
          <div className="item" style={{ gridTemplateColumns: "1fr auto" }}>
            <div>
              <div className="name">Fiabilité</div>
              <div className="meta">Présence et ponctualité aux matchs prévus.</div>
            </div>
            <Soon />
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="h2">Équipes</h2>
        {teams.length === 0 ? (
          <p className="mute">
            Aucune équipe. <Link href="/equipe/creer" className="green" style={{ fontWeight: 700 }}>En créer une</Link>
          </p>
        ) : (
          <div className="list" style={{ marginTop: 12 }}>
            {teams.map((t) => (
              <Link key={t.id} href={`/equipe/fiche?id=${t.id}`} className="item">
                <TeamBadge team={t} mine />
                <div>
                  <div className="name">{t.name}</div>
                  <div className="meta">{t.captain_id === p.id ? "Capitaine" : "Joueur"} · {t.city}</div>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">
            CV <em>footballistique</em>
          </h2>
          <Soon />
        </div>
        <p className="mute">
          Anciens clubs, catégories, centres de formation, distinctions, avec la différence entre parcours déclaré et
          vérifié. Prévu dans la prochaine étape.
        </p>
      </section>

      <hr className="rule" />
      <p className="mute small">Connecté·e avec {user?.email}</p>
      <button
        className="btn ghost"
        onClick={async () => {
          await store.signOut();
          await refresh();
          router.push("/");
        }}
      >
        Me déconnecter
      </button>
    </main>
  );
}
