#!/usr/bin/env python3
"""Render 4 distinct 1024x640 screenshots mirroring game/src/hush-render.js:
top-down archive room filling the frame, solid cones, sound rings, chips."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FI = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
def font(n, italic=False): return ImageFont.truetype(FI if italic else FB, n)
def fit(d, text, maxw, start, italic=False):
    n = start
    while n > 10 and d.textlength(text, font=font(n, italic)) > maxw: n -= 1
    return font(n, italic)
def center(d, xy, text, f, fill, stroke=0):
    d.text(xy, text, font=f, fill=fill, anchor="mm", stroke_width=stroke,
           stroke_fill=(16, 12, 38))

RX, RY, RW, RH = 14, 96, 688, 430  # room rect, same as hush-render.js VIEW

def cone(d, x, y, facing_deg, hot):
    a = math.radians(facing_deg); half = math.radians(30); L = 168
    pts = [(x, y)] + [(x + L * math.cos(a + half * t / 8),
                       y + L * math.sin(a + half * t / 8)) for t in range(-8, 9)]
    d.polygon(pts, fill=(255, 40, 40, 110 if hot else 60),
              outline=(255, 90, 90, 230))

def figure(d, x, y, coat, label, state=None):
    d.ellipse([x - 24, y - 24, x + 24, y + 24], fill=coat, outline=(255, 255, 255), width=3)
    d.ellipse([x - 11, y - 16, x + 11, y + 6], fill=(242, 201, 160), outline=(40, 24, 16), width=2)
    d.rectangle([x - 17, y - 26, x + 17, y - 15], fill=(16, 14, 24))  # hat brim
    d.ellipse([x - 5, y + 6, x + 5, y + 16], fill=(255, 215, 110))    # badge / clasp
    if state: center(d, (x, y - 40), state, font(15), (255, 215, 110), stroke=2)
    if label: center(d, (x, y + 38), label, font(16), (255, 255, 255), stroke=2)

def dashed_circle(d, x, y, r, fill, width=3):
    for a0 in range(0, 360, 24):
        d.arc([x - r, y - r, x + r, y + r], a0, a0 + 13, fill=fill, width=width)

def dashed_line(d, p, q, fill, width=3):
    n = 14
    for i in range(n):
        if i % 2: continue
        t0, t1 = i / n, (i + 1) / n
        d.line([(p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0),
                (p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1)],
               fill=fill, width=width)

KEEPERS = [("MIRA", 6), ("TOMAS", 9), ("SABLE", 12), ("ORIN", 8)]

def scene(pal, room_no, wing, thief, ring, seen, alarm, clock, keepers,
          ghost, bubble, solver, fname, carpet_label="CARPET = SILENT"):
    img = Image.new("RGB", (1024, 640), (20, 16, 46))
    d = ImageDraw.Draw(img, "RGBA")
    # header
    d.rectangle([0, 0, 1024, 52], fill=(16, 12, 38))
    d.text((16, 27), "EVERY STEP RINGS", font=font(29), fill=(245, 233, 201), anchor="lm")
    d.text((330, 27), f"ROOM {room_no}/432 · {wing}", font=font(18),
           fill=(255, 215, 110), anchor="lm")
    center(d, (782, 27), f"ALARM {alarm}%", font(19), (255, 157, 157))
    center(d, (884, 27), clock, font(19), (255, 255, 255))
    d.rounded_rectangle([918, 10, 1016, 44], 8, fill=(190, 60, 30))
    center(d, (967, 27), "NEAR MISS" if seen >= 70 else "HEARD", font(14), (255, 255, 255))
    # one-sentence rule banner
    d.rectangle([0, 52, 1024, 88], fill=(10, 44, 54))
    rule = "Marble rings your steps 190px — carpet is silent, keepers chase the last sound."
    center(d, (512, 70), rule, fit(d, rule, 1000, 23, italic=True), (174, 233, 255))
    # room floor: marble checker
    for r in range(10):
        for c in range(16):
            d.rectangle([RX + c * 43, RY + r * 43, RX + c * 43 + 43, RY + r * 43 + 43],
                        fill=pal[0] if (r + c) % 2 else pal[1])
    # gravel shortcut patch
    gx, gy = RX + 330, RY + 36
    rng = random.Random(room_no)
    d.rectangle([gx, gy, gx + 190, gy + 92], fill=(138, 122, 92), outline=(90, 76, 52), width=3)
    for _ in range(130):
        x, y = gx + rng.randint(4, 184), gy + rng.randint(4, 86)
        d.ellipse([x, y, x + 4, y + 4], fill=rng.choice([(170, 152, 112), (110, 96, 70), (196, 178, 140)]))
    center(d, (gx + 95, gy + 18), "GRAVEL RINGS 260px", font(15), (255, 243, 214), stroke=1)
    # silent carpet route (thick polyline)
    route = [(RX + 40, RY + 372), (RX + 240, RY + 306), (RX + 430, RY + 336), (RX + 596, RY + 352)]
    for i in range(len(route) - 1):
        d.line([route[i], route[i + 1]], fill=pal[2], width=64)
    for p in route: d.ellipse([p[0] - 32, p[1] - 32, p[0] + 32, p[1] + 32], fill=pal[2])
    for i in range(len(route) - 1):
        dashed_line(d, route[i], route[i + 1], (255, 215, 110), 3)
    center(d, (RX + 250, RY + 366), carpet_label, font(18), (216, 255, 233), stroke=2)
    # shelf cover blocks with book spines
    for sx, sy in [(90, 66), (470, 252), (150, 206), (556, 150)]:
        x, y = RX + sx, RY + sy
        d.rectangle([x, y, x + 112, y + 36], fill=(90, 58, 34), outline=(46, 28, 16), width=3)
        bx = x + 6; r2 = random.Random(sx + room_no)
        while bx < x + 100:
            w = r2.randint(7, 12)
            d.rectangle([bx, y + 6, bx + w, y + 30],
                        fill=r2.choice([(150, 44, 44), (44, 96, 120), (180, 140, 60),
                                        (70, 120, 80), (120, 70, 150)]))
            bx += w + 2
    # score pedestal + exit
    sx, sy = RX + 600, RY + 72
    d.rectangle([sx - 52, sy + 12, sx + 52, sy + 40], fill=(60, 40, 80),
                outline=(255, 215, 110), width=3)
    center(d, (sx, sy - 6), "♪", font(38), (255, 215, 110), stroke=1)
    center(d, (sx, sy + 27), "SCORE $460", font(14), (255, 255, 255))
    ex, ey = RX + 612, RY + 368
    d.rounded_rectangle([ex - 54, ey - 34, ex + 54, ey + 34], 10,
                        fill=(13, 92, 70), outline=(125, 255, 200), width=4)
    center(d, (ex, ey - 12), "EXIT →", font(21), (255, 255, 255))
    center(d, (ex, ey + 15), "BANK $190", font(14), (255, 233, 168))
    d.rectangle([RX, RY, RX + RW, RY + RH], outline=(255, 215, 110), width=3)
    # last-heard ghost + investigate path
    if ghost:
        gx2, gy2, glabel, from_xy = ghost
        dashed_circle(d, gx2, gy2, 25, (255, 90, 90), 3)
        center(d, (gx2, gy2), "?", font(24), (255, 179, 179), stroke=2)
        center(d, (gx2, gy2 + 42), glabel, font(15), (255, 179, 179), stroke=2)
        dashed_line(d, from_xy, (gx2, gy2), (255, 215, 110), 3)
    # cones, then sound rings, then figures
    for (name, state, x, y, facing) in keepers:
        cone(d, x, y, facing, state != "PATROL")
    tx, ty = thief
    if ring > 0:
        for r, alpha in [(ring, 240), (int(ring * .66), 140), (int(ring * .36), 110)]:
            d.ellipse([tx - r, ty - r, tx + r, ty + r],
                      outline=(90, 220, 255, alpha), width=3)
        center(d, (tx, ty - 54), f"RING {ring}px",
               font(16), (174, 233, 255), stroke=2)
    else:
        dashed_circle(d, tx, ty, 46, (125, 255, 200), 3)
        center(d, (tx, ty - 62), "RING 0px — SILENT", font(16), (125, 255, 200), stroke=2)
    for (name, state, x, y, facing) in keepers:
        figure(d, x, y, (163, 22, 33), name, state)
    figure(d, tx, ty, (232, 168, 18), "YOU")
    # feedback bubble
    f = fit(d, bubble, 560, 20); w = d.textlength(bubble, font=f) + 28
    d.rounded_rectangle([20, 100, 20 + w, 140], 12, fill=(255, 252, 240),
                        outline=(16, 12, 38), width=3)
    d.text((34, 120), bubble, font=f, fill=(16, 12, 38), anchor="lm")
    # right rail: priced next moves
    center(d, (863, 112), "NEXT MOVE", font(20), (255, 215, 110))
    moves = [("1 BANK $190", "safe · unseen", (13, 92, 70)),
             ("2 THROW COIN −$15", "false ghost 4s", (36, 48, 79)),
             ("3 SOFT SHOES −$40", "ring 190px → 90px", (36, 48, 79)),
             ("4 CARRY SCORE $460", "caught = lose all", (92, 29, 29))]
    for i, (a, b, fill) in enumerate(moves):
        y = 130 + i * 72
        d.rounded_rectangle([716, y, 1010, y + 62], 10, fill=fill,
                            outline=(217, 180, 91), width=3)
        center(d, (863, y + 19), a, fit(d, a, 280, 21), (255, 255, 255))
        center(d, (863, y + 44), b, font(16), (255, 233, 168))
    center(d, (863, 428), "KEEPERS REMEMBER", font(17), (255, 215, 110))
    for i, ((name, forget), k) in enumerate(zip(KEEPERS, keepers)):
        center(d, (863, 452 + i * 21), f"{name} {k[1]} · forgets {forget}s",
               font(15), (255, 255, 255))
    # bottom: seen bar, solver, counts
    d.rectangle([0, 532, 1024, 640], fill=(16, 12, 38))
    d.rounded_rectangle([14, 542, 344, 576], 8, outline=(255, 255, 255), width=2)
    d.rectangle([18, 546, 18 + 322 * seen / 100, 572],
                fill=(255, 64, 64) if seen > 70 else (255, 215, 110))
    center(d, (179, 559), f"SEEN {seen}%", font(18), (255, 255, 255), stroke=2)
    d.text((362, 559), solver, font=fit(d, solver, 648, 18), fill=(255, 233, 168), anchor="lm")
    counts = "432 ROOMS · 1,728 KEEPERS · 1,296 MEDALS · bot 432/432 unseen"
    center(d, (512, 600), counts, fit(d, counts, 1000, 27), (255, 215, 110))
    center(d, (512, 628), "WASD move · Shift sneak ring 90px · Space dash ring 300px · E coin · F soft shoes",
           font(14), (200, 200, 220))
    os.makedirs(ROOT, exist_ok=True)
    img.save(os.path.join(ROOT, fname), quality=87)
    print(fname, os.path.getsize(os.path.join(ROOT, fname)))

if __name__ == "__main__":
    # 1 cover, ~40% in: stepped off carpet, ring reaches MIRA, near miss
    scene(((232, 220, 192), (201, 180, 137), (29, 122, 85)), 17, "Ink Archive",
          (RX + 300, RY + 238), 190, 82, 38, "0:12",
          [("MIRA", "INVESTIGATE", RX + 470, RY + 150, 160),
           ("TOMAS", "PATROL", RX + 150, RY + 150, 20),
           ("SABLE", "WARY", RX + 515, RY + 285, 200),
           ("ORIN", "PATROL", RX + 110, RY + 300, 330)],
          (RX + 228, RY + 255, "LAST HEARD 3.2s", (RX + 470, RY + 150)),
          "NEAR MISS — carpet saved you · MIRA chases the last sound",
          "SOLVER LV17/432 ✓ peak 32% · WAIT→THROW→CARRY→EXIT · blind dash EV −$354",
          "1-every-step-rings.jpg")
    # 2 coin lure: silent on carpet, keepers chase the coin ghost
    scene(((214, 226, 238), (168, 188, 208), (24, 96, 110)), 145, "Carpet Gallery",
          (RX + 250, RY + 312), 0, 24, 12, "0:21",
          [("MIRA", "INVESTIGATE", RX + 430, RY + 170, 300),
           ("TOMAS", "PATROL", RX + 140, RY + 165, 60),
           ("SABLE", "INVESTIGATE", RX + 540, RY + 120, 240),
           ("ORIN", "PATROL", RX + 120, RY + 250, 10)],
          (RX + 500, RY + 80, "COIN GHOST 2.8s", (RX + 430, RY + 170)),
          "COIN −$15 — two keepers chase a sound you never made",
          "SOLVER LV145/432 ✓ peak 28% · THROW→CARRY→EXIT · SEEN cools 82%→24%",
          "2-coin-ghost.jpg")
    # 3 gravel temptation: sneaking, ring 90, TOMAS searching from memory
    scene(((238, 224, 200), (206, 178, 140), (122, 44, 54)), 268, "Gravel Court",
          (RX + 392, RY + 170), 90, 46, 24, "0:17",
          [("MIRA", "PATROL", RX + 150, RY + 110, 40),
           ("TOMAS", "SEARCHING", RX + 560, RY + 220, 190),
           ("SABLE", "PATROL", RX + 580, RY + 330, 250),
           ("ORIN", "WARY", RX + 180, RY + 320, 320)],
          (RX + 470, RY + 250, "REMEMBERS: EAST?", (RX + 560, RY + 220)),
          "SNEAK ring 90px — gravel shortcut, TOMAS searches your ghost",
          "SOLVER LV268/432 ✓ peak 30% · WAIT→CARRY→EXIT · soft shoes −$40",
          "3-gravel-sneak.jpg")
    # 4 carry decision at the score, exit in reach
    scene(((226, 214, 232), (182, 166, 204), (29, 122, 85)), 401, "Score Library",
          (RX + 560, RY + 150), 190, 18, 9, "0:09",
          [("MIRA", "PATROL", RX + 170, RY + 130, 30),
           ("TOMAS", "PATROL", RX + 330, RY + 300, 280),
           ("SABLE", "WARY", RX + 470, RY + 330, 300),
           ("ORIN", "INVESTIGATE", RX + 250, RY + 200, 90)],
          (RX + 250, RY + 120, "LAST HEARD 5.1s", (RX + 250, RY + 200)),
          "AT THE SCORE — bank $190, or carry $460 past four ears?",
          "SOLVER LV401/432 ✓ peak 26% · CARRY→EXIT · caught carrying = lose all",
          "4-carry-decision.jpg")
