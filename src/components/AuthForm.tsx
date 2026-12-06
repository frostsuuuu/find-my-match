"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { TopBar } from "./ui";

export function AuthForm({ mode }: { mode: "signup" | "signin" }) {
  const router = useRouter();
  const { refresh } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkMail, setCheckMail] = useState(false);
  const signup = mode === "signup";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (signup && !consent) {
      setError("Merci d'accepter les conditions pour créer ton compte.");
      return;
    }
    setBusy(true);
    try {
      if (signup) {
        const { needsEmailConfirmation } = await store.signUp(email, password);
        if (needsEmailConfirmation) {
          setCheckMail(true);
          return;
        }
        await refresh();
        router.push("/profil/creer");
      } else {
        await store.signIn(email, password);
        await refresh();
        router.push("/");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (checkMail) {
    return (
      <main className="page">
        <TopBar back="/" />
        <h1 className="display" style={{ marginTop: 24 }}>
          Vérifie tes <em>e-mails</em>
        </h1>
        <p className="lead">
          On vient d&apos;envoyer un lien à <b>{email}</b>. Clique dessus pour activer ton compte, puis reviens te
          connecter.
        </p>
        <Link href="/connexion" className="btn" style={{ marginTop: 28 }}>
          Me connecter
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <TopBar back="/" right={<span style={{ width: 44 }} />} />
      {signup && (
        <div className="progress" aria-label="Étape 1 sur 3">
          <i className="on" />
          <i />
          <i />
        </div>
      )}
      <p className="eyebrow">{signup ? "Étape 1 sur 3" : "Bon retour"}</p>
      <h1 className="display" style={{ marginTop: 8 }}>
        {signup ? (
          <>
            Crée ton <em>compte</em>
          </>
        ) : (
          <>
            Connecte<em>-toi</em>
          </>
        )}
      </h1>
      {store.mode === "demo" && (
        <p className="notice" style={{ marginTop: 18 }}>
          <b>Mode démo :</b> utilise n&apos;importe quel e-mail, il ne sera pas vérifié et rien n&apos;est envoyé.
        </p>
      )}

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>E-mail</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="toi@exemple.fr"
          />
        </label>
        <label className="field">
          <span>
            Mot de passe <span className="hint">· 6 caractères minimum</span>
          </span>
          <input
            className="input"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {signup && (
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14 }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              style={{ width: 20, height: 20, marginTop: 1, accentColor: "var(--green)" }}
            />
            <span>
              J&apos;accepte que mes informations de joueur soient visibles par les membres de Find Your Match.{" "}
              <span className="mute">(Conditions complètes et politique RGPD : à rédiger avant le lancement public.)</span>
            </span>
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn green" disabled={busy}>
          {busy ? "Un instant…" : signup ? "Créer mon compte" : "Me connecter"}
        </button>
      </form>

      <p className="mute small" style={{ marginTop: 20, textAlign: "center" }}>
        {signup ? (
          <>
            Déjà inscrit·e ? <Link href="/connexion" className="green" style={{ fontWeight: 700 }}>Se connecter</Link>
          </>
        ) : (
          <>
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="green" style={{ fontWeight: 700 }}>
              Créer un compte
            </Link>
          </>
        )}
      </p>
    </main>
  );
}
