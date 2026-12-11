// Feuille qui monte du bas de l'écran (listes de choix).

export function ouvrirFeuille({ titre, contenu, action = 'Fermer', surFermer }) {
  const fond = document.createElement('div');
  fond.className = 'feuille-fond';
  fond.innerHTML = `
    <div class="feuille" role="dialog" aria-modal="true" aria-label="${titre}">
      <span class="feuille-poignee" aria-hidden="true"></span>
      <div class="feuille-entete">
        <h2>${titre}</h2>
        <button type="button" class="lien-discret" data-fermer style="padding:6px 0">${action}</button>
      </div>
      <div class="feuille-corps"></div>
    </div>`;
  const corps = fond.querySelector('.feuille-corps');
  if (typeof contenu === 'string') corps.innerHTML = contenu; else corps.append(contenu);

  const precedent = document.activeElement;
  let fermee = false;
  const fermer = () => {
    if (fermee) return;
    fermee = true;
    fond.classList.remove('ouverte');
    document.removeEventListener('keydown', echap);
    window.removeEventListener('hashchange', fermer);
    setTimeout(() => fond.remove(), 220);
    precedent?.focus?.();
    surFermer?.();
  };
  const echap = e => { if (e.key === 'Escape') fermer(); };

  fond.addEventListener('click', e => { if (e.target === fond) fermer(); });
  fond.querySelector('[data-fermer]').addEventListener('click', fermer);
  document.addEventListener('keydown', echap);
  window.addEventListener('hashchange', fermer); // on change d'écran : la feuille se ferme
  document.body.append(fond);
  requestAnimationFrame(() => {
    fond.classList.add('ouverte');
    fond.querySelector('[data-fermer]').focus({ preventScroll: true });
  });
  return { corps, fermer };
}
