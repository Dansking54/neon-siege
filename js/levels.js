// Level data: static geometry, perimeter spawn points, and enemy waves.
// obstacle.type drives blocksWhileJumping via OBSTACLE_RULES below.

const OBSTACLE_RULES = {
  wall: { blocksWhileJumping: true, fill: PALETTE.wall, edge: PALETTE.wallEdge },
  crate: { blocksWhileJumping: false, fill: PALETTE.crate, edge: PALETTE.crateEdge },
  gap: { blocksWhileJumping: false, fill: PALETTE.gap, edge: PALETTE.gap },
};

function makeObstacle(x, y, w, h, type) {
  const rule = OBSTACLE_RULES[type];
  return { x, y, w, h, type, blocksWhileJumping: rule.blocksWhileJumping };
}

function perimeterSpawnPoints(width, height, count, margin = 12) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const perimeter = 2 * (width + height);
    let d = t * perimeter;
    let x, y;
    if (d < width) { x = d; y = margin; }
    else if (d < width + height) { d -= width; x = width - margin; y = d; }
    else if (d < 2 * width + height) { d -= width + height; x = width - d; y = height - margin; }
    else { d -= 2 * width + height; x = margin; y = height - d; }
    points.push({ x, y });
  }
  return points;
}

const WORLD_W = 480;
const WORLD_H = 270;

const LEVELS = [
  {
    name: 'Level 1: Warmup',
    width: WORLD_W,
    height: WORLD_H,
    playerStart: { x: WORLD_W / 2, y: WORLD_H / 2 },
    spawnPoints: perimeterSpawnPoints(WORLD_W, WORLD_H, 8),
    obstacles: [
      makeObstacle(120, 60, 60, 14, 'wall'),
      makeObstacle(300, 200, 60, 14, 'wall'),
      makeObstacle(220, 130, 24, 24, 'crate'),
      makeObstacle(60, 180, 24, 24, 'crate'),
    ],
    waves: [
      { enemies: [{ type: 'rusher', count: 3 }], spawnInterval: 1.0 },
      { enemies: [{ type: 'rusher', count: 4 }, { type: 'shooter', count: 1 }], spawnInterval: 0.9 },
    ],
  },
  {
    name: 'Level 2: Crossfire',
    width: WORLD_W,
    height: WORLD_H,
    playerStart: { x: WORLD_W / 2, y: WORLD_H / 2 },
    spawnPoints: perimeterSpawnPoints(WORLD_W, WORLD_H, 10),
    obstacles: [
      makeObstacle(80, 40, 70, 14, 'wall'),
      makeObstacle(330, 40, 70, 14, 'wall'),
      makeObstacle(80, 216, 70, 14, 'wall'),
      makeObstacle(330, 216, 70, 14, 'wall'),
      makeObstacle(210, 30, 60, 60, 'gap'),
      makeObstacle(210, 180, 60, 60, 'crate'),
    ],
    waves: [
      { enemies: [{ type: 'rusher', count: 5 }, { type: 'shooter', count: 2 }], spawnInterval: 0.8 },
      { enemies: [{ type: 'rusher', count: 6 }, { type: 'shooter', count: 3 }], spawnInterval: 0.7 },
    ],
  },
  {
    name: 'Level 3: Siege',
    width: WORLD_W,
    height: WORLD_H,
    playerStart: { x: WORLD_W / 2, y: WORLD_H / 2 },
    spawnPoints: perimeterSpawnPoints(WORLD_W, WORLD_H, 12),
    obstacles: [
      makeObstacle(150, 20, 14, 90, 'wall'),
      makeObstacle(316, 20, 14, 90, 'wall'),
      makeObstacle(150, 160, 14, 90, 'wall'),
      makeObstacle(316, 160, 14, 90, 'wall'),
      makeObstacle(210, 110, 60, 24, 'crate'),
      makeObstacle(60, 110, 24, 24, 'crate'),
      makeObstacle(396, 110, 24, 24, 'crate'),
    ],
    waves: [
      { enemies: [{ type: 'rusher', count: 6 }, { type: 'shooter', count: 3 }], spawnInterval: 0.6 },
      { enemies: [{ type: 'rusher', count: 8 }, { type: 'shooter', count: 4 }], spawnInterval: 0.55 },
      { enemies: [{ type: 'rusher', count: 10 }, { type: 'shooter', count: 5 }], spawnInterval: 0.45 },
    ],
  },
];
