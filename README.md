# Blox Fruits: First Sea — Fan-Made Web Adventure

A fan-made browser game inspired by **Blox Fruits** (the Roblox game by GamerRobot). It covers **only the First Sea**. It is not a copy of the Roblox game and it is not affiliated with or endorsed by GamerRobot or Roblox Corporation. All art is original and built in code: the world is rendered in 3D with Three.js (WebGL) from blocky, Roblox-style models, and the map and name tags are drawn on a 2D canvas. No assets from the original game are used.

## Play

The game is hosted on Cloudflare Pages: <https://blox-fruits-first-sea.pages.dev>

## What is in the game

- **14 islands** of the First Sea, from Pirate Starter to Fountain City, each with its own 3D theme, decor and dock.
- **28 enemy types** and **13 bosses**, including Gorilla King, The Saw, Saber Expert, Warden, Sky Warlord, Lightning God, Cyborg and Ice Admiral.
- **40 quests** from island quest givers, with XP and Beli rewards.
- **8 fruit powers**: Bomb, Flame, Rubber, Ice, Dark, Light, Magma and Quake. Each has four skills.
- **7 swords** and **4 boats**.
- Stats and levels (max level 700), shops, fruit stock that rotates over time, a world map with fast travel, 3D sailing, loot drops, a boss respawn timer and auto-save in the browser.

## Controls

| Input | Action |
| --- | --- |
| `W A S D` / arrow keys | Move |
| Mouse | Aim |
| Left mouse button (hold) | Basic attack |
| `1` `2` `3` | Combat / Sword / Fruit style |
| `Z` `X` `C` `V` | Fruit and sword skills |
| `E` | Talk, claim quest, open shop, dock |
| `F` | Sail to the marked island / dock |
| `Shift` | Sprint |
| `M` | World map |
| `Q` | Quest log |
| `Tab` | Captain (stats, fruit, gear) |
| `Esc` | Pause / close panel |

Touch devices get an on-screen joystick and action buttons.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3002
npm run build    # production build in dist/
npm run preview  # serve the production build
```

`npm run dev` and `npm run build` first run `scripts/combine.mjs`. It joins the readable part files in `src/parts/` into `src/engine.js`, `src/render.js` and `src/render3d.js`.

## Project layout

```
index.html              Page shell, 3D canvas, overlay canvas and HUD markup
src/main.js             Entry point: fonts, styles, game and UI
src/data.js             Islands, enemies, bosses, quests, fruits, swords, boats
src/parts/engine-*.js   Parts of the engine: loop, combat, AI, quests, shops, sailing, saving
src/parts/render-*.js   Parts of the 2D renderer for floating text, minimap and world map
src/parts/render3d-*.js Parts of the Three.js 3D renderer: ocean, islands, props, characters, effects
src/ui.js               HUD, panels, input, touch controls, toasts
src/panels.js           HTML for NPC, shop, captain, quest, map, pause and victory panels
src/style.css           Base, landing, HUD, touch and responsive styles
src/style-panels.css    Panel and modal styles
src/utils.js            Math helpers, RNG and Web Audio sound effects
scripts/combine.mjs     Joins the engine and renderer parts into single modules
public/favicon.svg      Site icon
```

## Tech

Vite 6, plain ES modules, Three.js (WebGL 3D) with a Canvas 2D text overlay, and DOM UI. Fonts are bundled from `@fontsource` (Lilita One, Nunito). If WebGL is not available, the game falls back to the 2D canvas renderer. There is no backend; progress is saved in `localStorage`.
