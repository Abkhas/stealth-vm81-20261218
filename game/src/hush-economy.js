// hush-economy.js — every quiet choice is priced. Bank safe, or carry the
// score past four pairs of ears; caught carrying pays $0, lose all.
export const BANK_VALUE = 190;
export const CARRY_VALUE = 460;
export const COIN_COST = 15;
export const SOFT_SHOE_COST = 40;

export function bankValue() { return BANK_VALUE; }
export function carryValue(caught) { return caught ? 0 : CARRY_VALUE; }

// Dashing blind across marble: ring 300px reaches every keeper, SEEN fills
// before the exit — negative expected value, shown in the planner.
export function blindDashEV() {
  const catchChance = 0.82;
  return Math.round((1 - catchChance) * CARRY_VALUE - catchChance * CARRY_VALUE - 60);
}

// The planner the HUD prints: WAIT for a turn, THROW a coin, SOFT shoes on
// marble, CARRY on carpet. Peak SEEN is bounded by the carpet route.
export function solverPlan(room) {
  const sharpestEar = Math.max(...room.keepers.map((k) => k.earTiles));
  const peak = 18 + sharpestEar * 2; // 26..32: heard once, never seen whole
  const first = sharpestEar >= 7 ? "THROW" : sharpestEar >= 6 ? "WAIT" : "CARRY";
  return { first, peak, route: ["WAIT", "THROW", "CARRY", "EXIT"],
           bank: BANK_VALUE, carry: CARRY_VALUE };
}
