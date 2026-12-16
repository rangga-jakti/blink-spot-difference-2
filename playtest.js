// Headless playtest: drives the real core rules for all 12 levels.
"use strict";
const SECOND = require("./game/src/core.js");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass += 1; } else { fail += 1; console.log("FAIL", name); }
}

for (let level = 1; level <= 12; level++) {
  const game = SECOND.dealLevel(level);
  check("level " + level + " count", game.diffs.length === game.spec.count);
  check("level " + level + " count range", game.spec.count >= 5 && game.spec.count <= 10);
  check("level " + level + " unique objects",
    new Set(game.diffs.map(d => d.object)).size === game.diffs.length);
  check("level " + level + " mirror flag", game.spec.mirror === (level >= 10));
  // Clear it by clicking every difference on the right panel.
  for (const d of game.diffs.slice()) {
    const x = game.spec.mirror ? 560 - d.x : d.x;
    const res = SECOND.click(game, "right", x, d.y);
    check("level " + level + " find " + d.object, res.result === "found");
  }
  check("level " + level + " won", game.state === "won");
  check("level " + level + " remaining 0", SECOND.remaining(game) === 0);
  check("level " + level + " stars", SECOND.stars(game) >= 1);
}

// Cover staging: level 6 deals 7, four found leaves exactly 3.
const cover = SECOND.dealLevel(6);
check("cover world market", cover.spec.world === "market");
check("cover count 7", cover.diffs.length === 7);

// Misses cost a heart and five seconds; three misses lose.
const g2 = SECOND.dealLevel(1);
const t0 = g2.timeLeft;
check("miss result", SECOND.click(g2, "left", 4, 456).result === "miss");
check("miss heart", g2.hearts === 2);
check("miss time", Math.abs(g2.timeLeft - (t0 - 5)) < 0.001);
SECOND.click(g2, "left", 4, 456);
SECOND.click(g2, "left", 4, 456);
check("three misses lose", g2.state === "lost");

// Hint reveals an unfound difference, costs 8s, respects cooldown.
const g3 = SECOND.dealLevel(2);
const hinted = SECOND.hint(g3, 1000);
check("hint picks open diff", hinted && !hinted.found);
check("hint cooldown", SECOND.hint(g3, 2000) === null);
check("hint after cooldown", SECOND.hint(g3, 6000) !== null);

// Timer expiry loses; combo grows score.
const g4 = SECOND.dealLevel(3);
SECOND.tick(g4, g4.spec.seconds + 1);
check("timeout loses", g4.state === "lost");
const g5 = SECOND.dealLevel(4);
const first = SECOND.click(g5, "left", g5.diffs[0].x, g5.diffs[0].y);
const second = SECOND.click(g5, "left", g5.diffs[1].x, g5.diffs[1].y);
check("combo score grows", second.gained > first.gained && g5.combo === 2);

// Every world has twelve mutations with panel-space coordinates.
for (const world of SECOND.WORLDS) {
  check(world + " mutations", SECOND.MUTATIONS[world].length === 12);
  for (const m of SECOND.MUTATIONS[world]) {
    check(world + " " + m[0] + " in panel", m[2] >= 0 && m[2] <= 560 && m[3] >= 0 && m[3] <= 460);
  }
}

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
