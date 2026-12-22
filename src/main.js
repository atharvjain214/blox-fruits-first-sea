import '@fontsource/lilita-one/400.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './style.css';

import { createGame } from './engine.js';
import { initUI } from './ui.js';

const canvas = document.getElementById('game');
let ui = null;

const game = createGame(canvas, {
  notify: (text, type) => ui?.notify(text, type),
  openNpc: (npc) => ui?.openNpc(npc),
  onVictory: () => ui?.showVictory(),
  isBlocked: () => (ui ? ui.isBlocked() : true),
  onFrame: (dt) => ui?.updateHud(dt),
});

ui = initUI(game);
game.ui = ui;
game.start();

// Keep progress safe when the tab closes or the phone switches apps.
window.addEventListener('pagehide', () => game.save());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state) {
    game.save();
    if (!ui.modal && !ui.createVisible) {
      ui.openModal('pause');
    }
  }
});

// Small debug handle for automated smoke tests.
window.__game = game;
window.__ui = ui;
