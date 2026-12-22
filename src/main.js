import '@fontsource/lilita-one/400.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './style.css';
import './style-3d.css';

import { createGame } from './engine.js';
import { initUI } from './ui.js';
import { createRenderer3D } from './render3d.js';

const canvas = document.getElementById('game');
let ui = null;

const game = createGame(canvas, {
  notify: (text, type) => ui?.notify(text, type),
  openNpc: (npc) => ui?.openNpc(npc),
  onVictory: () => ui?.showVictory(),
  isBlocked: () => (ui ? ui.isBlocked() : true),
  onFrame: (dt) => ui?.updateHud(dt),
});

// 3D view (Three.js) on its own canvas below the 2D overlay canvas.
// If WebGL cannot start, the built-in 2D renderer takes over.
let renderer3d = null;
try {
  const glCanvas = document.getElementById('game3d');
  if (glCanvas) renderer3d = createRenderer3D(glCanvas);
} catch (err) {
  console.warn('3D view could not start. Falling back to the 2D view.', err);
}
game.renderer3d = renderer3d;
if (renderer3d) {
  const resize2d = game.resize;
  game.resize = () => {
    resize2d();
    renderer3d.resize(game.view.w, game.view.h, game.view.dpr);
  };
  game.render = () => renderer3d.render(game);
  renderer3d.resize(game.view.w, game.view.h, game.view.dpr);
  window.addEventListener('resize', () => {
    renderer3d.resize(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2));
  });

  // Aiming: the engine turns mouse pixels into ground points with screenToWorld().
  // Give it pixels that land on the same ground point as the 3D ray under the
  // cursor, so facing and skills point where the mouse is in the 3D view.
  const rawMouse = { sx: 0, sy: 0 };
  const aim = (axis) => {
    const hit = renderer3d.screenToWorld(rawMouse.sx, rawMouse.sy);
    const cam = game.camera;
    if (!hit) return axis === 'x' ? rawMouse.sx : rawMouse.sy;
    return axis === 'x'
      ? game.view.w / 2 + (hit.x - cam.x) * cam.zoom
      : game.view.h / 2 + (hit.y - cam.y) * cam.zoom;
  };
  const mouse = { active: false, down: false };
  Object.defineProperties(mouse, {
    sx: { get: () => aim('x'), set: (v) => { rawMouse.sx = v; } },
    sy: { get: () => aim('y'), set: (v) => { rawMouse.sy = v; } },
  });
  game.input.mouse = mouse;
}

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
