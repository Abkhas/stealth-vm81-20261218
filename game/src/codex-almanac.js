// codex-almanac.js — the almanac screen: every keeper kind, surface kind
// and trick, named with its number, so scale is readable at a glance.
export const KEEPER_KINDS = [
  "MIRA the Listener — ear 6 tiles, forgets 6s",
  "TOMAS the Slow Turn — turns 3.4s, forgets 9s",
  "SABLE the Archivist — ear 7 tiles, forgets 12s",
  "ORIN the Porter — ear 4 tiles, forgets 8s",
];
export const SURFACE_KINDS_NAMED = [
  "marble rings 190px", "gravel rings 260px", "glass rings 220px",
  "cedar rings 150px", "carpet silent", "felt silent",
];
export const TRICKS = [
  "throw coin -$15: false ghost 4s",
  "soft shoes -$40: ring 190px -> 90px",
  "sneak: ring 90px, half speed",
  "dash: ring 300px, heard by all",
  "hold still on carpet: SEEN cools 82% -> 24% in 4s",
  "bank $190 unseen / carry score $460, caught = lose all",
];
export function almanacLines() {
  return [...KEEPER_KINDS, ...SURFACE_KINDS_NAMED, ...TRICKS];
}
