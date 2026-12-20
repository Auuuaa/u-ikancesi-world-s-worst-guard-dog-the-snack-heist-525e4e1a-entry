// World's Worst Guard Dog: The Snack Heist
// A wordless cartoon drawn pixel-by-pixel and encoded as PNG with no dependencies.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

type C = readonly [number, number, number];
const INK: C = [58, 36, 28];
const WALL: C = [250, 222, 178];
const WALL2: C = [244, 203, 150];
const FLOOR: C = [176, 112, 72];
const FLOOR2: C = [154, 92, 58];
const NIGHT: C = [28, 42, 92];
const MOON: C = [255, 238, 170];
const COUNTER: C = [255, 248, 232];
const CABINET: C = [72, 148, 146];
const CABINET2: C = [54, 124, 124];
const GOLD: C = [240, 174, 76];
const GOLD2: C = [214, 138, 48];
const CREAM: C = [255, 238, 204];
const PINK: C = [244, 128, 148];
const RED: C = [206, 52, 58];
const GREY: C = [138, 144, 156];
const GREY2: C = [96, 102, 116];
const DARKGREY: C = [52, 56, 68];
const WHITE: C = [255, 255, 255];
const COOKIE: C = [206, 142, 78];
const CHOCO: C = [92, 52, 32];
const TEAL: C = [44, 166, 172];
const YELLOW: C = [255, 205, 64];

function set(x: number, y: number, c: C, a = 1): void {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  if (a >= 1) { px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; }
  else {
    px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
    px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
    px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
  }
}

function fillRect(x: number, y: number, w: number, h: number, c: C, a = 1): void {
  for (let j = Math.floor(y); j < y + h; j++)
    for (let i = Math.floor(x); i < x + w; i++) set(i, j, c, a);
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: C, a = 1): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c, a);
    }
}

function fillCircle(cx: number, cy: number, r: number, c: C, a = 1): void {
  fillEllipse(cx, cy, r, r, c, a);
}

function outlineEllipse(cx: number, cy: number, rx: number, ry: number, t: number, c: C, a = 1): void {
  const innerRx = Math.max(1, rx - t), innerRy = Math.max(1, ry - t);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const outer = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      const inner = ((x - cx) / innerRx) ** 2 + ((y - cy) / innerRy) ** 2;
      if (outer <= 1 && inner > 1) set(x, y, c, a);
    }
}

function heart(cx: number, cy: number, s: number, c: C): void {
  fillCircle(cx - s * 0.42, cy - s * 0.28, s * 0.48, c);
  fillCircle(cx + s * 0.42, cy - s * 0.28, s * 0.48, c);
  polygon([[cx - s * 0.86, cy - s * 0.05], [cx + s * 0.86, cy - s * 0.05], [cx, cy + s]], c);
}

// Ellipse with a bold cartoon outline: dark shell, coloured core.
function blob(cx: number, cy: number, rx: number, ry: number, c: C, t = 7): void {
  fillEllipse(cx, cy, rx, ry, INK);
  fillEllipse(cx, cy, rx - t, ry - t, c);
}

function thickLine(x1: number, y1: number, x2: number, y2: number, w: number, c: C, a = 1): void {
  const d = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(1, Math.ceil(d / 2));
  for (let s = 0; s <= steps; s++)
    fillCircle(x1 + (x2 - x1) * (s / steps), y1 + (y2 - y1) * (s / steps), w / 2, c, a);
}

// Outlined limb: ink under-stroke, colour on top.
function limb(x1: number, y1: number, x2: number, y2: number, w: number, c: C): void {
  thickLine(x1, y1, x2, y2, w + 14, INK);
  thickLine(x1, y1, x2, y2, w, c);
}

function polygon(pts: ReadonlyArray<readonly [number, number]>, c: C, a = 1): void {
  let minY = H, maxY = 0;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = Math.floor(minY); y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y))
        xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) set(x, y, c, a);
  }
}

function polyOutline(pts: ReadonlyArray<readonly [number, number]>, w: number, c: C): void {
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    thickLine(x1, y1, x2, y2, w, c);
  }
}

function arc(cx: number, cy: number, r: number, a1: number, a2: number, w: number, c: C): void {
  const steps = 60;
  let prev: [number, number] | null = null;
  for (let s = 0; s <= steps; s++) {
    const t = a1 + (a2 - a1) * (s / steps);
    const p: [number, number] = [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    if (prev) thickLine(prev[0], prev[1], p[0], p[1], w, c);
    prev = p;
  }
}

function star(cx: number, cy: number, r: number, c: C): void {
  const pts: Array<readonly [number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)] as const);
  }
  polygon(pts, c);
  polyOutline(pts, 5, INK);
}

function cookie(cx: number, cy: number, r: number): void {
  blob(cx, cy, r, r * 0.92, COOKIE, 5);
  const chips: Array<readonly [number, number]> = [
    [-0.4, -0.3], [0.25, -0.45], [0.45, 0.2], [-0.15, 0.35], [0.05, -0.05], [-0.55, 0.25],
  ];
  for (const [dx, dy] of chips) fillCircle(cx + dx * r, cy + dy * r, Math.max(3, r * 0.14), CHOCO);
}

function sparkle(cx: number, cy: number, r: number, c: C): void {
  polygon([[cx, cy - r], [cx + r * 0.22, cy - r * 0.22], [cx + r, cy], [cx + r * 0.22, cy + r * 0.22],
    [cx, cy + r], [cx - r * 0.22, cy + r * 0.22], [cx - r, cy], [cx - r * 0.22, cy - r * 0.22]], c);
}

// ---------------------------------------------------------------- kitchen
function drawKitchen(): void {
  fillRect(0, 0, W, 800, WALL);
  // subtle wallpaper stripes
  for (let x = 24; x < W; x += 72) fillRect(x, 0, 26, 800, WALL2, 0.45);
  // floor
  fillRect(0, 800, W, 224, FLOOR);
  for (let i = 0; i < 7; i++) thickLine(0, 828 + i * 30, W, 812 + i * 30, 5, FLOOR2);
  for (let x = 60; x < W; x += 170) thickLine(x, 800, x - 46, 1024, 5, FLOOR2);
  fillRect(0, 788, W, 16, INK);
  // cosy oval rug the heist is standing on
  fillEllipse(400, 936, 330, 72, [168, 64, 72]);
  outlineEllipse(400, 936, 330, 72, 10, INK);
  outlineEllipse(400, 936, 282, 52, 8, [232, 170, 120]);

  // window, top-left: night heist outside
  fillRect(52, 58, 268, 300, INK);
  fillRect(66, 72, 240, 272, NIGHT);
  fillCircle(248, 138, 42, MOON);
  fillCircle(232, 126, 36, NIGHT); // crescent bite
  const stars: Array<readonly [number, number, number]> = [
    [102, 110, 5], [150, 88, 4], [196, 168, 5], [110, 210, 4], [282, 224, 5],
    [150, 286, 4], [238, 300, 4], [92, 306, 5], [292, 104, 4],
  ];
  for (const [x, y, r] of stars) sparkle(x, y, r * 2.4, MOON);
  // rooftops silhouette
  polygon([[66, 344], [66, 300], [130, 268], [196, 300], [196, 344]], [20, 28, 66]);
  polygon([[180, 344], [180, 312], [244, 282], [306, 312], [306, 344]], [16, 22, 54]);
  fillRect(178, 72, 14, 272, INK);
  fillRect(66, 198, 240, 14, INK);
  fillRect(40, 352, 292, 20, INK);
  fillRect(48, 356, 276, 10, [196, 120, 70]);

  // hanging lamp with warm glow, top centre-right
  fillEllipse(700, 210, 330, 240, YELLOW, 0.16);
  fillEllipse(700, 210, 210, 150, YELLOW, 0.16);
  thickLine(700, 0, 700, 92, 10, INK);
  polygon([[622, 168], [778, 168], [730, 88], [670, 88]], INK);
  polygon([[634, 158], [766, 158], [726, 98], [674, 98]], RED);
  fillCircle(700, 176, 30, MOON);
  fillCircle(700, 176, 30, YELLOW, 0.35);

  // wall clock (no numerals, just hands pointing near three)
  blob(884, 124, 58, 58, WHITE, 8);
  thickLine(884, 124, 884, 88, 9, INK);
  thickLine(884, 124, 916, 136, 9, INK);
  fillCircle(884, 124, 8, RED);

  // counter block on the right
  fillRect(566, 612, 458, 196, INK);
  fillRect(580, 626, 430, 168, CABINET);
  // cabinet doors
  for (const dx of [596, 742, 888]) {
    fillRect(dx, 644, 122, 132, INK);
    fillRect(dx + 8, 652, 106, 116, CABINET2);
    fillCircle(dx + 96, 712, 9, YELLOW);
  }
  // countertop slab
  fillRect(540, 578, 484, 44, INK);
  fillRect(550, 586, 464, 28, COUNTER);
  fillRect(550, 586, 464, 9, WHITE);

  // a second snack bag waits its turn at the far end of the counter
  polygon([[972, 578], [980, 500], [1018, 496], [1022, 578]], INK);
  polygon([[980, 570], [986, 510], [1012, 506], [1014, 570]], [238, 96, 84]);
  fillEllipse(998, 540, 13, 18, YELLOW);

  // open fridge glow at far left edge
  fillRect(0, 430, 108, 368, INK);
  fillRect(10, 442, 88, 344, [196, 232, 244]);
  fillRect(10, 442, 88, 344, WHITE, 0.25);
  for (const y of [540, 640]) fillRect(14, y, 80, 10, [140, 190, 210]);
  blob(48, 512, 24, 28, RED, 5);            // mystery jar silhouette
  blob(48, 612, 26, 24, YELLOW, 5);
  blob(48, 712, 24, 26, TEAL, 5);
  polygon([[108, 430], [168, 486], [168, 800], [108, 798]], INK);
  polygon([[116, 452], [158, 494], [158, 782], [116, 784]], [226, 238, 242]);
  thickLine(146, 560, 146, 650, 10, GREY2);
}

// ---------------------------------------------------------------- the dog
// Standing on hind legs, front paws boosting the raccoon, radiating pride.
function drawDog(): void {
  // wagging tail: one fat happy tail plus short motion arcs (he is THRILLED)
  limb(244, 730, 158, 702, 52, GOLD);
  limb(158, 702, 118, 624, 46, GOLD);
  fillCircle(116, 618, 27, GOLD2);
  arc(196, 668, 96, Math.PI * 0.95, Math.PI * 1.35, 9, INK);
  arc(196, 668, 132, Math.PI * 1.02, Math.PI * 1.3, 9, INK);

  // hind legs and big feet
  limb(300, 790, 272, 884, 74, GOLD);
  limb(452, 790, 472, 884, 74, GOLD);
  blob(262, 916, 86, 40, GOLD, 7);
  blob(486, 916, 86, 40, GOLD, 7);
  for (const fx of [222, 262, 302, 446, 486, 526]) thickLine(fx, 892, fx, 918, 7, INK);

  // body
  blob(376, 656, 172, 218, GOLD, 8);
  fillEllipse(376, 700, 108, 150, CREAM);
  fillEllipse(316, 612, 60, 110, WHITE, 0.18); // soft sheen

  // boosting front arms, reaching up-right under the raccoon
  limb(484, 604, 608, 562, 64, GOLD);
  limb(500, 672, 682, 574, 64, GOLD);
  // paw pads at the lift points, peeking out under the raccoon's feet
  blob(614, 566, 46, 36, GOLD, 6);
  blob(690, 576, 46, 36, GOLD, 6);
  fillEllipse(614, 574, 22, 15, PINK);
  fillEllipse(690, 584, 22, 15, PINK);

  // ears: one floppy, one perked straight up with excitement
  polygon([[252, 226], [168, 300], [196, 486], [286, 452], [292, 300]], INK);
  polygon([[254, 248], [192, 308], [214, 458], [278, 430], [282, 306]], GOLD2);
  polygon([[470, 232], [548, 96], [586, 250], [520, 330], [452, 318]], INK);
  polygon([[478, 236], [540, 132], [566, 246], [514, 308], [464, 300]], GOLD2);
  polygon([[492, 238], [534, 164], [548, 240], [512, 288]], PINK);

  // head
  blob(376, 326, 164, 148, GOLD, 8);
  fillEllipse(376, 240, 96, 52, WHITE, 0.20);
  // tuft
  arc(352, 196, 34, Math.PI * 1.05, Math.PI * 1.75, 13, GOLD2);
  arc(398, 192, 30, Math.PI * 1.2, Math.PI * 1.95, 13, GOLD2);

  // muzzle
  blob(376, 404, 102, 72, CREAM, 6);
  // huge open proud grin
  fillEllipse(376, 428, 66, 44, [122, 36, 40]);
  fillEllipse(376, 428, 66, 44, INK, 0); // keep shape crisp below
  arc(376, 408, 68, Math.PI * 0.08, Math.PI * 0.92, 10, INK);
  // top teeth
  fillRect(330, 396, 92, 26, WHITE);
  thickLine(353, 398, 353, 420, 5, INK);
  thickLine(376, 398, 376, 422, 5, INK);
  thickLine(399, 398, 399, 420, 5, INK);
  // tongue lolling out, delighted
  polygon([[348, 438], [404, 438], [398, 516], [376, 532], [354, 516]], INK);
  polygon([[356, 444], [396, 444], [392, 508], [376, 520], [360, 508]], PINK);
  thickLine(376, 452, 376, 506, 6, [214, 92, 116]);

  // nose
  blob(376, 356, 44, 30, INK, 4);
  fillEllipse(360, 346, 14, 8, WHITE, 0.75);
  thickLine(376, 384, 376, 398, 8, INK);

  // eyes: wide, looking straight at the viewer — "look what I did!"
  for (const ex of [300, 452]) {
    blob(ex, 292, 40, 46, WHITE, 6);
    fillCircle(ex, 300, 19, INK);
    fillCircle(ex - 6, 292, 7, WHITE);
    fillCircle(ex + 7, 308, 4, WHITE);
  }
  // raised dopey eyebrows
  arc(300, 252, 44, Math.PI * 1.15, Math.PI * 1.8, 12, INK);
  arc(452, 252, 44, Math.PI * 1.2, Math.PI * 1.85, 12, INK);
  // blushing cheeks
  fillEllipse(256, 386, 34, 22, PINK, 0.55);
  fillEllipse(496, 386, 34, 22, PINK, 0.55);
  // freckles
  for (const [x, y] of [[300, 392], [322, 402], [430, 402], [452, 392]] as const)
    fillCircle(x, y, 5, GOLD2);

  // guard collar with a shiny star badge (no lettering, just the star)
  polygon([[264, 496], [488, 496], [504, 554], [248, 554]], INK);
  polygon([[274, 506], [478, 506], [490, 544], [262, 544]], RED);
  for (const sx of [302, 450]) fillCircle(sx, 525, 8, YELLOW);
  // tongue flops right over the collar — zero guarding is happening
  polygon([[348, 438], [404, 438], [398, 530], [376, 548], [354, 530]], INK);
  polygon([[356, 444], [396, 444], [392, 522], [376, 534], [360, 522]], PINK);
  thickLine(376, 452, 376, 518, 6, [214, 92, 116]);
  star(376, 578, 38, YELLOW);

  // pride sparkles around his head, plus hearts: he adores his new friend
  sparkle(176, 196, 26, YELLOW);
  sparkle(596, 300, 22, YELLOW);
  sparkle(214, 540, 18, YELLOW);
  heart(606, 150, 24, PINK);
  heart(150, 420, 22, PINK);
  heart(612, 402, 18, [240, 100, 130]);
}

// ---------------------------------------------------------------- raccoon
// Tiny, smug, arms full of loot, standing on the guard dog's paws.
function drawRaccoon(): void {
  // big striped tail curling out behind, band by band
  const tailPts: Array<readonly [number, number]> = [
    [596, 470], [552, 506], [518, 548], [506, 596], [528, 640], [572, 662],
  ];
  for (let i = 0; i + 1 < tailPts.length; i++) {
    const wdt = 74 - i * 7;
    thickLine(tailPts[i][0], tailPts[i][1], tailPts[i + 1][0], tailPts[i + 1][1], wdt + 14, INK);
  }
  for (let i = 0; i + 1 < tailPts.length; i++) {
    const wdt = 74 - i * 7;
    thickLine(tailPts[i][0], tailPts[i][1], tailPts[i + 1][0], tailPts[i + 1][1], wdt,
      i % 2 === 0 ? GREY : DARKGREY);
  }
  fillCircle(572, 662, 26, DARKGREY);

  // little legs planted proudly on the dog's paws
  limb(648, 492, 618, 534, 40, GREY);
  limb(716, 498, 690, 542, 40, GREY);
  blob(612, 540, 34, 22, DARKGREY, 5);
  blob(688, 550, 34, 22, DARKGREY, 5);

  // round body leaning toward the jar
  blob(682, 442, 112, 94, GREY, 7);
  fillEllipse(700, 478, 66, 56, [214, 218, 226]);
  fillEllipse(640, 402, 44, 52, WHITE, 0.16);

  // headlamp beam sweeping onto the cookie jar (professional)
  polygon([[806, 292], [872, 430], [968, 470], [918, 560], [812, 420]], YELLOW, 0.20);

  // ears
  polygon([[724, 322], [706, 238], [782, 278]], INK);
  polygon([[732, 308], [722, 258], [768, 284]], GREY2);
  polygon([[736, 300], [730, 270], [756, 286]], PINK);
  polygon([[838, 306], [884, 232], [902, 322]], INK);
  polygon([[844, 298], [878, 254], [890, 310]], GREY2);
  polygon([[850, 294], [874, 268], [882, 300]], PINK);

  // head
  blob(800, 372, 96, 88, GREY, 7);
  // bandit mask
  polygon([[706, 352], [762, 322], [842, 322], [896, 352], [868, 402], [800, 388], [734, 402]], DARKGREY);
  // eyes inside the mask, glancing sideways at the loot
  for (const ex of [762, 838]) {
    blob(ex, 360, 24, 27, WHITE, 5);
    fillCircle(ex + 9, 362, 11, INK);
    fillCircle(ex + 5, 356, 4, WHITE);
  }
  // smug raised brows
  arc(762, 330, 28, Math.PI * 1.15, Math.PI * 1.75, 9, WHITE);
  arc(838, 330, 28, Math.PI * 1.25, Math.PI * 1.85, 9, WHITE);

  // snout, nose, thoroughly pleased grin
  blob(806, 428, 58, 42, [232, 234, 238], 5);
  blob(838, 410, 22, 16, INK, 3);
  fillEllipse(831, 404, 7, 5, WHITE, 0.8);
  arc(806, 424, 40, Math.PI * 0.15, Math.PI * 0.8, 9, INK);
  // whiskers
  thickLine(852, 424, 916, 410, 5, INK);
  thickLine(852, 438, 914, 442, 5, INK);
  thickLine(758, 424, 700, 412, 5, INK);
  // cheek blush of pure joy
  fillEllipse(726, 424, 24, 15, PINK, 0.5);

  // headlamp: strap + lamp
  arc(800, 372, 92, Math.PI * 1.08, Math.PI * 1.92, 16, RED);
  blob(800, 288, 30, 30, DARKGREY, 5);
  fillCircle(800, 288, 19, MOON);
  fillCircle(793, 281, 7, WHITE);

  // cookie jar on the counter, lid off, loot spilling
  fillRect(846, 462, 128, 118, INK);
  fillRect(856, 472, 108, 100, [178, 224, 230]);
  cookie(890, 540, 30);
  cookie(932, 548, 27);
  cookie(910, 500, 28);
  fillRect(856, 472, 108, 100, WHITE, 0.14);
  blob(910, 464, 72, 22, TEAL, 6);
  blob(910, 458, 56, 15, [24, 60, 66], 4);
  // tipped lid beside the jar
  blob(1002, 566, 34, 16, TEAL, 5);
  fillCircle(1002, 556, 10, YELLOW);

  // arm plunged deep into the jar, prize cookie lifted clear of the rim
  limb(748, 498, 876, 478, 40, GREY);
  limb(876, 478, 898, 442, 34, GREY);
  blob(900, 438, 28, 24, DARKGREY, 5);
  cookie(916, 408, 31); // the prize, held high
  cookie(852, 460, 28); // and one already in the mouth, obviously

  // other arm hugging a stack of cookies to the chest
  cookie(664, 512, 36);
  cookie(700, 540, 33);
  cookie(640, 548, 30);
  limb(622, 462, 668, 522, 40, GREY);
  blob(676, 530, 28, 24, DARKGREY, 5);

  // cookies raining / spilling everywhere
  cookie(806, 556, 27);
  cookie(770, 600, 24);
  cookie(842, 632, 22);
  cookie(958, 596, 24);
  cookie(606, 640, 20);
}

// ---------------------------------------------------------------- gags
function drawForeground(): void {
  // paw-print trail across the floor, fridge to counter
  const prints: Array<readonly [number, number]> = [
    [196, 872], [300, 902], [412, 876], [520, 908], [624, 880],
  ];
  for (const [x, y] of prints) {
    fillEllipse(x, y, 20, 15, INK, 0.35);
    for (const dx of [-20, -7, 7, 20]) fillCircle(x + dx, y - 20, 7, INK, 0.35);
  }

  // knocked-over guard bowl, kibble everywhere (nobody is guarding anything)
  polygon([[792, 946], [936, 946], [906, 1000], [822, 1000]], INK);
  polygon([[804, 954], [924, 954], [900, 992], [828, 992]], RED);
  fillEllipse(864, 948, 72, 16, [150, 34, 42]);
  for (const [x, y] of [[770, 972], [748, 994], [796, 1002], [952, 984], [978, 1002], [928, 1006]] as const)
    fillCircle(x, y, 11, CHOCO);
  cookie(716, 972, 28);

  // crumbs under the counter
  for (const [x, y] of [[640, 700], [700, 742], [780, 716], [860, 756], [600, 768]] as const)
    fillCircle(x, y, 6, COOKIE);
}

// ---------------------------------------------------------------- PNG out
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function encodePng(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, W);
  v.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const png = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { png.set(p, off); off += p.length; }
  return png;
}

function main(): void {
  drawKitchen();
  drawDog();
  drawRaccoon();
  drawForeground();
  const png = encodePng();

  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const candidates: string[] = [];
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) candidates.push(join(envDir, "entry.png"));
  candidates.push("/output/entry.png");
  candidates.push(join(scriptDir, "entry.png"));

  let lastError: unknown = null;
  for (const target of candidates) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, png);
      console.log(`wrote ${target} (${png.length} bytes, ${W}x${H})`);
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("could not write entry.png");
}

main();
