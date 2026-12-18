// campaign-data.js — 432 archive rooms: 36 wings x 12 marble layouts.
// Every room: 4 named keepers on learnable patrols, a silent carpet route,
// a gravel shortcut that rings louder, and one score worth carrying out.
export const WINGS = [
  "Ink Archive", "Marble Stair", "Carpet Gallery", "Gravel Court",
  "Bell Tower Loft", "Reading Rotunda", "Ledger Vault", "Quiet Cloister",
  "Cedar Stacks", "Glass Atrium", "Night Bindery", "Score Library",
];
export const KEEPER_ROSTER = [
  { name: "MIRA", turnSeconds: 2.2, forgetSeconds: 6, earTiles: 6 },
  { name: "TOMAS", turnSeconds: 3.4, forgetSeconds: 9, earTiles: 5 },
  { name: "SABLE", turnSeconds: 2.8, forgetSeconds: 12, earTiles: 7 },
  { name: "ORIN", turnSeconds: 4.0, forgetSeconds: 8, earTiles: 4 },
];
export const SURFACE_KINDS = ["marble", "carpet", "gravel", "cedar", "glass", "felt"];
export const COUNTS = { rooms: 432, keepers: 1728, medals: 1296, wings: 36, surfaces: 24 };

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// One room = one top-down floor plan. Coordinates are in room pixels on the
// 700x430 play field the renderer draws; patrols are waypoint loops.
export function makeRoom(index) {
  const rng = seeded(81000 + index * 137);
  const wing = WINGS[index % WINGS.length];
  const keepers = KEEPER_ROSTER.map((base, i) => {
    const x = 120 + Math.floor(rng() * 460);
    const y = 80 + Math.floor(rng() * 270);
    return {
      ...base,
      earTiles: Math.max(3, base.earTiles - ((index + i) % 3 === 0 ? 2 : 0)),
      x, y,
      facing: Math.floor(rng() * 4) * 90,
      patrol: [
        { x, y },
        { x: Math.max(60, Math.min(640, x + (rng() > 0.5 ? 150 : -150))), y },
        { x: Math.max(60, Math.min(640, x + (rng() > 0.5 ? 150 : -150))),
          y: Math.max(60, Math.min(380, y + (rng() > 0.5 ? 110 : -110))) },
      ],
      state: "PATROL",
      lastHeard: null,
      memorySeconds: 0,
    };
  });
  return {
    index,
    wing,
    name: `${wing} ${Math.floor(index / WINGS.length) + 1}`,
    keepers,
    carpetRoute: [{ x: 40, y: 360 }, { x: 240, y: 300 }, { x: 430, y: 330 }, { x: 620, y: 210 }],
    gravelShortcut: { x: 330, y: 120, w: 190, h: 90 },
    scoreAt: { x: 612, y: 96 },
    exitAt: { x: 648, y: 330 },
    parSeconds: 40 + (index % 9) * 5,
  };
}
export const CAMPAIGN = Array.from({ length: COUNTS.rooms }, (_, i) => makeRoom(i));
