# EVERY STEP RINGS

![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm81-20261218/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm81-20261218/reward.svg)

Entry for [best stealth game](https://make.fun/c/best-stealth-game-20261216-1200) on make.fun.

**MARBLE RINGS YOUR STEPS 190px — CARPET IS SILENT, AND KEEPERS CHASE
THE LAST SOUND THEY HEARD.** A top-down night archive: every step you
take draws a sound ring on the floor — marble **190px**, gravel
**260px**, glass 220px, cedar 150px, carpet and felt **silent**,
sneaking or soft shoes shrink the ring to **90px**, a dash rings
**300px** and every keeper hears it. Four named keepers patrol each
room with solid vision cones: MIRA (ear 6 tiles, forgets 6s), TOMAS
(turns 3.4s, forgets 9s), SABLE (ear 7 tiles, forgets 12s), ORIN
(ear 4 tiles, forgets 8s). Heard but not seen, a keeper investigates
the **last-heard ghost** — where you were, not where you are — then
searches, remembers a direction ("REMEMBERS: WEST?"), and forgets on
her timer. Near miss at SEEN 82%: break the cone, stand on carpet,
and SEEN cools **82% → 24% in 4s**.

Every quiet choice is priced in the NEXT MOVE rail: **bank $190
unseen**, throw a **coin −$15** (a false ghost for 4s), **soft shoes
−$40** (ring 190px → 90px), or **carry the score $460** past four
pairs of ears — caught carrying pays $0, lose all. A blind dash across
marble is negative-EV (**−$354**). A solver plans WAIT / THROW /
CARRY / EXIT per room and proves an unseen route in every room.

432 rooms (36 wings × 12 marble layouts) · 1,728 keepers · 1,296
medals · 24 surface kinds · bot proof 432/432 unseen, worst peak
≤32% (`node tools/verify.mjs`): carpet silent, marble ring 190px,
heard-not-seen ghost, memory forgets, bank/carry/coin/shoes priced.

Play: open `game/index.html`. WASD/arrows move, Shift sneak, Space
dash, E throw coin, F soft shoes, 1 bank, 2 carry score, N next
room, R retry.
