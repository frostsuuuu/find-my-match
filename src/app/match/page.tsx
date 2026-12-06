"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { store } from "@/lib/store";
import { useSession } from "@/lib/session";
import { inDaysISO, shortDate, today } from "@/lib/format";
import { FORMATS, levelLabel, type Format, type Listing, type Team } from "@/lib/types";
import { Chips, Guard, LevelBar, Loading, Soon, TeamBadge, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard>
      <FindAMatch />
    </Guard>
  );
}

type When = "all" | "week" | "weekend";
type Ground = "all" | "indoor" | "outdoor";

function FindAMatch() {
  const { teams, captainTeams, profile } = useSession();
  const [tab, setTab] = useState<"listings" | "teams">("listings");
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [allTeams, setAllTeams] = useState<Team[] | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filtres
  const [city, setCity] = useState("");
  const [format, setFormat] = useState<Format | "">("");
  const [nearLevel, setNearLevel] = useState(false);
  const [when, setWhen] = useState<When>("all");
  const [ground, setGround] = useState<Ground>("all");
  const [bookedOnly, setBookedOnly] = useState(false);
  const [maxBudget, setMaxBudget] = useState("");

  useEffect(() => {
    store.listListings().then(setListings);
    store.listTeams().then(setAllTeams);
  }, []);

  const myIds = teams.map((t) => t.id);
  const ref = captainTeams[0] ?? teams[0]; // équipe de référence pour les recommandations
  const refLevel = ref?.level ?? profile?.declared_level ?? 3;
  const refCity = (ref?.city ?? profile?.city ?? "").toLowerCase();

  // Recommandation simple : même ville, niveau proche, même format.
  function score(t: Team | undefined, f?: Format) {
    if (!t) return 0;
    let s = 0;
    if (refCity && t.city.toLowerCase() === refCity) s += 2;
    const d = Math.abs(t.level - refLevel);
    s += d === 0 ? 2 : d === 1 ? 1 : 0;
    if (ref && (f ?? t.preferred_format) === ref.preferred_format) s += 1;
    return s;
  }

  const cities = useMemo(
    () => Array.from(new Set((allTeams ?? []).map((t) => t.city))).sort((a, b) => a.localeCompare(b, "fr")),
    [allTeams],
  );

  const filteredListings = useMemo(() => {
    if (!listings) return null;
    const t0 = today();
    const in7 = inDaysISO(7);
    return listings
      .filter((l) => l.match_date >= t0)
      .filter((l) => !city || l.city === city)
      .filter((l) => !format || l.format === format)
      .filter((l) => !nearLevel || Math.abs((l.team?.level ?? 3) - refLevel) <= 1)
      .filter((l) => {
        if (when === "week") return l.match_date <= in7;
        if (when === "weekend") {
          const day = new Date(`${l.match_date}T12:00:00`).getDay();
          return l.match_date <= in7 && (day === 0 || day === 6);
        }
        return true;
      })
      .filter((l) => ground === "all" || (ground === "indoor" ? l.indoor : !l.indoor))
      .filter((l) => !bookedOnly || l.booked)
      .filter((l) => !maxBudget || (l.budget_per_player ?? 0) <= Number(maxBudget))
      .map((l) => ({ l, s: myIds.includes(l.team_id) ? -1 : score(l.team, l.format) }))
      .sort((a, b) => b.s - a.s || a.l.match_date.localeCompare(b.l.match_date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, city, format, nearLevel, when, ground, bookedOnly, maxBudget, refLevel]);

  const filteredTeams = useMemo(() => {
    if (!allTeams) return null;
    return allTeams
      .filter((t) => !myIds.includes(t.id))
      .filter((t) => !city || t.city === city)
      .filter((t) => !format || t.preferred_format === format)
      .filter((t) => !nearLevel || Math.abs(t.level - refLevel) <= 1)
      .map((t) => ({ t, s: score(t) }))
      .sort((a, b) => b.s - a.s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTeams, city, format, nearLevel, refLevel]);

  const activeCount = [city, format, nearLevel, when !== "all", ground !== "all", bookedOnly, maxBudget].filter(Boolean).length;

  return (
    <main className="page">
      <TopBar />
      <h1 className="display" style={{ marginTop: 16 }}>
        Trouve ton <em>adversaire</em>
      </h1>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "listings"} onClick={() => setTab("listings")}>
          Annonces
        </button>
        <button role="tab" aria-selected={tab === "teams"} onClick={() => setTab("teams")}>
          Équipes
        </button>
      </div>

      <div className="filters">
        <button className="chip" aria-pressed={showFilters} onClick={() => setShowFilters((v) => !v)}>
          Filtres{activeCount ? ` · ${activeCount}` : ""}
        </button>
        <button className="chip g" aria-pressed={nearLevel} onClick={() => setNearLevel((v) => !v)}>
          Mon niveau
        </button>
        {FORMATS.map((f) => (
          <button key={f} className="chip" aria-pressed={format === f} onClick={() => setFormat(format === f ? "" : f)}>
            {f}
          </button>
        ))}
      </div>

      {showFilters && (
        <div className="filter-panel">
          <label className="field">
            <span>Ville</span>
            <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">Toute l&apos;Île-de-France</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {tab === "listings" && (
            <>
              <div className="field">
                <span className="label">Quand</span>
                <Chips
                  options={[
                    { value: "all" as When, label: "Toutes dates" },
                    { value: "week" as When, label: "7 prochains jours" },
                    { value: "weekend" as When, label: "Ce week-end" },
                  ]}
                  value={when}
                  onChange={setWhen}
                />
              </div>
              <div className="field">
                <span className="label">Terrain</span>
                <Chips
                  options={[
                    { value: "all" as Ground, label: "Tous" },
                    { value: "outdoor" as Ground, label: "Extérieur" },
                    { value: "indoor" as Ground, label: "Intérieur" },
                  ]}
                  value={ground}
                  onChange={setGround}
                />
              </div>
              <div className="row2">
                <label className="field">
                  <span>Budget max / joueur</span>
                  <select className="select" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)}>
                    <option value="">Peu importe</option>
                    <option value="0">Gratuit</option>
                    <option value="5">5 €</option>
                    <option value="10">10 €</option>
                  </select>
                </label>
                <label className="field" style={{ alignContent: "end" }}>
                  <button type="button" className="chip" aria-pressed={bookedOnly} onClick={() => setBookedOnly((v) => !v)} style={{ minHeight: 52 }}>
                    Terrain réservé
                  </button>
                </label>
              </div>
            </>
          )}
          <p className="mute small" style={{ margin: 0 }}>
            Distance en km : <Soon /> (nécessite la géolocalisation des terrains).
          </p>
          {activeCount > 0 && (
            <button
              className="link-btn"
              style={{ justifySelf: "start" }}
              onClick={() => {
                setCity("");
                setFormat("");
                setNearLevel(false);
                setWhen("all");
                setGround("all");
                setBookedOnly(false);
                setMaxBudget("");
              }}
            >
              Réinitialiser
            </button>
          )}
        </div>
      )}

      {tab === "listings" ? (
        <>
          {captainTeams.length > 0 && (
            <Link href="/match/publier" className="strip" style={{ marginTop: 0, marginBottom: 16 }}>
              <span>Publier ton annonce</span>
              <span className="go">+</span>
            </Link>
          )}
          {filteredListings === null ? (
            <Loading />
          ) : filteredListings.length === 0 ? (
            <div className="empty">Aucune annonce avec ces filtres.</div>
          ) : (
            <div className="list">
              {filteredListings.map(({ l, s }) => (
                <Link key={l.id} href={myIds.includes(l.team_id) ? `/equipe/fiche?id=${l.team_id}` : `/defi/annonce?id=${l.id}`} className="item" style={{ alignItems: "start" }}>
                  <TeamBadge team={l.team} mine={myIds.includes(l.team_id)} />
                  <div>
                    <div className="name">{l.team?.name}</div>
                    <div className="meta">
                      {shortDate(l.match_date, l.match_time)} · {l.format} · {l.city}
                    </div>
                    <div>
                      {s >= 4 && <span className="tag g">Recommandé</span>}
                      {s === -1 && <span className="tag k">Ton annonce</span>}
                      <span className="tag">{levelLabel(l.team?.level ?? 3)}</span>
                      <span className="tag soft">{l.indoor ? "Intérieur" : "Extérieur"}</span>
                      {l.booked && <span className="tag soft">Terrain réservé</span>}
                      {l.budget_per_player ? <span className="tag soft">{l.budget_per_player} €/joueur</span> : null}
                      {l.team?.is_demo && <span className="tag soft">Fictive</span>}
                    </div>
                  </div>
                  <span aria-hidden="true" style={{ paddingTop: 4 }}>→</span>
                </Link>
              ))}
            </div>
          )}
        </>
      ) : filteredTeams === null ? (
        <Loading />
      ) : filteredTeams.length === 0 ? (
        <div className="empty">Aucune équipe avec ces filtres.</div>
      ) : (
        <div className="list">
          {filteredTeams.map(({ t, s }) => (
            <Link key={t.id} href={`/equipe/fiche?id=${t.id}`} className="item" style={{ alignItems: "start" }}>
              <TeamBadge team={t} />
              <div>
                <div className="name">{t.name}</div>
                <div className="meta">
                  {t.city} · {t.preferred_format}
                </div>
                <div>
                  {s >= 4 && <span className="tag g">Recommandé</span>}
                  <span className="tag soft">Réputation : nouvelle</span>
                  {t.is_demo && <span className="tag soft">Fictive</span>}
                </div>
              </div>
              <LevelBar value={t.level} />
            </Link>
          ))}
        </div>
      )}

      <p className="footer-note">
        « Recommandé » : même ville, niveau proche et même format que ton équipe. La réputation des équipes apparaîtra
        après les premiers matchs notés.
      </p>
    </main>
  );
}
