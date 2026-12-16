# BLINK: 90 differences, one lens that catches every lie

Two pictures, one is lying. The pair fills the frame: thick lime rings mark
every difference already found, several still hide in plain sight, and one
big counter says how many are left. Sweep the lens to see the other picture
inside the glass, then click the lie in either panel.

| Campaign | Count |
| --- | --- |
| Differences to find | 90 |
| Levels | 12 |
| Worlds (harbor, night market, pine cabin, desert oasis) | 4 |
| Possible mutations per world | 12 |
| Mirror finale levels | 3 |
| Stars to earn | 36 |

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/rangga-jakti/blink-spot-difference-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/rangga-jakti/blink-spot-difference-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An original browser spot-the-difference game. Two near-identical illustrated
scenes sit side by side, large enough to read at a glance. Each scene hides
twelve possible mutations (a flag changes colour, a gull vanishes, a deer
turns its head, a cloud crosses the sun) and every level deals a seeded
subset, growing from 5 differences to 10 as the clock shrinks. The last
three levels mirror the right picture. Finds ring both panels with a paired
lime marker, combos raise the score, mistakes cost a heart and five seconds,
and a hint drops a dashed diamond on one hiding place for eight seconds of
clock.

No libraries, no network, no external assets: hand-written JavaScript,
canvas rendering and synthesized WebAudio sounds.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|market|mirror|oasis-win`
stages the deterministic screenshot scenes used for the entry screenshots.

## Controls

- Mouse: move the lens, click either picture to mark a difference
- H: reveal a region, costs 8 seconds
- Arrow keys and Enter: keyboard reticle, Tab switches panel
- R: restart the level

## Tests

```
node playtest.js
```

Drives the real rules headlessly: all twelve levels dealt and cleared,
mirror hit mapping, hint cooldown, timeout and the cover staging.
