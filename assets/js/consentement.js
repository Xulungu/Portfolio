/* ==========================================================================
   consentement.js — panneau d'information « Données et cookies ».
   Le site ne dépose aucun cookie et n'enregistre rien de facultatif :
   seulement le réglage des animations (si le visiteur le change) et des
   préférences de session. Pas besoin de bandeau de consentement :
   un lien dans le pied de page ouvre ce panneau d'information.
   ========================================================================== */
(function () {
  "use strict";

  // Nettoyage : données laissées par une ancienne version du site (succès, mini-jeu, consentement)
  ["archive-evan", "danmaku-record", "consentement-stockage"].forEach((cle) => {
    try { localStorage.removeItem(cle); } catch (e) { /* stockage indisponible : rien à nettoyer */ }
  });

  function ouvrirPanneau() {
    if (document.querySelector(".consentement-panneau")) return;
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
      <p>Ce site ne dépose aucun cookie et ne mesure pas les visites.</p>

      <h3>Ce que ce site enregistre dans votre navigateur</h3>
      <table>
        <thead><tr><th>Donnée</th><th>Contenu</th><th>Durée</th><th>Condition</th></tr></thead>
        <tbody>
          <tr><td>Réglage des animations</td><td>« complètes » ou « légères »</td><td>Jusqu'à ce que vous l'effaciez</td><td>Seulement si vous changez le réglage en bas de page</td></tr>
          <tr><td>Préférences de navigation</td><td>Thème de couleur, transition entre les pages, sorts découverts et état du grimoire</td><td>Fermeture de l'onglet</td><td>Nécessaire au fonctionnement</td></tr>
        </tbody>
      </table>
      <p>Ces données restent sur votre appareil : elles ne sont ni envoyées, ni partagées.</p>

      <h3>Services externes</h3>
      <ul>
        <li><strong>Google Fonts</strong> : les polices sont chargées depuis les serveurs de Google, qui reçoivent votre adresse IP.</li>
        <li><strong>Formspree</strong> : uniquement si vous envoyez le formulaire de contact (nom, e-mail, message).</li>
        <li><strong>Netlify</strong> : l'hébergeur du site, qui garde des journaux techniques de connexion.</li>
      </ul>`;
    document.body.append(fond, p);
    const fermer = () => { fond.remove(); p.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    fond.addEventListener("click", fermer);
    p.querySelector(".consentement-fermer").addEventListener("click", fermer);
    document.addEventListener("keydown", echap);
    p.querySelector(".consentement-fermer").focus({ preventScroll: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lien-donnees").forEach((b) => b.addEventListener("click", ouvrirPanneau));
  });

  window.Consentement = { ouvrirPanneau };
})();
