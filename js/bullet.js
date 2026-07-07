// Dumb, cheap bullet entity — collision handled centrally in game.js.

class Bullet {
  constructor({ x, y, vx, vy, damage, owner, color, lifetime }) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = 2;
    this.damage = damage;
    this.owner = owner; // 'player' | 'enemy'
    this.color = color;
    this.lifetime = lifetime;
    this.dead = false;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0) this.dead = true;
  }

  draw(ctx) {
    drawCircle(ctx, this.x, this.y, this.radius, this.color);
  }
}
