// HUD + full-screen overlay text for menu/levelComplete/gameOver/win states.

const HIGH_SCORE_KEY = 'neonSiegeHighScore';

function getHighScore() {
  return parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);
}

function setHighScoreIfBetter(score) {
  if (score > getHighScore()) {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  }
}

function drawHud(ctx, game) {
  const p = game.player;
  ctx.fillStyle = PALETTE.hud;
  ctx.font = '10px "Courier New", monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  // Health as blocks
  const blockW = 8, blockH = 8, gap = 2;
  for (let i = 0; i < p.maxHealth; i++) {
    ctx.fillStyle = i < p.health ? PALETTE.danger : '#3a3a4a';
    ctx.fillRect(6 + i * (blockW + gap), 6, blockW, blockH);
  }

  ctx.fillStyle = PALETTE.hud;
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${game.score}`, game.worldWidth - 6, 6);
  ctx.fillText(`HI ${getHighScore()}`, game.worldWidth - 6, 18);

  ctx.textAlign = 'center';
  ctx.fillText(`${LEVELS[game.levelIndex].name}  WAVE ${game.currentWave + 1}/${LEVELS[game.levelIndex].waves.length}`, game.worldWidth / 2, 6);
}

function drawCenteredOverlay(ctx, game, lines) {
  ctx.fillStyle = 'rgba(10, 10, 18, 0.75)';
  ctx.fillRect(0, 0, game.worldWidth, game.worldHeight);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = game.worldHeight / 2 - (lines.length - 1) * 9;
  lines.forEach((line, i) => {
    ctx.font = line.big ? '18px "Courier New", monospace' : '10px "Courier New", monospace';
    ctx.fillStyle = line.color || PALETTE.hud;
    ctx.fillText(line.text, game.worldWidth / 2, startY + i * 18);
  });
}

function drawMenu(ctx, game) {
  drawCenteredOverlay(ctx, game, [
    { text: 'NEON SIEGE', big: true, color: PALETTE.player },
    { text: '', },
    { text: 'WASD move   MOUSE aim/shoot   SPACE jump' },
    { text: `HIGH SCORE ${getHighScore()}` },
    { text: 'Click or press Enter to start' },
  ]);
}

function drawLevelComplete(ctx, game) {
  drawCenteredOverlay(ctx, game, [
    { text: 'LEVEL COMPLETE', big: true, color: PALETTE.player },
    { text: `Score: ${game.score}` },
    { text: 'Click or press Enter to continue' },
  ]);
}

function drawGameOver(ctx, game) {
  drawCenteredOverlay(ctx, game, [
    { text: 'GAME OVER', big: true, color: PALETTE.danger },
    { text: `Score: ${game.score}   High Score: ${getHighScore()}` },
    { text: 'Click or press Enter to restart' },
  ]);
}

function drawWin(ctx, game) {
  drawCenteredOverlay(ctx, game, [
    { text: 'SIEGE CLEARED', big: true, color: PALETTE.player },
    { text: `Final Score: ${game.score}   High Score: ${getHighScore()}` },
    { text: 'Click or press Enter to play again' },
  ]);
}
