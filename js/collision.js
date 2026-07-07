// Shared collision helpers: AABB-vs-circle, circle-vs-circle, and jump-aware obstacle rules.

function circleRectOverlap(cx, cy, radius, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return (dx * dx + dy * dy) < (radius * radius);
}

function resolveCircleRect(entity, rect) {
  // Pushes a circular entity out of an overlapping rect along the shallowest axis.
  const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
  let dx = entity.x - closestX;
  let dy = entity.y - closestY;
  let dist = Math.sqrt(dx * dx + dy * dy);

  if (dist === 0) {
    // Center is inside the rect; push out along the shortest edge distance.
    const left = entity.x - rect.x;
    const right = (rect.x + rect.w) - entity.x;
    const top = entity.y - rect.y;
    const bottom = (rect.y + rect.h) - entity.y;
    const min = Math.min(left, right, top, bottom);
    if (min === left) entity.x -= left + entity.radius;
    else if (min === right) entity.x += right + entity.radius;
    else if (min === top) entity.y -= top + entity.radius;
    else entity.y += bottom + entity.radius;
    return;
  }

  const overlap = entity.radius - dist;
  if (overlap > 0) {
    dx /= dist;
    dy /= dist;
    entity.x += dx * overlap;
    entity.y += dy * overlap;
  }
}

function circlesOverlap(ax, ay, ar, bx, by, br) {
  const dx = ax - bx;
  const dy = ay - by;
  const rr = ar + br;
  return (dx * dx + dy * dy) < (rr * rr);
}

// Obstacles are blocking for a given entity unless the entity is jumping AND
// the obstacle is a low type (crate/gap).
function obstacleBlocks(obstacle, entityIsJumping) {
  if (obstacle.blocksWhileJumping) return true;
  return !entityIsJumping;
}

function resolveEntityAgainstObstacles(entity, obstacles, entityIsJumping) {
  for (const obstacle of obstacles) {
    if (!obstacleBlocks(obstacle, entityIsJumping)) continue;
    if (circleRectOverlap(entity.x, entity.y, entity.radius, obstacle)) {
      resolveCircleRect(entity, obstacle);
    }
  }
}

function clampToWorld(entity, width, height) {
  entity.x = Math.max(entity.radius, Math.min(width - entity.radius, entity.x));
  entity.y = Math.max(entity.radius, Math.min(height - entity.radius, entity.y));
}
