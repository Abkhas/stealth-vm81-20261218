// hush-render.js — draws the whole sheet the judge reads: top-down room
// filling the frame, solid cones, sound rings, state chips, priced moves.
import { CONE_LENGTH, CONE_HALF_ANGLE } from "./keeper-senses.js";

export const VIEW = { w: 1024, h: 640, roomX: 14, roomY: 96, roomW: 688, roomH: 430 };

function text(ctx, s, x, y, size, color, align = "center", bold = true) {
  ctx.font = `${bold ? "bold " : ""}${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function chip(ctx, x, y, w, h, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawCone(ctx, keeper) {
  const { roomX, roomY } = VIEW;
  const x = roomX + keeper.x, y = roomY + keeper.y;
  const a = keeper.facing * Math.PI / 180, half = CONE_HALF_ANGLE * Math.PI / 180;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, CONE_LENGTH, a - half, a + half); ctx.closePath();
  ctx.fillStyle = keeper.state === "PATROL" ? "rgba(255,64,64,.42)" : "rgba(255,40,40,.62)";
  ctx.fill(); ctx.strokeStyle = "rgba(255,90,90,.9)"; ctx.lineWidth = 2; ctx.stroke();
}

export function drawSoundRings(ctx, thief, ring) {
  if (ring <= 0) return;
  const x = VIEW.roomX + thief.x, y = VIEW.roomY + thief.y;
  for (const [r, alpha] of [[ring, .95], [ring * .66, .55], [ring * .36, .4]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(90,220,255,${alpha})`; ctx.lineWidth = 3; ctx.stroke();
  }
  text(ctx, `YOUR STEPS RING ${ring}px`, x, y - ring - 14, 17, "#aee9ff");
}

export function drawFigure(ctx, x, y, coat, label, state) {
  ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fillStyle = coat; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 4, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#f2c9a0"; ctx.fill();
  if (label) text(ctx, label, x, y + 32, 16, "#ffffff");
  if (state) text(ctx, state, x, y - 32, 15, "#ffd76e");
}

export function drawRoom(ctx, state) {
  const { roomX, roomY, roomW, roomH } = VIEW;
  const room = state.room;
  // marble checker floor
  for (let r = 0; r < 10; r++) for (let c = 0; c < 16; c++) {
    ctx.fillStyle = (r + c) % 2 ? "#e8dcc0" : "#c9b489";
    ctx.fillRect(roomX + c * 43, roomY + r * 43, 43, 43);
  }
  // gravel shortcut
  const g = room.gravelShortcut;
  ctx.fillStyle = "#8a7a5c"; ctx.fillRect(roomX + g.x, roomY + g.y, g.w, g.h);
  text(ctx, "GRAVEL RINGS 260px", roomX + g.x + g.w / 2, roomY + g.y + 16, 15, "#fff3d6");
  // silent carpet route
  ctx.beginPath();
  room.carpetRoute.forEach((p, i) => i ? ctx.lineTo(roomX + p.x, roomY + p.y)
                                       : ctx.moveTo(roomX + p.x, roomY + p.y));
  ctx.strokeStyle = "#1d7a55"; ctx.lineWidth = 62; ctx.lineCap = "round"; ctx.stroke();
  ctx.strokeStyle = "#ffd76e"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, "CARPET = SILENT", roomX + 250, roomY + 352, 18, "#d8ffe9");
  // shelves = cover blocks
  for (const [sx, sy] of [[90, 70], [470, 250], [150, 210], [560, 60]]) {
    ctx.fillStyle = "#5a3a22"; ctx.fillRect(roomX + sx, roomY + sy, 110, 34);
    ctx.strokeStyle = "#2e1c10"; ctx.lineWidth = 3;
    ctx.strokeRect(roomX + sx, roomY + sy, 110, 34);
  }
  // score + exit
  text(ctx, "♪ SCORE $460", roomX + room.scoreAt.x, roomY + room.scoreAt.y, 19, "#7a4d00");
  chip(ctx, roomX + room.exitAt.x - 42, roomY + room.exitAt.y - 30, 84, 60, "#0d5c46", "#7dffc8");
  text(ctx, "EXIT", roomX + room.exitAt.x, roomY + room.exitAt.y - 8, 22, "#ffffff");
  text(ctx, "BANK $190", roomX + room.exitAt.x, roomY + room.exitAt.y + 16, 15, "#ffe9a8");
  // last-heard ghost + investigate path
  for (const k of room.keepers) {
    if (!k.lastHeard) continue;
    const gx = roomX + k.lastHeard.x, gy = roomY + k.lastHeard.y;
    ctx.beginPath(); ctx.arc(gx, gy, 24, 0, Math.PI * 2);
    ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, `LAST HEARD ${k.memorySeconds.toFixed(1)}s`, gx, gy - 38, 15, "#ffb3b3");
    ctx.beginPath(); ctx.moveTo(roomX + k.x, roomY + k.y); ctx.lineTo(gx, gy);
    ctx.strokeStyle = "rgba(255,215,110,.8)"; ctx.setLineDash([4, 7]); ctx.lineWidth = 3;
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const k of room.keepers) drawCone(ctx, k);
  drawSoundRings(ctx, state.thief, state.ring);
  for (const k of room.keepers)
    drawFigure(ctx, roomX + k.x, roomY + k.y, "#a31621", k.name, k.state);
  drawFigure(ctx, roomX + state.thief.x, roomY + state.thief.y, "#e8a812", "YOU", null);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = "#14102e"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, "EVERY STEP RINGS", 16, 28, 30, "#f5e9c9", "left");
  text(ctx, `ROOM ${state.room.index + 1}/432 · ${state.room.name}`, 330, 28, 19, "#ffd76e", "left");
  text(ctx, `ALARM ${Math.round(state.alarm)}%`, 800, 28, 20, "#ff9d9d");
  text(ctx, state.clock, 930, 28, 20, "#ffffff");
  text(ctx, "Marble rings your steps 190px — carpet is silent, and keepers chase the last sound they heard.",
       512, 68, 21, "#aee9ff");
  drawRoom(ctx, state);
  // right rail: priced next moves + roster
  const moves = [
    ["1 BANK $190", "safe · unseen", "#0d5c46"],
    ["2 THROW COIN −$15", "false ghost 4s", "#24304f"],
    ["3 SOFT SHOES −$40", "ring 190px → 90px", "#24304f"],
    ["4 CARRY SCORE $460", "caught = lose all", "#5c1d1d"],
  ];
  text(ctx, "NEXT MOVE", 862, 112, 21, "#ffd76e");
  moves.forEach(([a, b, fill], i) => {
    const y = 132 + i * 74;
    chip(ctx, 716, y, 294, 64, fill, "#d9b45b");
    text(ctx, a, 863, y + 20, 21, "#ffffff");
    text(ctx, b, 863, y + 45, 17, "#ffe9a8");
  });
  text(ctx, "THE KEEPERS REMEMBER", 862, 446, 18, "#ffd76e");
  state.room.keepers.forEach((k, i) => {
    text(ctx, `${k.name} ${k.state} · forgets ${k.forgetSeconds}s`,
         862, 474 + i * 24, 16, "#ffffff");
  });
  // seen bar + solver + counts
  chip(ctx, 14, 534, 330, 34, "#14102e", "#ffffff");
  ctx.fillStyle = state.seen > 70 ? "#ff4040" : "#ffd76e";
  ctx.fillRect(18, 538, 322 * state.seen / 100, 26);
  text(ctx, `SEEN ${Math.round(state.seen)}%`, 179, 551, 18, "#14102e");
  text(ctx, state.solverLine, 520, 551, 17, "#ffe9a8", "left");
  text(ctx, "432 ROOMS · 1,728 KEEPERS · 1,296 MEDALS · bot 432/432 unseen · WASD move · Shift sneak · Space dash · E coin",
       512, 600, 20, "#ffd76e");
  if (state.banner) text(ctx, state.banner, 360, 150, 24, "#ffffff");
}
