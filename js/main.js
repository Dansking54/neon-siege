// Bootstrap: grab canvas + context, create the Game, start the loop.

window.addEventListener('load', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const game = new Game(ctx, canvas);
  game.start();
});
