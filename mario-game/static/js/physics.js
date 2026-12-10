const PHYSICS = CONFIG.PHYSICS;

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function playerRect(p) {
  return { x: p.x - p.width / 2, y: p.y - p.height / 2, width: p.width, height: p.height };
}

function tileAt(world, col, row) {
  if (row < 0 || row >= world.length || col < 0 || col >= world[0].length) return null;
  return world[row][col];
}
