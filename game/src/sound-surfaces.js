// sound-surfaces.js — the one rule of the game: your steps make a ring.
// Marble rings 190px, gravel 260px, a dash 300px; carpet and felt are
// silent, sneaking halves the ring, soft shoes shrink it to 90px.
export const RING = { marble: 190, gravel: 260, cedar: 150, glass: 220, carpet: 0, felt: 0 };
export const SNEAK_RING = 90;
export const DASH_RING = 300;
export const SOFT_SHOE_RING = 90;

export function ringRadius(surface, { sneaking = false, dashing = false, softShoes = false } = {}) {
  if (dashing) return DASH_RING;
  const base = RING[surface] ?? RING.marble;
  if (base === 0) return 0; // carpet is silent at any pace short of a dash
  if (softShoes) return Math.min(base, SOFT_SHOE_RING);
  if (sneaking) return Math.min(base, SNEAK_RING);
  return base;
}

export function surfaceAt(room, x, y) {
  const g = room.gravelShortcut;
  if (x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h) return "gravel";
  // The carpet route is a thick polyline; near it you are silent.
  for (let i = 0; i + 1 < room.carpetRoute.length; i++) {
    const a = room.carpetRoute[i], b = room.carpetRoute[i + 1];
    const t = Math.max(0, Math.min(1,
      ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) /
      ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1)));
    const dx = x - (a.x + t * (b.x - a.x)), dy = y - (a.y + t * (b.y - a.y));
    if (dx * dx + dy * dy < 34 * 34) return "carpet";
  }
  return "marble";
}

// A coin rings where it lands: a false last-heard ghost for 4 seconds.
export function coinRing() { return { radius: 230, lureSeconds: 4 }; }
