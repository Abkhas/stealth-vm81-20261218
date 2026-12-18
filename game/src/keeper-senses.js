// keeper-senses.js — two senses, both recoverable. Eyes: a solid cone that
// fills SEEN. Ears: your sound ring, which they investigate as a ghost of
// the last place they heard you — then search, remember a direction, forget.
export const CONE_LENGTH = 230;
export const CONE_HALF_ANGLE = 34; // degrees

function angleGap(a, b) {
  let d = Math.abs(((a - b) % 360 + 360) % 360);
  return d > 180 ? 360 - d : d;
}

export function coneSees(keeper, thief) {
  const dx = thief.x - keeper.x, dy = thief.y - keeper.y;
  const dist = Math.hypot(dx, dy);
  if (dist > CONE_LENGTH) return false;
  if (dist < 26) return true; // shoulder to shoulder is seen
  const bearing = Math.atan2(dy, dx) * 180 / Math.PI;
  return angleGap(bearing, keeper.facing) <= CONE_HALF_ANGLE;
}

// Hearing ignores walls but not distance: inside your ring, they know a place.
export function hearsRing(keeper, ring, at) {
  if (ring <= 0) return false;
  return Math.hypot(at.x - keeper.x, at.y - keeper.y) <= ring;
}

export function seenGainPerSecond(dist) {
  if (dist < 90) return 85;
  if (dist < 160) return 48;
  return 26;
}

// Recovery: break the cone and stand on carpet; SEEN drains, alarm cools.
export function coolSeen(seen, seconds, onCarpet) {
  const rate = onCarpet ? 14.5 : 6;
  return Math.max(0, seen - rate * seconds);
}

// Near miss: heard or half-seen, the keeper goes WARY and chases the ghost
// of your last-heard spot, remembers a direction, then forgets on a timer.
export function nearMiss(seen) { return seen >= 70 && seen < 100; }
export function investigate(keeper, heardAt) {
  return { ...keeper, state: "INVESTIGATE", lastHeard: { ...heardAt },
           memorySeconds: keeper.forgetSeconds };
}
export function rememberDirection(keeper, thief) {
  const dx = thief.x - keeper.x, dy = thief.y - keeper.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "EAST" : "WEST";
  return dy > 0 ? "SOUTH" : "NORTH";
}
export function tickMemory(keeper, seconds) {
  const left = Math.max(0, keeper.memorySeconds - seconds);
  return { ...keeper, memorySeconds: left,
           state: left === 0 ? "PATROL" : keeper.state,
           lastHeard: left === 0 ? null : keeper.lastHeard };
}
