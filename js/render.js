// Shared retro color palette + low-level draw helpers + screen shake/particles.

const PALETTE = {
  bg: '#0a0a12',
  floor: '#14141f',
  wall: '#4a4a68',
  wallEdge: '#6a6a92',
  crate: '#7a5a3a',
  crateEdge: '#a67c4a',
  gap: '#050508',
  player: '#4ad9ff',
  gun: '#e8e8f0',
  bulletPlayer: '#ffe14a',
  bulletEnemy: '#ff4a6a',
  rusher: '#ff5a5a',
  shooter: '#ff9a4a',
  hud: '#e8e8f0',
  danger: '#ff2a4a',
  particle: '#ffcf4a',
};

class ScreenFx {
  constructor() {
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.particles = [];
  }

  shake(magnitude, duration) {
    this.shakeMag = Math.max(this.shakeMag, magnitude);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  spawnBurst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 80;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5,
        color,
      });
    }
  }

  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer < 0) this.shakeTimer = 0;
    } else {
      this.shakeMag = 0;
    }
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }

  getShakeOffset() {
    if (this.shakeTimer <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() * 2 - 1) * this.shakeMag,
      y: (Math.random() * 2 - 1) * this.shakeMag,
    };
  }

  draw(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawRectOutline(ctx, x, y, w, h, color, lineWidth = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawTriangle(ctx, x, y, radius, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(-radius, -radius * 0.8);
  ctx.lineTo(-radius, radius * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
