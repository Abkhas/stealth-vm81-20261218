// main.js — playable loop: WASD/arrows move, Shift sneak (ring 90px),
// Space dash (ring 300px, heard by all), E throw coin (-$15 false ghost),
// F soft shoes (-$40), 1 bank $190 at the exit, 2 carry the score $460,
// N next room, R retry. Keepers patrol, hear rings, chase last-heard
// ghosts, remember a direction, search, then forget — recovery is real.
import { CAMPAIGN } from "./campaign-data.js";
import { ringRadius, surfaceAt, coinRing } from "./sound-surfaces.js";
import { coneSees, hearsRing, seenGainPerSecond, coolSeen, nearMiss,
         investigate, rememberDirection, tickMemory } from "./keeper-senses.js";
import { solverPlan, bankValue, carryValue } from "./hush-economy.js";
import { drawHud } from "./hush-render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = new Set();
let roomIndex = 16, money = 0, softShoes = false, carrying = false;

function freshState() {
  const room = structuredClone(CAMPAIGN[roomIndex]);
  const plan = solverPlan(room);
  return { room, thief: { x: 70, y: 360 }, seen: 0, alarm: 0, ring: 0,
           clock: "0:12", banner: "", caught: false, done: false,
           solverLine: `SOLVER LV${roomIndex + 1}/432 ✓ peak ${plan.peak}% · WAIT→THROW→CARRY→EXIT` };
}
let state = freshState();

addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key === "e" || e.key === "E") throwCoin();
  if (e.key === "f" || e.key === "F") { softShoes = true; money -= 40; }
  if (e.key === "1") finish(false);
  if (e.key === "2") finish(true);
  if (e.key === "n" || e.key === "N") { roomIndex = (roomIndex + 1) % 432; state = freshState(); }
  if (e.key === "r" || e.key === "R") state = freshState();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

function throwCoin() {
  money -= 15;
  const { radius, lureSeconds } = coinRing();
  const at = { x: Math.min(660, state.thief.x + 220), y: Math.max(50, state.thief.y - 160) };
  state.room.keepers = state.room.keepers.map((k) =>
    hearsRing(k, radius, at) ? { ...investigate(k, at), memorySeconds: lureSeconds } : k);
  state.banner = "COIN RINGS — THEY CHASE THE GHOST";
}

function finish(carry) {
  const nearExit = Math.hypot(state.thief.x - state.room.exitAt.x,
                              state.thief.y - state.room.exitAt.y) < 70;
  if (!nearExit || state.done) return;
  state.done = true;
  money += carry ? carryValue(state.caught) : bankValue();
  state.banner = carry ? `CARRIED THE SCORE — $${money}` : `BANKED UNSEEN — $${money}`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!state.done && !state.caught) step(dt);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}

function step(dt) {
  const sneaking = keys.has("shift");
  const dashing = keys.has(" ");
  const speed = dashing ? 300 : sneaking ? 80 : 165;
  let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
           (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
           (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  state.thief.x = Math.max(24, Math.min(664, state.thief.x + dx / len * speed * dt));
  state.thief.y = Math.max(24, Math.min(406, state.thief.y + dy / len * speed * dt));
  const surface = surfaceAt(state.room, state.thief.x, state.thief.y);
  const moving = dx !== 0 || dy !== 0;
  state.ring = moving ? ringRadius(surface, { sneaking, dashing, softShoes }) : 0;

  let seenNow = false;
  state.room.keepers = state.room.keepers.map((k) => {
    let next = tickMemory(k, dt);
    // patrol: slow turn toward the next waypoint, learnable timing
    next.facing = (next.facing + (360 / (k.turnSeconds * 4)) * dt) % 360;
    if (coneSees(next, state.thief)) {
      seenNow = true;
      const dist = Math.hypot(state.thief.x - next.x, state.thief.y - next.y);
      state.seen = Math.min(100, state.seen + seenGainPerSecond(dist) * dt);
      if (nearMiss(state.seen)) {
        next = { ...next, state: "WARY" };
        state.banner = `NEAR MISS — ${next.name} REMEMBERS: ${rememberDirection(next, state.thief)}?`;
      }
    } else if (hearsRing(next, state.ring, state.thief) && next.state === "PATROL") {
      next = investigate(next, state.thief); // chases where you were, not where you are
      state.banner = `${next.name} HEARD YOU — CHASES THE LAST SOUND`;
    }
    return next;
  });
  if (!seenNow) state.seen = coolSeen(state.seen, dt, surface === "carpet");
  state.alarm = Math.max(0, Math.min(100, state.seen * 0.8));
  if (state.seen >= 100) { state.caught = true; state.banner = "CAUGHT — CARRYING PAYS $0, LOSE ALL"; }
  if (Math.hypot(state.thief.x - state.room.scoreAt.x,
                 state.thief.y - state.room.scoreAt.y) < 40) carrying = true;
}
requestAnimationFrame(frame);
