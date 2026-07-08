# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Neon Siege** — a top-down 2D retro shooter (WASD movement, mouse-aim shooting, a jump mechanic for hopping over crates/gaps, waves of enemies attacking from multiple angles, level progression). Plain HTML/CSS/JS with the Canvas 2D API, zero dependencies, zero build step.

The repo also contains an unrelated pre-existing Tic-Tac-Toe demo in `tic-tac-toe/index.html` (single-file, DOM-based) — leave it alone unless asked about it specifically.

## Running the game

Open `index.html` directly in a browser (double-click, or drag into a browser window). No install, no server, no build required.

Because of this, all `<script>` tags in `index.html` are **classic scripts, not `type="module"`** — ES module imports are blocked by CORS when loaded over `file://` in Chrome/Firefox, whereas classic scripts are not. If you add a new JS file, add a `<script src="js/...">` tag for it in `index.html` in the correct dependency order (see below) rather than using `import`/`export`.

If a static server is ever needed (e.g. for testing), `python -m http.server` from the repo root works — there's no `package.json`/npm involved.

There are no tests, linter, or build tooling in this repo. Verify changes by opening `index.html` in a browser and playing.

## Git workflow

This project is tracked in git and pushed to GitHub (`https://github.com/Dansking54/neon-siege`) so work is never lost and changes can be reverted. After completing a meaningful chunk of work (a feature, a fix, a milestone), commit and push:

```
git add <files>
git commit -m "<clear, specific message>"
git push
```

- Commit regularly rather than batching up many unrelated changes into one commit — each commit should describe one coherent change.
- Write clear commit messages that explain *why*/*what changed* (e.g. "Add shotgun pickup and weapon-switch on overlap", not "update files" or "wip").
- Push after committing so `origin/master` stays current — don't leave work sitting only in local commits.
- If `git push` hangs, it's likely Git Credential Manager waiting on an interactive prompt; run `gh auth setup-git` (once) to make git use the already-authenticated `gh` CLI token instead.

## Architecture

All game logic lives in `js/`, loaded as classic scripts in this dependency order (matches the `<script>` order in `index.html` — respect it when adding new files):

```
render.js     PALETTE color constants, low-level draw helpers (drawRect/drawCircle/drawTriangle), ScreenFx (screen shake + hit particles)
collision.js  Pure collision helpers: circle-vs-rect, circle-vs-circle, jump-aware obstacle resolution, world-bounds clamping
input.js      InputManager: keyboard (via e.code) + mouse state, edge-triggered wasPressed()/mouseWasPressed(), getAimAngle()
weapons.js    WEAPONS data table (pistol/shotgun/enemyBlaster) + fireWeapon() helper shared by player and enemies
bullet.js     Bullet entity (dumb: moves, expires — collision handled centrally in game.js)
player.js     Player entity: movement, aim, shooting, jump mechanic, health/invuln
enemy.js      Enemy entity + ENEMY_TYPES ('rusher' seek+melee, 'shooter' hold-range+ranged) — no pathfinding, direct-vector AI
levels.js     LEVELS data: obstacles, perimeter spawn points, waves per level; OBSTACLE_RULES maps obstacle type -> jump-blocking behavior
ui.js         HUD + menu/levelComplete/gameOver/win overlay screens; localStorage high-score read/write
game.js       Game class: state machine + game loop + entity ownership + collision orchestration + wave/level sequencing
main.js       Bootstraps canvas + Game instance on window load
```

Entities (`Player`, `Enemy`, `Bullet`) are plain classes with `update(dt, game)` / `draw(ctx)` — no ECS framework. Dead entities are removed via `array.filter(e => !e.dead)` once per frame in `game.js`, not spliced mid-loop.

### Game loop / state machine

`Game` (`js/game.js`) runs a single `requestAnimationFrame` loop (`loop()` computes a clamped `dt`, then calls `update(dt)` then `render()`). Behavior branches on `game.state`: `'menu' | 'playing' | 'levelComplete' | 'gameOver' | 'win'`. Menu/overlay states use `input.mouseWasPressed()` / `wasPressed('Enter')` (edge-triggered) to advance — **not** `input.mouse.down`, since that's held-down state and would cause an overlay to be skipped instantly if the player was still holding the fire button.

### Jump mechanic (the "parkour" feel)

Space triggers a timed arc on `Player` (`jumpTimer`/`jumpDuration`) that only affects **rendering** (a sine-based vertical offset + scale) — actual x/y movement is unaffected, since this is a top-down game with no real gravity axis. While `player.isJumping` is true, collision against obstacles is skipped for any obstacle whose `blocksWhileJumping` is `false`. This flag comes from `OBSTACLE_RULES` in `levels.js`, keyed by obstacle `type`:
- `wall` → `blocksWhileJumping: true` (always solid)
- `crate` / `gap` → `blocksWhileJumping: false` (only solid while not jumping — jump over them)

Enemies always treat `crate`/`gap` obstacles as non-blocking (see `enemy.js` `update()`) — only the player needs to time jumps; this keeps enemy AI simple. Bullets also ignore `crate`/`gap` and only collide with `wall`-type obstacles (see `game.js` `handleCollisions()`).

### Collision model

All collision is circle-based (player/enemies/bullets are circles) against either other circles or axis-aligned rects (obstacles), via helpers in `collision.js`. Collision resolution/detection is centralized in `game.js`'s `handleCollisions()` (bullets vs obstacles/player/enemies, filtered by `bullet.owner` so player bullets don't hurt the player and vice versa) rather than living inside the entity classes themselves.

### Levels, waves, and difficulty scaling

Each entry in `LEVELS` (`js/levels.js`) is single-screen (no camera/scrolling) and defines `obstacles`, `spawnPoints` (a ring around the level perimeter, via `perimeterSpawnPoints()`), and `waves` (arrays of `{ type, count }` enemy groups + a `spawnInterval`). `Game.startWave()` builds a flat spawn queue from a wave's enemy groups; `Game.handleSpawning()` pops one at a time on a timer, distributing them round-robin across `spawnPoints` so enemies visibly approach from multiple angles rather than one corner. A wave is cleared when the spawn queue is empty **and** `enemies.length === 0`; clearing all waves in a level advances to the next level (or to the `'win'` state on the last level). Difficulty scales via a `difficulty` multiplier (the level index) passed into `new Enemy(type, x, y, difficulty)`, which scales `speed`/`health` — see `Enemy` constructor in `enemy.js`.

### Rendering

Internal canvas resolution is fixed at 480×270 (matches `LEVELS` `width`/`height` — single-screen levels, so world coordinates map 1:1 to canvas pixels). `style.css` scales the canvas up via CSS with `image-rendering: pixelated` for the crisp retro look; `input.js` converts mouse client coordinates back into this internal resolution (accounting for the CSS scale factor) so aiming stays accurate. All colors are drawn from the shared `PALETTE` object in `render.js` — reuse it rather than hardcoding new colors.
