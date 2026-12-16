// SECOND core rules. Pure logic, shared by the browser game and playtest.js.
// One variable changed against BLINK v1: the cover and main screenshot are a
// clean side-by-side pair with thin markers and a big remaining counter, no
// lens covering the pictures. Mechanics stay frozen: 12 levels, 4 worlds,
// 5 to 10 differences, combo, hint, 3 hearts, timer, mirror finale.
(function (root) {
  "use strict";

  var WORLDS = ["harbor", "market", "cabin", "oasis"];
  var WORLD_NAMES = {
    harbor: "Harbor Dusk",
    market: "Night Market",
    cabin: "Pine Cabin",
    oasis: "Desert Oasis"
  };

  // Twelve possible mutations per world. Each names a drawn object and the
  // lie told about it in the right picture: recolour, vanish, move, flip,
  // grow, or appear. Coordinates are in panel space, 560 by 460.
  var MUTATIONS = {
    harbor: [
      ["flag", "recolour", 118, 92], ["gull", "vanish", 402, 74],
      ["sun", "move", 468, 96], ["sail", "recolour", 252, 210],
      ["lantern", "vanish", 84, 300], ["crate", "grow", 452, 352],
      ["rope", "move", 180, 368], ["window", "recolour", 330, 150],
      ["buoy", "flip", 500, 402], ["cloud", "move", 150, 58],
      ["mast", "vanish", 356, 190], ["cat", "appear", 96, 410]
    ],
    market: [
      ["awning", "recolour", 140, 120], ["lamp", "vanish", 420, 96],
      ["moon", "move", 492, 70], ["sign", "flip", 282, 150],
      ["melon", "grow", 104, 356], ["umbrella", "recolour", 452, 250],
      ["cat", "vanish", 210, 414], ["banner", "move", 340, 84],
      ["jar", "recolour", 500, 380], ["stool", "vanish", 160, 300],
      ["kite", "appear", 380, 60], ["wheel", "grow", 300, 398]
    ],
    cabin: [
      ["roof", "recolour", 280, 110], ["smoke", "vanish", 398, 66],
      ["deer", "flip", 120, 360], ["window", "recolour", 330, 240],
      ["pine", "grow", 84, 200], ["sled", "move", 452, 404],
      ["owl", "appear", 470, 150], ["door", "recolour", 238, 300],
      ["snowman", "vanish", 160, 410], ["star", "move", 90, 60],
      ["axe", "flip", 380, 340], ["lantern", "recolour", 500, 290]
    ],
    oasis: [
      ["palm", "flip", 110, 190], ["sun", "grow", 470, 84],
      ["camel", "vanish", 300, 356], ["tent", "recolour", 430, 300],
      ["jar", "move", 150, 404], ["bird", "appear", 360, 70],
      ["rug", "recolour", 240, 420], ["cactus", "grow", 510, 360],
      ["moon", "vanish", 80, 64], ["flag", "flip", 452, 210],
      ["well", "recolour", 190, 320], ["fox", "move", 420, 420]
    ]
  };

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function levelSpec(level) {
    // level 1..12. Differences grow 5 to 10, clock shrinks, last 3 mirror.
    var world = WORLDS[(level - 1) % 4];
    var count = Math.min(10, 4 + Math.ceil(level / 2) + (level > 8 ? 1 : 0));
    if (level === 1) count = 5;
    return {
      level: level,
      world: world,
      worldName: WORLD_NAMES[world],
      count: count,
      seconds: 150 - level * 6,
      mirror: level >= 10
    };
  }

  function dealLevel(level) {
    var spec = levelSpec(level);
    var pool = MUTATIONS[spec.world].slice();
    var rand = rng(20261216 + level * 7919);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var diffs = pool.slice(0, spec.count).map(function (m, idx) {
      return { id: idx, object: m[0], kind: m[1], x: m[2], y: m[3], found: false };
    });
    return {
      spec: spec,
      diffs: diffs,
      found: 0,
      hearts: 3,
      score: 0,
      combo: 0,
      bestCombo: 0,
      timeLeft: spec.seconds,
      hintUntil: 0,
      hintId: -1,
      state: "playing"
    };
  }

  function remaining(game) {
    return game.diffs.length - game.found;
  }

  // Click in panel space. side is "left" or "right"; mirror levels flip x
  // on the right panel before matching.
  function click(game, side, x, y) {
    if (game.state !== "playing") return { result: "over" };
    var px = x;
    if (side === "right" && game.spec.mirror) px = 560 - x;
    for (var i = 0; i < game.diffs.length; i++) {
      var d = game.diffs[i];
      if (d.found) continue;
      var dx = px - d.x, dy = y - d.y;
      if (dx * dx + dy * dy <= 42 * 42) {
        d.found = true;
        game.found += 1;
        game.combo += 1;
        game.bestCombo = Math.max(game.bestCombo, game.combo);
        var gained = 100 + (game.combo - 1) * 25;
        game.score += gained;
        if (game.found === game.diffs.length) {
          game.state = "won";
          game.score += Math.ceil(game.timeLeft) * 5 + game.hearts * 150;
        }
        return { result: "found", id: d.id, gained: gained, combo: game.combo };
      }
    }
    game.combo = 0;
    game.hearts -= 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    if (game.hearts <= 0 || game.timeLeft <= 0) game.state = "lost";
    return { result: "miss", hearts: game.hearts };
  }

  function hint(game, now) {
    if (game.state !== "playing") return null;
    if (now < game.hintUntil) return null;
    var open = game.diffs.filter(function (d) { return !d.found; });
    if (!open.length) return null;
    var pick = open[0];
    game.hintId = pick.id;
    game.hintUntil = now + 4000;
    game.timeLeft = Math.max(0, game.timeLeft - 8);
    if (game.timeLeft <= 0) game.state = "lost";
    return pick;
  }

  function tick(game, dt) {
    if (game.state !== "playing") return game.state;
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.state = "lost";
    }
    return game.state;
  }

  function stars(game) {
    if (game.state !== "won") return 0;
    if (game.hearts === 3 && game.timeLeft > game.spec.seconds * 0.35) return 3;
    if (game.hearts >= 2) return 2;
    return 1;
  }

  var api = {
    WORLDS: WORLDS, WORLD_NAMES: WORLD_NAMES, MUTATIONS: MUTATIONS,
    levelSpec: levelSpec, dealLevel: dealLevel, remaining: remaining,
    click: click, hint: hint, tick: tick, stars: stars
  };
  root.SECOND = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
