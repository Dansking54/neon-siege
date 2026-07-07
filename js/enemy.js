// Enemy entity + per-type AI. No pathfinding — direct vector movement toward the player.

const ENEMY_TYPES = {
  rusher: {
    radius: 6,
    speed: 70,
    health: 2,
    meleeDamage: 1,
    meleeCooldown: 0.6,
    color: PALETTE.rusher,
  },
  shooter: {
    radius: 6,
    speed: 45,
    health: 2,
    preferredRange: 90,
    color: PALETTE.shooter,
  },
};

class Enemy {
  constructor(type, x, y, difficulty = 0) {
    const def = ENEMY_TYPES[type];
    this.type = type;
    this.x = x;
    this.y = y;
    this.radius = def.radius;
    this.speed = def.speed * (1 + difficulty * 0.08);
    this.health = def.health * (1 + difficulty * 0.15);
    this.color = def.color;
    this.dead = false;
    this.flashTimer = 0;

    this.meleeCooldown = 0;
    this.attackCooldown = 0;
    this.preferredRange = def.preferredRange;
  }

  takeDamage(amount, fx) {
    this.health -= amount;
    this.flashTimer = 0.1;
    if (this.health <= 0) {
      this.dead = true;
      if (fx) fx.spawnBurst(this.x, this.y, this.color);
    }
  }

  update(dt, game) {
    const player = game.player;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const dirX = dx / dist;
    const dirY = dy / dist;

    if (this.type === 'rusher') {
      this.x += dirX * this.speed * dt;
      this.y += dirY * this.speed * dt;

      this.meleeCooldown -= dt;
      if (dist < this.radius + player.radius + 4 && this.meleeCooldown <= 0) {
        player.takeDamage(ENEMY_TYPES.rusher.meleeDamage, game.fx);
        this.meleeCooldown = ENEMY_TYPES.rusher.meleeCooldown;
      }
    } else if (this.type === 'shooter') {
      if (dist > this.preferredRange) {
        this.x += dirX * this.speed * dt;
        this.y += dirY * this.speed * dt;
      } else if (dist < this.preferredRange * 0.6) {
        this.x -= dirX * this.speed * dt;
        this.y -= dirY * this.speed * dt;
      }

      this.attackCooldown -= dt;
      if (this.attackCooldown <= 0) {
        const angle = Math.atan2(dy, dx);
        fireWeapon(WEAPONS.enemyBlaster, this.x, this.y, angle, game.bullets, 'enemy');
        this.attackCooldown = WEAPONS.enemyBlaster.fireRate;
      }
    }

    // Enemies always treat low obstacles (crate/gap) as non-blocking; only
    // tall walls stop them. Keeps enemy AI simple per plan.
    for (const obstacle of game.obstacles) {
      if (!obstacle.blocksWhileJumping) continue;
      if (circleRectOverlap(this.x, this.y, this.radius, obstacle)) {
        resolveCircleRect(this, obstacle);
      }
    }
    clampToWorld(this, game.worldWidth, game.worldHeight);

    if (this.flashTimer > 0) this.flashTimer -= dt;
  }

  draw(ctx, player) {
    const color = this.flashTimer > 0 ? '#ffffff' : this.color;
    if (this.type === 'rusher') {
      const angle = player ? Math.atan2(player.y - this.y, player.x - this.x) : 0;
      drawTriangle(ctx, this.x, this.y, this.radius, angle, color);
    } else {
      drawRect(ctx, this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2, color);
    }
  }
}
