// Bloc « en construction », affiché sur les pages pas encore faites.

export const chantier = (quoi, etape) => `
  <div class="carte chantier">
    <img src="assets/logo.svg" alt="" width="48" height="48">
    <strong>${quoi}</strong>
    <span>En construction · arrive à l'étape ${etape}</span>
  </div>`;
