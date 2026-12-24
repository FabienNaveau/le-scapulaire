{
const D = window.DONNEES;
const ACTUS = window.ACTUS;
const S = window.STOCKAGE;
const vue = document.getElementById("vue");
let etat = S.lire();

// Ce qui est affiché en ce moment (non sauvegardé)
const ecran = { match: null, brouillon: {}, filtre: "Tout", reglage: null, effacer: false, message: "" };

/* ---------- Outils ---------- */

// Tout texte venant des données ou d'un joueur passe par ici avant d'être affiché.
const e = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lienSur = (u) => (/^https:\/\//.test(u) ? u : "#actus");
const signe = (n) => (n > 0 ? "+" + n : n < 0 ? "−" + -n : "0");
const s = (n) => (n > 1 ? "s" : "");

const paris = (d, o) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...o }).format(d);
const instant = (m) => new Date(m.date.length === 10 ? m.date + "T12:00:00Z" : m.date);
const jourCourt = (m) => paris(instant(m), { day: "numeric", month: "short" });
const jourLong = (m) => paris(instant(m), { weekday: "long", day: "numeric", month: "long" });
const dateSimple = (d) => paris(new Date(d + "T12:00:00Z"), { day: "numeric", month: "long", year: "numeric" });
function heure(m) {
  const [h, mn] = paris(instant(m), { hour: "2-digit", minute: "2-digit" }).split(":");
  return Number(h) + " h" + (mn === "00" ? "" : " " + mn);
}
function joursAvant(m) {
  const jour = (d) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(d));
  return Math.round((jour(instant(m)) - jour(new Date())) / 86400000);
}
const affiche = (m) => (m.domicile ? ["Bordeaux", m.adversaire] : [m.adversaire, "Bordeaux"]);
const scoreTexte = (m, sc) => (m.domicile ? sc[0] + "-" + sc[1] : sc[1] + "-" + sc[0]);

/* ---------- Règles du jeu ---------- */

// Un score saisi dans les réglages passe avant celui des données.
const score = (m) => etat.scores[m.id] || m.score || null;
const cotes = (m) => etat.cotes[m.id] || m.cotes || D.cotes;
const ferme = (m) => Boolean(score(m)) || instant(m) <= new Date();
const issue = ([nous, eux]) => (nous > eux ? "victoire" : nous < eux ? "defaite" : "nul");

function points(m, prono) {
  const sc = score(m);
  if (!sc || !prono || issue(sc) !== issue(prono)) return 0;
  const exact = sc[0] === prono[0] && sc[1] === prono[1];
  return cotes(m)[issue(sc)] + (exact ? D.bonusScoreExact : 0);
}

const prono = (m, joueur) => {
  const p = etat.pronos[m.id] || {};
  return Object.hasOwn(p, joueur) ? p[joueur] : undefined;
};

function classementLigue() {
  return etat.joueurs
    .map((nom) => ({ nom, pts: D.matchs.reduce((t, m) => t + points(m, prono(m, nom)), 0) }))
    .sort((a, b) => b.pts - a.pts || a.nom.localeCompare(b.nom, "fr"))
    .map((x, i, liste) => ({ ...x, rang: liste.findIndex((y) => y.pts === x.pts) + 1 }));
}

const matchs = [...D.matchs].sort((a, b) => instant(a) - instant(b));
const prochain = () => matchs.find((m) => !score(m) && instant(m) > Date.now() - 3 * 3600000);

/* ---------- Pages ---------- */

function pageAccueil() {
  const m = prochain();
  const eq = D.classement.equipes;
  const r = eq.findIndex((x) => x.nous);
  const nous = eq[r];
  const ref = r === 0 ? eq[1] : eq[0];
  const ecart = Math.abs(ref.pts - nous.pts);
  const enMoins = ref.j - nous.j;
  const detail = (r === 0 ? `${ecart} point${s(ecart)} d'avance sur ` : `À ${ecart} point${s(ecart)} de `) + ref.nom
    + (enMoins > 0 ? `, avec ${enMoins} match${s(enMoins)} en moins` : "");
  const dernier = matchs.filter(score).pop();
  let haut = `<div class="rebours">Saison ${e(D.saison)}<strong>Fini</strong></div><h1>Rendez-vous la saison prochaine</h1>`;
  if (m) {
    const j = joursAvant(m);
    const [a, b] = affiche(m);
    const fait = etat.moi && prono(m, etat.moi);
    haut = `<div class="rebours">${ferme(m) ? "En ce moment" : "Prochain match"}<strong>${ferme(m) ? "Live" : j === 0 ? "Jour J" : "J-" + j}</strong></div>
      <h1>${e(a)} – ${e(b)}</h1>
      <p>${e(jourLong(m))}, ${heure(m)}${m.stade ? ", " + e(m.stade) : ""}</p>
      <a class="bouton clair large" href="#pronos" data-faire="allerProno" data-id="${e(m.id)}">${ferme(m) ? "Voir les pronos" : fait ? "Mon prono : " + scoreTexte(m, fait) : "Faire mon prono"}</a>`;
  }
  return `<section class="affiche">
    <svg viewBox="0 0 390 292" preserveAspectRatio="none" aria-hidden="true"><path fill="#001B4D" d="M0 0h390v70L195 240 0 70z"/><path fill="#fff" d="M0 70 195 224 390 70v58L195 282 0 128z"/></svg>
    <div class="zone">
      <div class="ligne"><span class="nom">Le Scapulaire</span>
      <a class="bouton profil" href="#reglages" aria-label="Joueurs et réglages">${etat.moi ? e([...etat.moi].slice(0, 2).join("").toUpperCase()) : "?"}</a></div>
      ${haut}
    </div></section>
  <a class="rang" href="#classement"><div class="zone"><b>${r + 1}${r === 0 ? "er" : "e"}</b><span><strong>${nous.pts} points en ${nous.j} matchs</strong>${e(detail)}</span></div></a>
  <section class="zone bloc">
    ${dernier ? `<h2>Dernier résultat</h2>${ligneMatch(dernier)}<br>` : ""}
    <div class="ligne"><h2>À la une</h2><a href="#actus">Toutes les actus</a></div>
    ${ACTUS.slice(0, 3).map(article).join("")}
  </section>`;
}

function enteteSaison(actif) {
  const o = [["classement", "Classement"], ["calendrier", "Calendrier"], ["effectif", "Effectif"]];
  return `<header class="bandeau"><div class="zone"><h1>Saison ${e(D.saison)}</h1><p>${e(D.championnat)}</p>
    <div class="onglets">${o.map(([h, t]) => `<a class="bouton" href="#${h}"${h === actif ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</div></div></header>`;
}

function pageClassement() {
  return enteteSaison("classement") + `<section class="zone bloc"><table>
    <thead><tr><th scope="col">#</th><th scope="col">Équipe</th><th scope="col">J</th><th scope="col">Diff</th><th scope="col">Pts</th></tr></thead>
    <tbody>${D.classement.equipes.map((q, i) => `<tr${q.nous ? ' class="nous"' : ""}><td>${i + 1}</td><th scope="row" style="text-align:left">${e(q.nom)}</th><td>${e(q.j)}</td><td>${signe(q.diff)}</td><td>${e(q.pts)}</td></tr>`).join("")}</tbody>
    </table><p class="petit" style="margin-top:12px">Source : ${e(D.classement.source)}, ${dateSimple(D.classement.date)}</p></section>`;
}

function ligneMatch(m) {
  const sc = score(m);
  const lieu = (m.domicile ? "Domicile" : "Extérieur") + (m.stade ? ", " + m.stade : "");
  return `<div class="match"><span class="date">${e(jourCourt(m))}</span><span class="qui"><strong>${e(m.adversaire)}</strong><span class="petit">${e(lieu)}</span></span>
    <span class="fin${sc ? " score" : ""}">${sc ? scoreTexte(m, sc) : heure(m)}</span></div>`;
}

function pageCalendrier() {
  const joues = matchs.filter(score).reverse();
  return enteteSaison("calendrier") + `<section class="zone bloc"><h2>À venir</h2>${matchs.filter((m) => !score(m)).map(ligneMatch).join("")}
    ${joues.length ? `<br><h2>Résultats</h2>${joues.map(ligneMatch).join("")}` : ""}
    <p class="petit" style="margin-top:12px">Les dates lointaines peuvent encore bouger.</p></section>`;
}

function pageEffectif() {
  const f = D.effectif;
  return enteteSaison("effectif") + `<section class="zone bloc">${f.postes.map((p) => `<h2>${e(p.nom)}</h2><div class="joueurs">${p.joueurs.map((n) => `<span>${e(n)}</span>`).join("")}</div>`).join("")}
    <div class="ligne info"><span>Entraîneur</span><strong>${e(f.entraineur)}</strong></div>
    <p class="petit" style="margin-top:12px">Source : ${e(f.source)}, ${dateSimple(f.date)}</p></section>`;
}

function formJoueur(texte) {
  return `<form class="ajout" data-form="joueur"><input id="pseudo" maxlength="20" autocomplete="off" aria-label="Pseudo" placeholder="Pseudo" required><button id="ajouter">${texte}</button></form>`;
}

function pagePronos() {
  const liste = matchs.filter((m) => m.date.length > 10);
  const m = liste.find((x) => x.id === ecran.match) || prochain() || liste[liste.length - 1];
  ecran.match = m.id;
  const i = liste.indexOf(m);
  const sc = score(m);
  const clos = ferme(m);
  const garde = etat.moi && prono(m, etat.moi);
  const p = clos ? garde : ecran.brouillon[m.id] || garde || [1, 0];
  const c = cotes(m);
  const tete = `<h1>${clos ? "Pronos du match" : "Mon prono"}</h1>
    <div class="choix"><button id="avant" data-faire="match" data-pas="-1" aria-label="Match précédent"${i === 0 ? " disabled" : ""}>‹</button>
    <p>${e(jourLong(m))}, ${heure(m)}</p>
    <button id="apres" data-faire="match" data-pas="1" aria-label="Match suivant"${i === liste.length - 1 ? " disabled" : ""}>›</button></div>`;

  const camp = (nous) => {
    const k = nous ? 0 : 1;
    const nom = nous ? "Bordeaux" : m.adversaire;
    const boutons = clos || !etat.moi ? "" : `<div><button class="clair" id="moins${k}" data-faire="but" data-camp="${k}" data-pas="-1" aria-label="Un but de moins pour ${e(nom)}">−</button><button id="plus${k}" data-faire="but" data-camp="${k}" data-pas="1" aria-label="Un but de plus pour ${e(nom)}">+</button></div>`;
    const buts = clos ? (sc ? sc[k] : "?") : etat.moi ? p[k] : "?";
    return `<div class="camp${nous ? " nous" : ""}">${e(nom)}<span class="buts">${buts}</span>${boutons}</div>`;
  };
  const duel = `<div class="duel">${m.domicile ? camp(true) + camp(false) : camp(false) + camp(true)}</div>`;

  let bas;
  if (clos) {
    bas = `<div class="ligne"><p>${garde ? "Ton prono : " + scoreTexte(m, garde) : "Tu n'avais pas pronostiqué ce match."}${sc ? "" : "<br>En attente du score final."}</p>${sc && garde ? `<div class="mise" style="margin:0"><b>${points(m, garde)} pts</b></div>` : ""}</div>`;
  } else if (!etat.moi) {
    bas = `<p>Choisis un pseudo pour commencer à pronostiquer.</p>${formJoueur("Jouer")}`;
  } else {
    const choix = issue(p);
    const texte = { victoire: "Victoire de Bordeaux", nul: "Match nul", defaite: "Victoire de " + m.adversaire }[choix];
    const pareil = garde && garde[0] === p[0] && garde[1] === p[1];
    bas = `<div class="ligne mise"><div><strong>${e(texte)}</strong><p>+${D.bonusScoreExact} points si le score est exact</p></div><b>${c[choix]} pts</b></div>
      <button class="clair large" id="valider" data-faire="valider"${pareil ? " disabled" : ""}>${pareil ? "Prono enregistré" : garde ? "Modifier mon prono" : "Valider mon prono"}</button>
      <p style="margin-top:8px;font-size:14px">Modifiable jusqu'au coup d'envoi.</p>`;
  }

  const lignes = classementLigue();
  const autres = clos
    ? etat.joueurs.map((n) => ({ n, p: prono(m, n) })).sort((a, b) => points(m, b.p) - points(m, a.p))
    : [];
  return `<header class="bandeau"><div class="zone">${tete}${duel}${bas}</div></header>
    <section class="zone bloc">
    ${clos && autres.length ? `<h2>Qui avait mis quoi</h2><ul class="ligue">${autres.map(({ n, p }) => `<li${n === etat.moi ? ' class="moi"' : ""}><span></span><span>${e(n)}</span><span>${p ? scoreTexte(m, p) + (sc ? " · " + points(m, p) + " pts" : "") : "Pas de prono"}</span></li>`).join("")}</ul><br>` : ""}
    <div class="ligne"><h2>${e(D.ligue)}</h2><a class="bouton clair" href="#reglages">Joueurs</a></div>
    ${lignes.length ? `<ul class="ligue">${lignes.map((x) => `<li${x.nom === etat.moi ? ' class="moi"' : ""}><span>${x.rang}</span><span>${e(x.nom)}</span><span>${x.pts} pts</span></li>`).join("")}</ul>` : `<p class="petit" style="margin-top:8px">Personne dans la ligue pour l'instant.</p>`}
    ${clos ? "" : `<p class="petit" style="margin-top:10px">Les pronos des autres s'affichent au coup d'envoi.</p>`}
    <p class="petit" style="margin-top:4px">Points sans valeur, pas d'argent en jeu.</p></section>`;
}

function article(a) {
  return `<a class="article" href="${e(lienSur(a.lien))}" target="_blank" rel="noopener"><strong>${e(a.titre)}</strong><span class="petit">${e(a.source)}, ${e(a.quand || paris(new Date(a.date + "T12:00:00Z"), { day: "numeric", month: "long" }))}</span></a>`;
}

function pageActus() {
  const themes = ["Tout", ...new Set(ACTUS.map((a) => a.theme))];
  return `<header class="bandeau"><div class="zone"><h1>Actus</h1><p>Chaque titre ouvre l'article sur le site du média.</p></div></header>
    <section class="zone bloc"><div class="filtres" role="group" aria-label="Filtrer">${themes.map((t, i) => `<button id="f${i}" data-faire="filtre" data-theme="${e(t)}" aria-pressed="${t === ecran.filtre}"${t === ecran.filtre ? "" : ' class="clair"'}>${e(t)}</button>`).join("")}</div>
    ${ACTUS.filter((a) => ecran.filtre === "Tout" || a.theme === ecran.filtre).map(article).join("")}</section>`;
}

function pageReglages() {
  const m = matchs.find((x) => x.id === ecran.reglage) || prochain() || matchs[matchs.length - 1];
  ecran.reglage = m.id;
  const sc = score(m) || ["", ""];
  const c = cotes(m);
  const champ = (id, t, v) => `<label>${e(t)}<input id="${id}" type="number" inputmode="numeric" min="0" max="999" value="${v}"></label>`;
  return `<header class="bandeau"><div class="zone"><h1>Joueurs et réglages</h1><p>Version d'essai : tout reste sur cet appareil.</p></div></header>
    <section class="zone bloc"><h2>Joueurs</h2>
      <p class="petit">Touche un pseudo pour jouer à sa place et tester la ligue à plusieurs.</p>
      <ul class="ligue">${etat.joueurs.map((n, i) => `<li${n === etat.moi ? ' class="moi"' : ""}><span></span><span>${e(n)}</span><span>${n === etat.moi ? "C'est toi" : `<button class="clair" id="j${i}" data-faire="incarner" data-nom="${e(n)}">Jouer</button>`} <button class="clair" id="r${i}" data-faire="retirer" data-nom="${e(n)}" aria-label="Retirer ${e(n)}">×</button></span></li>`).join("")}</ul>
      ${formJoueur("Ajouter")}</section>
    <section class="zone bloc"><h2>Score et points d'un match</h2>
      <label style="margin-top:10px">Match<select id="choixMatch">${matchs.map((x) => `<option value="${e(x.id)}"${x === m ? " selected" : ""}>${e(jourCourt(x))}, ${e(affiche(x).join(" – "))}</option>`).join("")}</select></label>
      <form data-form="score"><div class="grille">${champ("s0", "Bordeaux", sc[0])}${champ("s1", m.adversaire, sc[1])}</div>
      <p class="petit">Laisse le score vide tant que le match n'est pas joué.</p>
      <div class="grille">${champ("cv", "Victoire", c.victoire)}${champ("cn", "Nul", c.nul)}${champ("cd", "Défaite", c.defaite)}</div>
      <button class="large" id="enregistrer">Enregistrer</button></form>
      <p class="petit" role="status" style="margin-top:8px">${e(ecran.message)}</p></section>
    <section class="zone bloc"><h2>Repartir de zéro</h2><p class="petit" style="margin-bottom:10px">Efface les joueurs, les pronos et les scores saisis ici.</p>
      <button class="clair large" id="effacer" data-faire="effacer">${ecran.effacer ? "Toucher encore pour tout effacer" : "Tout effacer"}</button></section>`;
}

/* ---------- Navigation et affichage ---------- */

const pages = {
  accueil: [pageAccueil, "accueil"], classement: [pageClassement, "saison"], calendrier: [pageCalendrier, "saison"],
  effectif: [pageEffectif, "saison"], pronos: [pagePronos, "pronos"], actus: [pageActus, "actus"], reglages: [pageReglages, ""]
};

function dessiner() {
  const actif = document.activeElement && document.activeElement.id;
  const [page, menu] = pages[location.hash.slice(1)] || pages.accueil;
  vue.innerHTML = page();
  document.querySelectorAll("#menu a").forEach((a) => {
    if (a.dataset.menu === menu) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (actif && document.getElementById(actif)) document.getElementById(actif).focus({ preventScroll: true });
}

function sauver() {
  if (!S.ecrire(etat)) ecran.message = "Ce navigateur bloque l'enregistrement : tes pronos seront perdus à la fermeture.";
}

const matchCourant = () => matchs.find((m) => m.id === ecran.match);

const actions = {
  allerProno: (d) => { ecran.match = d.id; },
  match: (d) => {
    const liste = matchs.filter((m) => m.date.length > 10);
    const suivant = liste[liste.indexOf(matchCourant()) + Number(d.pas)];
    if (suivant) ecran.match = suivant.id;
  },
  but: (d) => {
    const m = matchCourant();
    if (ferme(m)) return;
    const p = [...(ecran.brouillon[m.id] || prono(m, etat.moi) || [1, 0])];
    p[d.camp] = Math.min(15, Math.max(0, p[d.camp] + Number(d.pas)));
    ecran.brouillon[m.id] = p;
  },
  valider: () => {
    const m = matchCourant();
    if (ferme(m) || !etat.moi) return;
    etat.pronos[m.id] = { ...etat.pronos[m.id], [etat.moi]: ecran.brouillon[m.id] || prono(m, etat.moi) || [1, 0] };
    delete ecran.brouillon[m.id];
    sauver();
  },
  filtre: (d) => { ecran.filtre = d.theme; },
  incarner: (d) => { etat.moi = d.nom; ecran.brouillon = {}; sauver(); },
  retirer: (d) => {
    etat.joueurs = etat.joueurs.filter((n) => n !== d.nom);
    Object.values(etat.pronos).forEach((p) => delete p[d.nom]);
    if (etat.moi === d.nom) etat.moi = etat.joueurs[0] || null;
    ecran.brouillon = {};
    sauver();
  },
  effacer: () => {
    if (!ecran.effacer) { ecran.effacer = true; return; }
    etat = S.vide();
    ecran.effacer = false; ecran.brouillon = {}; ecran.message = "";
    sauver();
  }
};

document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-faire]");
  if (!b) return;
  if (b.dataset.faire !== "effacer") ecran.effacer = false;
  actions[b.dataset.faire](b.dataset);
  if (b.tagName !== "A") dessiner();
});

document.addEventListener("change", (ev) => {
  if (ev.target.id === "choixMatch") { ecran.reglage = ev.target.value; ecran.message = ""; dessiner(); }
});

document.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const val = (id) => document.getElementById(id).value.trim();
  if (ev.target.dataset.form === "joueur") {
    const nom = val("pseudo");
    if (!nom || nom === "__proto__") return;
    const deja = etat.joueurs.find((n) => n.toLowerCase() === nom.toLowerCase());
    if (!deja) etat.joueurs.push(nom);
    if (!etat.moi) etat.moi = deja || nom;
  } else {
    const a = val("s0"), b = val("s1");
    if ((a === "") !== (b === "")) { ecran.message = "Il manque un des deux scores."; dessiner(); return; }
    if (a === "") delete etat.scores[ecran.reglage];
    else etat.scores[ecran.reglage] = [Number(a), Number(b)];
    etat.cotes[ecran.reglage] = { victoire: Number(val("cv")), nul: Number(val("cn")), defaite: Number(val("cd")) };
    ecran.message = "Enregistré, le classement de la ligue est à jour.";
  }
  sauver();
  dessiner();
});

window.addEventListener("hashchange", () => { ecran.message = ""; ecran.effacer = false; dessiner(); scrollTo(0, 0); });
dessiner();

// Le compte à rebours et le blocage des pronos suivent l'heure, sauf pendant une saisie.
setInterval(() => { if (!/INPUT|SELECT/.test(document.activeElement.tagName) && location.hash !== "#reglages") dessiner(); }, 30000);
}
