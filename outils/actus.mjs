// Lit les flux RSS et met à jour actus.js. Lancé par GitHub plusieurs fois par jour.
// On ne garde que le titre, la date et le lien : l'article se lit chez le média.
import { readFileSync, writeFileSync } from "node:fs";

const FLUX = [
  { source: "Girondins4Ever", url: "https://girondins4ever.com/feed" },
  { source: "Girondins4Ever", url: "https://girondins4ever.com/breves/feed" }
];
const FICHIER = new URL("../actus.js", import.meta.url);
const MAXIMUM = 30;
const AGE_MAXI = 30; // jours : au-delà, un article de flux est ignoré

const ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", eacute: "é", egrave: "è", ecirc: "ê", agrave: "à", ccedil: "ç", rsquo: "’", laquo: "«", raquo: "»", hellip: "…" };
const caractere = (n) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "");
const texte = (t) => t
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/<[^>]+>/g, "")
  .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (tout, c) =>
    c[0] !== "#" ? ENTITES[c.toLowerCase()] ?? tout
      : caractere(/^#x/i.test(c) ? parseInt(c.slice(2), 16) : Number(c.slice(1))))
  .replace(/\s+/g, " ").trim();
const balise = (bloc, nom) => texte(bloc.match(new RegExp(`<${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</${nom}>`, "i"))?.[1] ?? "");

function theme(titre) {
  if (/f[ée]minin|girondines|bordelaises|D3F/i.test(titre)) return "Féminines";
  if (/\bU1\d|\bU2\d|jeunes|r[ée]serve|formation/i.test(titre)) return "Jeunes";
  if (/Park Bench|propri[ée]taire|rachat|pr[ée]sident|DNCG|budget|billet|supporter|Ultramarines|tribunal/i.test(titre)) return "Club";
  return "Équipe";
}

export function lireFlux(xml, source) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].flatMap(([bloc]) => {
    const titre = balise(bloc, "title");
    const lien = balise(bloc, "link").replace(/^http:/, "https:");
    const date = new Date(balise(bloc, "pubDate"));
    if (!titre || !lien.startsWith("https://") || isNaN(date)) return [];
    return [{ date: date.toISOString().slice(0, 10), titre, theme: theme(titre), source, lien }];
  });
}

export function fusionner(anciennes, nouvelles) {
  const parLien = new Map([...anciennes, ...nouvelles].map((a) => [a.lien, a]));
  return [...parLien.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAXIMUM);
}

async function lancer() {
  const avant = readFileSync(FICHIER, "utf8");
  const debut = avant.indexOf("window.ACTUS = ") + 15;
  const anciennes = JSON.parse(avant.slice(debut, avant.lastIndexOf(";")));
  const nouvelles = [];
  let reussis = 0;
  for (const { source, url } of FLUX) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "LeScapulaire (appli de supporters)" }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error("réponse " + r.status);
      const lues = lireFlux(await r.text(), source);
      if (!lues.length) throw new Error("aucun article lisible");
      console.log(`${url} : ${lues.length} articles, le plus récent du ${lues.map((a) => a.date).sort().pop()}`);
      const limite = new Date(Date.now() - AGE_MAXI * 86400000).toISOString().slice(0, 10);
      const recentes = lues.filter((a) => a.date >= limite);
      if (!recentes.length) throw new Error("flux à l'arrêt, rien depuis " + AGE_MAXI + " jours");
      nouvelles.push(...recentes);
      reussis++;
    } catch (err) {
      console.log(`::warning::${url} : ${err.message}`);
    }
  }
  // Rien n'a répondu : on garde les dernières actus connues, l'appli continue de marcher.
  if (!reussis) return;
  writeFileSync(FICHIER, avant.slice(0, debut) + JSON.stringify(fusionner(anciennes, nouvelles), null, 2) + ";\n");
}

if (process.argv[1] && import.meta.url.endsWith("/" + process.argv[1].split(/[\\/]/).pop())) await lancer();
