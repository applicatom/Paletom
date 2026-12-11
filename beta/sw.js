// Service worker de la nouvelle version.
// Pour l'instant, un seul rôle : toujours vérifier auprès du serveur que les fichiers de l'appli
// sont à jour (sinon le téléphone peut mélanger d'anciens et de nouveaux fichiers pendant 10 minutes).
// Le mode hors connexion viendra à l'étape 7.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }));
});
