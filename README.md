# World's Worst Guard Dog: The Snack Heist

[![make.fun](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a?utm_source=github&utm_medium=readme&utm_campaign=entry) [![Rank](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/Auuuaa/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a-entry/rank.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a?utm_source=github&utm_medium=readme&utm_campaign=rank) [![Reward](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/Auuuaa/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a-entry/reward.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a?utm_source=github&utm_medium=readme&utm_campaign=reward)

A single original, completely wordless cartoon image, drawn entirely in code.

It is the middle of the night in a warm kitchen — crescent moon in the window,
a clock creeping toward three, the fridge hanging open. The guard dog, a big
golden goofball wearing a red collar with a shiny star badge, is not guarding
anything. He is standing on his hind legs, tail wagging so hard it blurs,
tongue out, eyes shining straight at the viewer with pure dopey pride —
because he is *helping*. His front paws are boosting a tiny raccoon up to the
counter, where the raccoon, headlamp blazing and bandit mask on, has one arm
plunged into the cookie jar, a stack of cookies hugged to its chest, and
another cookie already in its mouth. Cookies spill everywhere, a paw-print
trail crosses the floor, and the guard bowl lies knocked over in the corner,
completely forgotten.

No captions, no speech bubbles, no labels, no lettering anywhere — the joke is
all in the faces and the pose.

## How it works

`main.ts` (Node 22, zero dependencies, no network) paints the scene
programmatically into a 1024×1024 RGB pixel buffer using hand-written helpers
(ellipses, thick lines, polygons, arcs, stars) with bold cartoon outlines and
flat colours, then encodes the PNG itself with `node:zlib` deflate, a CRC32
implementation, and manual PNG chunk assembly.

The image is written to `$MAKEFUN_OUTPUT_DIR/entry.png`, falling back to
`/output/entry.png`, then to `entry.png` beside the script.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

This produces `entry.png` (1024×1024 PNG, well under 1 MiB).
