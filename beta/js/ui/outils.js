// Petits outils d'affichage partagés.

/** Échappe un texte saisi par un joueur avant de l'insérer dans du HTML. */
export const echapper = texte => String(texte ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

let minuteur = null;
/** Affiche un court message en bas de l'écran. */
export function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = message;
  requestAnimationFrame(() => el.classList.add('visible'));
  clearTimeout(minuteur);
  minuteur = setTimeout(() => el.classList.remove('visible'), 2600);
}

/** Désactive un bouton pendant une action et le réactive après. */
export async function pendant(bouton, action) {
  const texte = bouton.innerHTML;
  bouton.disabled = true;
  try {
    return await action();
  } finally {
    bouton.disabled = false;
    bouton.innerHTML = texte;
  }
}

/** Ouvre le partage du téléphone, ou copie le texte si le partage n'existe pas. */
export async function partager({ titre, texte, lien }) {
  if (navigator.share) {
    try { await navigator.share({ title: titre, text: texte, url: lien }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  await navigator.clipboard.writeText(`${texte} ${lien}`);
  toast('Lien copié, tu peux le coller où tu veux');
}
