/* ==========================================================================
   consentement.js — bandeau et panneau « Données et cookies ».
   Le site ne dépose aucun cookie. Par défaut, les préférences (thème, mode clair)
   et la progression ne sont gardées que le temps de l'onglet (sessionStorage).
   Si le visiteur l'accepte, elles sont aussi gardées d'une visite à l'autre
   (localStorage) ; la reprise se fait dans le script en tête de page (haut.php).
   Les textes ne parlent pas des sorts : ils doivent rester secrets.
   Chargé en premier sur toutes les pages : window.Consentement.
   ========================================================================== */
(function () {
  "use strict";

  const CLE = "consentement-stockage";
  const GARDE = ["grimoire", "grimoire-maudit", "theme", "mode", "oeufs"]; // ce qui n'est gardé entre les visites qu'avec l'accord du visiteur

  // Nettoyage : données laissées par une ancienne version du site (succès, mini-jeu)
  ["archive-evan", "danmaku-record"].forEach((cle) => {
    try { localStorage.removeItem(cle); } catch (e) { /* stockage indisponible : rien à nettoyer */ }
  });

  function lire() {
    try { return localStorage.getItem(CLE); } catch (e) { return null; }
  }
  const accepte = () => lire() === "oui";
  const decide = () => lire() === "oui" || lire() === "non";

  /** Copie le grimoire de l'onglet vers la sauvegarde durable (seulement si accepté). */
  function sauvegarder() {
    if (!accepte()) return;
    GARDE.forEach((k) => {
      try {
        const v = sessionStorage.getItem(k);
        if (v) localStorage.setItem(k, v); else localStorage.removeItem(k);
      } catch (e) { /* stockage indisponible */ }
    });
  }
  function effacerDonnees() {
    GARDE.forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* rien */ } });
  }

  function choisir(valeur) {
    try { localStorage.setItem(CLE, valeur); } catch (e) { /* stockage bloqué : le choix vaut pour cette visite */ }
    if (valeur === "oui") sauvegarder(); else effacerDonnees();
    fermerBandeau();
    document.dispatchEvent(new CustomEvent("consentement", { detail: valeur }));
  }
  // la sauvegarde suit le grimoire : en quittant la page ou l'onglet
  window.addEventListener("pagehide", sauvegarder);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sauvegarder(); });

  // ------------------------------------------------------------------ bandeau (première visite)
  let bandeau = null;
  function afficherBandeau() {
    if (bandeau || decide()) return;
    bandeau = document.createElement("section");
    bandeau.className = "consentement-bandeau";
    bandeau.setAttribute("role", "region");
    bandeau.setAttribute("aria-label", "Données et cookies");
    bandeau.innerHTML = `
      <p class="consentement-titre">Données et cookies</p>
      <p>Ce site ne dépose aucun cookie publicitaire et ne mesure pas les visites. Si vous l'acceptez,
      votre navigateur garde vos préférences (thème, mode clair ou sombre) d'une visite à l'autre.
      Rien n'est envoyé à un serveur.</p>
      <div class="consentement-boutons">
        <button type="button" data-choix="oui">Accepter</button>
        <button type="button" data-choix="non">Refuser</button>
        <button type="button" class="consentement-lien" data-choix="details">En savoir plus</button>
      </div>`;
    bandeau.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.choix === "details") ouvrirPanneau();
      else choisir(b.dataset.choix);
    });
    document.body.append(bandeau);
  }
  function fermerBandeau() {
    if (!bandeau) return;
    const b = bandeau;
    bandeau = null;
    b.classList.add("sortie");
    setTimeout(() => b.remove(), 350);
  }

  // ------------------------------------------------------------------ panneau détaillé
  function ouvrirPanneau() {
    if (document.querySelector(".consentement-panneau")) return;
    const etat = lire();
    const fond = document.createElement("div");
    fond.className = "consentement-fond";
    const p = document.createElement("div");
    p.className = "consentement-panneau";
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-modal", "true");
    p.setAttribute("aria-labelledby", "consentement-titre");
    p.innerHTML = `
      <button type="button" class="consentement-fermer" aria-label="Fermer">✕</button>
      <h2 id="consentement-titre">Données et cookies</h2>
      <p class="consentement-etat">Votre choix actuel :
        <strong>${etat === "oui" ? "sauvegarde acceptée" : etat === "non" ? "sauvegarde refusée" : "pas encore choisi"}</strong></p>
      <p>Ce site ne dépose aucun cookie et ne mesure pas les visites.</p>

      <h3>Ce que ce site enregistre dans votre navigateur</h3>
      <table>
        <thead><tr><th>Donnée</th><th>Contenu</th><th>Durée</th><th>Condition</th></tr></thead>
        <tbody>
          <tr><td>Préférences d'affichage</td><td>Thème de couleur, mode clair ou sombre</td><td>Jusqu'à ce que vous l'effaciez</td><td>Si vous acceptez (sinon : fermeture de l'onglet)</td></tr>
          <tr><td>Progression</td><td>Ce que vous avez débloqué en explorant le site</td><td>Jusqu'à ce que vous l'effaciez</td><td>Si vous acceptez (sinon : fermeture de l'onglet)</td></tr>
          <tr><td>Votre choix</td><td>« Accepter » ou « Refuser »</td><td>Jusqu'à ce que vous l'effaciez</td><td>Toujours (pour ne pas vous redemander)</td></tr>
          <tr><td>Réglage des animations</td><td>« complètes » ou « légères »</td><td>Jusqu'à ce que vous l'effaciez</td><td>Seulement si vous changez le réglage en bas de page</td></tr>
          <tr><td>Préférences de navigation</td><td>Polices et effets actifs, transition entre les pages</td><td>Fermeture de l'onglet</td><td>Nécessaire au fonctionnement</td></tr>
        </tbody>
      </table>
      <p>Ces données restent sur votre appareil : elles ne sont ni envoyées, ni partagées.</p>

      <h3>Services externes</h3>
      <ul>
        <li><strong>Google Fonts</strong> : les polices sont chargées depuis les serveurs de Google, qui reçoivent votre adresse IP.</li>
        <li><strong>Formspree</strong> : uniquement si vous envoyez le formulaire de contact (nom, e-mail, message).</li>
        <li><strong>Netlify</strong> : l'hébergeur du site, qui garde des journaux techniques de connexion.</li>
      </ul>

      <div class="consentement-boutons">
        <button type="button" data-choix="oui">Accepter la sauvegarde</button>
        <button type="button" data-choix="non">Refuser et effacer mes données</button>
      </div>`;
    document.body.append(fond, p);
    const fermer = () => { fond.remove(); p.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    fond.addEventListener("click", fermer);
    p.querySelector(".consentement-fermer").addEventListener("click", fermer);
    p.querySelectorAll("[data-choix]").forEach((b) => b.addEventListener("click", () => { choisir(b.dataset.choix); fermer(); }));
    document.addEventListener("keydown", echap);
    p.querySelector(".consentement-fermer").focus({ preventScroll: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    afficherBandeau();
    document.querySelectorAll(".lien-donnees").forEach((b) => b.addEventListener("click", ouvrirPanneau));
  });

  window.Consentement = { accepte, decide, ouvrirPanneau, choisir };
})();
