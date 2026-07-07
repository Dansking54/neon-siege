// Game class: state machine, entity ownership, update/render orchestration, wave/level sequencing.

class Game {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
    this.input = new InputManager(canvas);
    this.fx = new ScreenFx();

    this.state = 'menu'; // 'menu' | 'playing' | 'levelComplete' | 'gameOver' | 'win'
    this.levelIndex = 0;
    this.score = 0;

    this.worldWidth = LEVELS[0].width;
    this.worldHeight = LEVELS[0].height;

    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.obstacles = [];

    this.currentWave = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.spawnPointCursor = 0;

    this.lastTime = 0;
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  loop(timestamp) {
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    dt = Math.min(dt, 0.05);

    this.update(dt);
    this.render();
    this.input.endFrame();

    requestAnimationFrame((t) => this.loop(t));
  }

  loadLevel(index) {
    this.levelIndex = index;
    const level = LEVELS[index];
    this.worldWidth = level.width;
    this.worldHeight = level.height;
    this.obstacles = level.obstacles;
    this.enemies = [];
    this.bullets = [];
    this.fx = new ScreenFx();

    this.player = new Player(level.playerStart.x, level.playerStart.y);

    this.currentWave = 0;
    this.startWave(0);
  }

  startWave(waveIndex) {
    const level = LEVELS[this.levelIndex];
    const wave = level.waves[waveIndex];
    this.spawnQueue = [];
    for (const group of wave.enemies) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push(group.type);
      }
    }
    this.spawnInterval = wave.spawnInterval;
    this.spawnTimer = 0;
  }

  update(dt) {
    if (this.state === 'menu') {
      if (this.input.mouseWasPressed() || this.input.wasPressed('Enter')) {
        this.loadLevel(0);
        this.score = 0;
        this.state = 'playing';
      }
      return;
    }

    if (this.state === 'levelComplete' || this.state === 'gameOver' || this.state === 'win') {
      if (this.input.mouseWasPressed() || this.input.wasPressed('Enter')) {
        if (this.state === 'levelComplete') {
          this.loadLevel(this.levelIndex + 1);
          this.state = 'playing';
        } else {
          this.loadLevel(0);
          this.score = 0;
          this.state = 'playing';
        }
      }
      return;
    }

    // state === 'playing'
    this.fx.update(dt);
    this.player.update(dt, this);

    for (const enemy of this.enemies) enemy.update(dt, this);
    for (const bullet of this.bullets) bullet.update(dt);

    this.handleSpawning(dt);
    this.handleCollisions();

    this.enemies = this.enemies.filter(e => !e.dead);
    this.bullets = this.bullets.filter(b => !b.dead);

    if (this.player.dead) {
      this.state = 'gameOver';
      setHighScoreIfBetter(this.score);
      return;
    }

    const level = LEVELS[this.levelIndex];
    const waveFullySpawned = this.spawnQueue.length === 0;
    if (waveFullySpawned && this.enemies.length === 0) {
      if (this.currentWave + 1 < level.waves.length) {
        this.currentWave += 1;
        this.startWave(this.currentWave);
      } else if (this.levelIndex + 1 < LEVELS.length) {
        this.state = 'levelComplete';
      } else {
        this.state = 'win';
        setHighScoreIfBetter(this.score);
      }
    }
  }

  handleSpawning(dt) {
    if (this.spawnQueue.length === 0) return;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const type = this.spawnQueue.shift();
      const level = LEVELS[this.levelIndex];
      const points = level.spawnPoints;
      const point = points[this.spawnPointCursor % points.length];
      this.spawnPointCursor++;
      this.enemies.push(new Enemy(type, point.x, point.y, this.levelIndex));
      this.spawnTimer = this.spawnInterval;
    }
  }

  handleCollisions() {
    // Bullets vs obstacles (walls only — bullets pass over crates/gaps).
    for (const bullet of this.bullets) {
      for (const obstacle of this.obstacles) {
        if (!obstacle.blocksWhileJumping) continue;
        if (circleRectOverlap(bullet.x, bullet.y, bullet.radius, obstacle)) {
          bullet.dead = true;
          break;
        }
      }
    }

    // Bullets vs player / enemies, filtered by owner.
    for (const bullet of this.bullets) {
      if (bullet.dead) continue;
      if (bullet.owner === 'enemy') {
        if (circlesOverlap(bullet.x, bullet.y, bullet.radius, this.player.x, this.player.y, this.player.radius)) {
          this.player.takeDamage(bullet.damage, this.fx);
          bullet.dead = true;
        }
      } else {
        for (const enemy of this.enemies) {
          if (enemy.dead) continue;
          if (circlesOverlap(bullet.x, bullet.y, bullet.radius, enemy.x, enemy.y, enemy.radius)) {
            enemy.takeDamage(bullet.damage, this.fx);
            bullet.dead = true;
            if (enemy.dead) this.score += 10;
            break;
          }
        }
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.state === 'menu') {
      drawRect(ctx, 0, 0, this.worldWidth, this.worldHeight, PALETTE.bg);
      drawMenu(ctx, this);
      return;
    }

    const shake = this.fx.getShakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);

    drawRect(ctx, 0, 0, this.worldWidth, this.worldHeight, PALETTE.floor);

    for (const obstacle of this.obstacles) {
      const rule = OBSTACLE_RULES[obstacle.type];
      drawRect(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h, rule.fill);
      drawRectOutline(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h, rule.edge);
      if (obstacle.type === 'crate') {
        ctx.strokeStyle = rule.edge;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(obstacle.x, obstacle.y);
        ctx.lineTo(obstacle.x + obstacle.w, obstacle.y + obstacle.h);
        ctx.moveTo(obstacle.x + obstacle.w, obstacle.y);
        ctx.lineTo(obstacle.x, obstacle.y + obstacle.h);
        ctx.stroke();
      }
    }

    for (const bullet of this.bullets) bullet.draw(ctx);
    for (const enemy of this.enemies) enemy.draw(ctx, this.player);
    if (this.player) this.player.draw(ctx);
    this.fx.draw(ctx);

    ctx.restore();

    drawHud(ctx, this);

    if (this.state === 'levelComplete') drawLevelComplete(ctx, this);
    else if (this.state === 'gameOver') drawGameOver(ctx, this);
    else if (this.state === 'win') drawWin(ctx, this);
  }
}
