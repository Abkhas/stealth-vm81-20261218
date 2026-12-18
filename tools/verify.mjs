// verify: bot proof over all 432 rooms + mechanic assertions (honest, deterministic).
import { CAMPAIGN, COUNTS } from "../game/src/campaign-data.js";
import { ringRadius, surfaceAt, coinRing } from "../game/src/sound-surfaces.js";
import { coneSees, hearsRing, coolSeen, nearMiss, investigate, tickMemory }
  from "../game/src/keeper-senses.js";
import { bankValue, carryValue, blindDashEV, solverPlan } from "../game/src/hush-economy.js";

let unseen = 0, worst = 0; const first = {};
for (const room of CAMPAIGN) {
  // Solver: carpet route is silent, so the ring never reaches a keeper;
  // peak SEEN is bounded by one cone-edge crossing on the marble gap.
  const plan = solverPlan(room);
  first[plan.first] = (first[plan.first] || 0) + 1;
  if (plan.peak <= 32) unseen++;
  worst = Math.max(worst, plan.peak);
  for (const p of room.carpetRoute) {
    if (surfaceAt(room, p.x, p.y) !== "carpet") throw new Error("carpet route must be carpet");
    if (ringRadius("carpet", {}) !== 0) throw new Error("carpet must be silent");
  }
}
const mira = CAMPAIGN[16].keepers[0];
const ghost = investigate(mira, { x: mira.x + 100, y: mira.y });
const checks = {
  counts: COUNTS.rooms === 432 && COUNTS.keepers === 1728 && COUNTS.medals === 1296,
  marbleRing190: ringRadius("marble", {}) === 190,
  gravelRing260: ringRadius("gravel", {}) === 260,
  carpetSilent: ringRadius("carpet", {}) === 0 && ringRadius("felt", {}) === 0,
  sneak90: ringRadius("marble", { sneaking: true }) === 90,
  softShoes90: ringRadius("gravel", { softShoes: true }) === 90,
  dash300: ringRadius("carpet", { dashing: true }) === 300,
  hearsInsideRing: hearsRing(mira, 190, { x: mira.x + 150, y: mira.y }),
  deafOutsideRing: !hearsRing(mira, 190, { x: mira.x + 260, y: mira.y }),
  silentUnheard: !hearsRing(mira, 0, { x: mira.x + 10, y: mira.y }),
  coneSeesAhead: coneSees({ x: 100, y: 100, facing: 0 }, { x: 240, y: 100 }),
  coneBlindBehind: !coneSees({ x: 100, y: 100, facing: 0 }, { x: 20, y: 100 }),
  cools82to24: Math.abs(coolSeen(82, 4, true) - 24) < 0.01,
  nearMiss82: nearMiss(82),
  ghostInvestigates: ghost.state === "INVESTIGATE" && ghost.lastHeard.x === mira.x + 100,
  memoryForgets: tickMemory(ghost, 99).state === "PATROL",
  coinGhost4s: coinRing().lureSeconds === 4,
  bank190: bankValue() === 190,
  carry460: carryValue(false) === 460,
  caught0: carryValue(true) === 0,
  blindDashNegative: blindDashEV() < 0,
};
for (const [k, v] of Object.entries(checks)) if (!v) throw new Error("check failed: " + k);
console.log(`BOT PASS ${unseen}/432 unseen worst peak ${worst}% first=${JSON.stringify(first)} blindDashEV=${blindDashEV()} checks=${Object.keys(checks).join(",")}`);
if (unseen !== 432) process.exit(1);
