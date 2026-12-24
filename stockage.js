// Où sont gardés les joueurs, les pronos et les scores saisis.
// Étape 1 : dans ce navigateur uniquement (localStorage).
// Étape 3 : on remplacera lire() et ecrire() par la base partagée, sans toucher au reste.

window.STOCKAGE = {
  cle: "scapulaire-v1",

  vide() {
    // pronos : { idMatch: { pseudo: [buts Bordeaux, buts adversaire] } }
    return { moi: null, joueurs: [], pronos: {}, scores: {}, cotes: {} };
  },

  lire() {
    try {
      return { ...this.vide(), ...JSON.parse(localStorage.getItem(this.cle) || "{}") };
    } catch {
      return this.vide();
    }
  },

  ecrire(etat) {
    try {
      localStorage.setItem(this.cle, JSON.stringify(etat));
      return true;
    } catch {
      return false;
    }
  }
};
