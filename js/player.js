// Player: WASD movement, mouse aim, shooting, jump-over-obstacles mechanic.

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 7;
    this.speed = 110;
    this.accel = 900;
    this.friction = 850;

    this.aimAngle = 0;
    this.weapon = WEAPONS.pistol;
    this.fireCooldown = 0;

    this.maxHealth = 5;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
    this.flashTimer = 0;

    this.isJumping = false;
    this.jumpTimer = 0;
    this.jumpDuration = 0.35;
    this.jumpHeight = 10;
    this.jumpVisualOffset = 0;
    this.jumpScale = 1;

    this.dead = false;
  }

  takeDamage(amount, fx) {
    if (this.invulnTimer > 0) return;
    this.health -= amount;
    this.invulnTimer = 0.5;
    this.flashTimer = 0.15;
    if (fx) fx.shake(3, 0.2);
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
    }
  }

  update(dt, game) {
    const input = game.input;

    // --- Movement ---
    let ix = 0, iy = 0;
    if (input.isDown('KeyW') || input.isDown('ArrowUp')) iy -= 1;
    if (input.isDown('KeyS') || input.isDown('ArrowDown')) iy += 1;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) ix -= 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) ix += 1;

    const len = Math.hypot(ix, iy);
    if (len > 0) {
      ix /= len;
      iy /= len;
      this.vx += ix * this.accel * dt;
      this.vy += iy * this.accel * dt;
    } else {
      const speed = Math.hypot(this.vx, this.vy);
      const drop = this.friction * dt;
      if (speed <= drop) {
        this.vx = 0;
        this.vy = 0;
      } else {
        this.vx -= (this.vx / speed) * drop;
        this.vy -= (this.vy / speed) * drop;
      }
    }

    const curSpeed = Math.hypot(this.vx, this.vy);
    if (curSpeed > this.speed) {
      this.vx = (this.vx / curSpeed) * this.speed;
      this.vy = (this.vy / curSpeed) * this.speed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // --- Jump ---
    if (input.wasPressed('Space') && !this.isJumping) {
      this.isJumping = true;
      this.jumpTimer = this.jumpDuration;
    }
    if (this.isJumping) {
      this.jumpTimer -= dt;
      const progress = 1 - Math.max(0, this.jumpTimer) / this.jumpDuration;
      this.jumpVisualOffset = -Math.sin(progress * Math.PI) * this.jumpHeight;
      this.jumpScale = 1 + Math.sin(progress * Math.PI) * 0.25;
      if (this.jumpTimer <= 0) {
        this.isJumping = false;
        this.jumpVisualOffset = 0;
        this.jumpScale = 1;
      }
    }

    // --- Collision with world geometry ---
    resolveEntityAgainstObstacles(this, game.obstacles, this.isJumping);
    clampToWorld(this, game.worldWidth, game.worldHeight);

    // --- Aim ---
    this.aimAngle = input.getAimAngle(this.x, this.y);

    // --- Shooting ---
    this.fireCooldown -= dt;
    if (input.mouse.down && this.fireCooldown <= 0) {
      const muzzleX = this.x + Math.cos(this.aimAngle) * (this.radius + 4);
      const muzzleY = this.y + Math.sin(this.aimAngle) * (this.radius + 4);
      fireWeapon(this.weapon, muzzleX, muzzleY, this.aimAngle, game.bullets, 'player');
      this.fireCooldown = this.weapon.fireRate;
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
  }

  draw(ctx) {
    const drawY = this.y + this.jumpVisualOffset;
    const r = this.radius * this.jumpScale;

    // Gun (drawn first so the body overlaps its base)
    const gunLen = 12;
    const gx = this.x + Math.cos(this.aimAngle) * gunLen;
    const gy = drawY + Math.sin(this.aimAngle) * gunLen;
    ctx.strokeStyle = PALETTE.gun;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, drawY);
    ctx.lineTo(gx, gy);
    ctx.stroke();

    const color = this.flashTimer > 0 ? '#ffffff' : PALETTE.player;
    drawCircle(ctx, this.x, drawY, r, color);

    if (this.isJumping) {
      ctx.globalAlpha = 0.25;
      drawCircle(ctx, this.x, this.y, this.radius * 0.8, '#000000');
      ctx.globalAlpha = 1;
    }
  }
}
