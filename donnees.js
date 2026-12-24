// Matchs, classement et effectif affichés par l'appli.
// Modifiées à la main. Les actus sont à part, dans actus.js (mis à jour tout seul).
//
// Un match : "domicile" vaut true quand Bordeaux reçoit.
// "score" (facultatif) : [buts de Bordeaux, buts de l'adversaire].
// "cotes" (facultatif) : points gagnés si Bordeaux gagne / nul / perd.

window.DONNEES = {
  saison: "2026-2027",
  championnat: "Régional 1 Nouvelle-Aquitaine, poule B",
  ligue: "Virage Sud entre potes",
  cotes: { victoire: 25, nul: 60, defaite: 110 },
  bonusScoreExact: 50,

  classement: {
    source: "FCGB.net",
    date: "2026-12-24",
    equipes: [
      { nom: "SA Mérignac", j: 12, diff: 20, pts: 33 },
      { nom: "Girondins de Bordeaux", j: 9, diff: 20, pts: 25, nous: true },
      { nom: "Saint-Paul Sport", j: 12, diff: 6, pts: 22 },
      { nom: "Croisés de Bayonne", j: 13, diff: -2, pts: 17 },
      { nom: "St-Médard-en-Jalles", j: 11, diff: 0, pts: 16 },
      { nom: "Marmande 47", j: 13, diff: -8, pts: 15 },
      { nom: "Boé Bon-Encontre", j: 11, diff: 1, pts: 14 },
      { nom: "Mazères Uzos Rontignon", j: 10, diff: -1, pts: 14 },
      { nom: "ES Boulazac", j: 12, diff: 0, pts: 13 },
      { nom: "Stade Montois", j: 11, diff: -1, pts: 13 },
      { nom: "Sud Corrèze", j: 9, diff: -5, pts: 10 },
      { nom: "JS Villenave", j: 10, diff: -10, pts: 9 },
      { nom: "US Bouscat", j: 11, diff: -12, pts: 9 },
      { nom: "Aviron Bayonnais 2", j: 12, diff: -8, pts: 7 }
    ]
  },

  matchs: [
    { id: "m-1219", date: "2026-12-19", adversaire: "Croisés de Bayonne", domicile: true, stade: "Stade Chaban-Delmas", score: [3, 0] },
    { id: "m-0109", date: "2027-01-09T18:00:00+01:00", adversaire: "Sud Corrèze", domicile: true, stade: "Stade Atlantique" },
    { id: "m-0116", date: "2027-01-16T18:00:00+01:00", adversaire: "SA Mérignac", domicile: true, stade: "Stade Atlantique", cotes: { victoire: 45, nul: 55, defaite: 75 } },
    { id: "m-0124", date: "2027-01-24T15:00:00+01:00", adversaire: "SA Mérignac", domicile: false, cotes: { victoire: 60, nul: 55, defaite: 60 } },
    { id: "m-0130", date: "2027-01-30T19:00:00+01:00", adversaire: "Stade Montois", domicile: false },
    { id: "m-0206", date: "2027-02-06T19:00:00+01:00", adversaire: "Sud Corrèze", domicile: false },
    { id: "m-0213", date: "2027-02-13T19:00:00+01:00", adversaire: "US Bouscat", domicile: true, stade: "Stade Atlantique" },
    { id: "m-0228", date: "2027-02-28T15:00:00+01:00", adversaire: "Mazères Uzos Rontignon", domicile: false },
    { id: "m-0306", date: "2027-03-06T15:00:00+01:00", adversaire: "Aviron Bayonnais 2", domicile: true },
    { id: "m-0313", date: "2027-03-13T19:00:00+01:00", adversaire: "US Bouscat", domicile: false },
    { id: "m-0320", date: "2027-03-20T18:00:00+01:00", adversaire: "Boé Bon-Encontre", domicile: true, stade: "Stade Atlantique" },
    { id: "m-0403", date: "2027-04-03T19:00:00+02:00", adversaire: "JS Villenave", domicile: true },
    { id: "m-0410", date: "2027-04-10T19:00:00+02:00", adversaire: "ES Boulazac", domicile: false },
    { id: "m-0424", date: "2027-04-24T19:00:00+02:00", adversaire: "Mazères Uzos Rontignon", domicile: true },
    { id: "m-0501", date: "2027-05-01T19:00:00+02:00", adversaire: "Marmande 47", domicile: false },
    { id: "m-0515", date: "2027-05-15T19:00:00+02:00", adversaire: "Saint-Paul Sport", domicile: true },
    { id: "m-0522", date: "2027-05-22T19:00:00+02:00", adversaire: "Croisés de Bayonne", domicile: false },
    { id: "m-0605", date: "2027-06-05T18:00:00+02:00", adversaire: "St-Médard-en-Jalles", domicile: true }
  ],

  effectif: {
    source: "Sofascore",
    date: "2026-12-22",
    entraineur: "Arnaud Cormier",
    postes: [
      { nom: "Gardiens", joueurs: ["Tom Negrel", "Damien Lecroart", "Yanis Ait El Hadj"] },
      { nom: "Défenseurs", joueurs: ["Almamy Touré", "Léo Jousselin", "Nadjib Cissé", "Ruben Droehnlé", "Benoît Trémoulinas", "Namakoro Diallo", "Hugo Capblanne", "Walid Dja Daouadji"] },
      { nom: "Milieux", joueurs: ["Soufiane Bahassa", "Driss Trichard", "Baptiste Isola", "Alexandre Kalyvas", "Ibrahima Ndione", "El Hadji M'Boup", "Amine Mohamed Abderrebi"] },
      { nom: "Attaquants", joueurs: ["Steve Shamal", "Joffrey Bazié", "Baptiste Guillaume", "Ahmadou Souané", "Allan Diragbou"] }
    ]
  }
};
