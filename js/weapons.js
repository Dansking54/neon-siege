// Weapon data table + a shared firing helper reused by the player and enemies.

const WEAPONS = {
  pistol: {
    name: 'Pistol',
    fireRate: 0.22,
    bulletSpeed: 260,
    damage: 1,
    spreadRad: 0.03,
    pelletCount: 1,
    color: PALETTE.bulletPlayer,
    lifetime: 1.2,
  },
  shotgun: {
    name: 'Shotgun',
    fireRate: 0.6,
    bulletSpeed: 220,
    damage: 1,
    spreadRad: 0.5,
    pelletCount: 5,
    color: PALETTE.bulletPlayer,
    lifetime: 0.8,
  },
  enemyBlaster: {
    name: 'Blaster',
    fireRate: 1.1,
    bulletSpeed: 160,
    damage: 1,
    spreadRad: 0.08,
    pelletCount: 1,
    color: PALETTE.bulletEnemy,
    lifetime: 2.5,
  },
};

function fireWeapon(weapon, originX, originY, angle, bulletsArray, owner) {
  for (let i = 0; i < weapon.pelletCount; i++) {
    const spread = (Math.random() * 2 - 1) * (weapon.spreadRad / 2);
    const a = angle + spread;
    bulletsArray.push(new Bullet({
      x: originX,
      y: originY,
      vx: Math.cos(a) * weapon.bulletSpeed,
      vy: Math.sin(a) * weapon.bulletSpeed,
      damage: weapon.damage,
      owner,
      color: weapon.color,
      lifetime: weapon.lifetime,
    }));
  }
}
