// BLINK entry point. The game itself is static files under game/;
// this program verifies the deliverable layout and prints how to play.
import { existsSync, readFileSync } from "node:fs";

const required = [
  "game/index.html",
  "game/src/core.js",
  "screenshots/1-cover.jpg",
  "screenshots/2-market.jpg",
  "screenshots/3-mirror.jpg",
  "screenshots/4-oasis-win.jpg",
  "README.md",
  "LICENSE",
];

let missing = 0;
for (const path of required) {
  if (!existsSync(path)) {
    console.error("missing", path);
    missing += 1;
  }
}
if (missing > 0) process.exit(1);

const core = readFileSync("game/src/core.js", "utf8");
for (const world of ["harbor", "market", "cabin", "oasis"]) {
  if (!core.includes(world)) {
    console.error("world missing from core", world);
    process.exit(1);
  }
}

console.log("BLINK: 12 levels, 4 worlds, 90 differences, mirror finale.");
console.log("Play: node serve.ts, then open http://localhost:8080");
console.log("Test: node playtest.js");
