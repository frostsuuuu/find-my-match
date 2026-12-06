// Petites aides d'affichage (dates en français, etc.)

export function formatDate(date: string, time?: string) {
  const d = new Date(`${date}T${(time ?? "12:00").slice(0, 5)}:00`);
  const day = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const cap = day.charAt(0).toUpperCase() + day.slice(1);
  return time ? `${cap}, ${time.slice(0, 5).replace(":", "h")}` : cap;
}

export function shortDate(date: string, time?: string) {
  const d = new Date(`${date}T12:00:00`);
  const s = d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  return time ? `${s} · ${time.slice(0, 5).replace(":", "h")}` : s;
}

export function formatLabel(f: string) {
  return f.replace("v", " contre ");
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function mapsLink(venue: string, city: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue} ${city}`)}`;
}

export function inDaysISO(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// Vrai si la date ISO date de moins de `ms` millisecondes
export function isRecent(iso: string, ms: number) {
  return new Date().getTime() - new Date(iso).getTime() < ms;
}
