// Thème clair / sombre / automatique (suit le réglage du téléphone).

const CLE = 'paletom2_theme';
const sombreSysteme = matchMedia('(prefers-color-scheme: dark)');

export function choixTheme() {
  return localStorage.getItem(CLE) || 'auto';
}

export function appliquerTheme() {
  const choix = choixTheme();
  const sombre = choix === 'sombre' || (choix === 'auto' && sombreSysteme.matches);
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair';
  const fond = getComputedStyle(document.documentElement).getPropertyValue('--bg-plain').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fond);
}

export function changerTheme(choix) {
  localStorage.setItem(CLE, choix);
  appliquerTheme();
}

sombreSysteme.addEventListener('change', () => {
  if (choixTheme() === 'auto') appliquerTheme();
});
