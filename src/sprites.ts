// Original pixel art for the three themes. Each sprite is a grid of one-character symbols and a palette;
// "." is always transparent (an unlit LED). Sprites become XPM2 text for `xpmbitmap` elements, built once on
// first use and kept, so a redraw sends the cached string instead of rebuilding it.

export interface Sprite {
  readonly palette: Readonly<Record<string, string>>;
  readonly rows: readonly string[];
}

/** Builds a symmetric sprite from its left half. */
function mirror(half: string[]): string[] {
  return half.map((r) => r + r.split("").reverse().join(""));
}

// ---------------------------------------------------------------- HUNT: a horned beast, a camp, a defeat

const BEAST = { h: "#E8D8B0", g: "#2FCB57", B: "#0E6B26", y: "#FFE033", r: "#FF2020", w: "#FFFFFF", m: "#9A1010", p: "#FF77AA" };

const beastTop = ["h.......", "hh......", ".hh.....", "..hggggg", ".ggggggg"];

const beastIdle: Sprite = {
  palette: BEAST,
  rows: mirror([
    ...beastTop,
    ".gBBgggg",
    ".ggByygg",
    ".gggyrgg",
    ".ggggggg",
    ".ggggggg",
    "..gggggg",
    "..gwgggg",
    "..gwmwmw",
    "...ggggg",
    "....gggg",
    "........",
  ]),
};

const beastRoar: Sprite = {
  palette: BEAST,
  rows: mirror([
    ...beastTop,
    ".gBBgggg",
    ".ggBrrgg",
    ".gggrygg",
    ".ggggggg",
    "..gwgggg",
    "..gwmmmm",
    "..gmmmmm",
    "..gwmwmw",
    "...ggggg",
    "....gggg",
    "........",
  ]),
};

const beastDown: Sprite = {
  palette: BEAST,
  rows: mirror([
    ...beastTop,
    ".ggggggg",
    ".gwgwggg",
    ".ggwgggg",
    ".gwgwggg",
    ".ggggggg",
    "..gggggg",
    "..gmmmmm",
    "...gmmpp",
    "....ggpp",
    ".......p",
    "........",
  ]),
};

const CAMP = { b: "#C0662A", B: "#F09A55", w: "#FFF4E0", f: "#FF4A00", Y: "#FFD000", L: "#7A4A20" };

const meat = [
  "................",
  "...bbbbb........",
  "..bBBbbbb.......",
  ".bBbbbbbbb......",
  ".bbbbbbbbbb..ww.",
  ".bbbbbbbbbbwwwww",
  "..bbbbbbbbww.ww.",
  "....bbbbb.......",
  "................",
];

const campA: Sprite = {
  palette: CAMP,
  rows: [
    ...meat,
    "......f.........",
    ".....fYf...f....",
    "...f.fYYf.fYf...",
    "..fYffYYYffYYf..",
    ".LLLLLLLLLLLLLL.",
    "..L..........L..",
    "................",
  ],
};

const campB: Sprite = {
  palette: CAMP,
  rows: [
    ...meat,
    ".........f......",
    "....f...fYf.....",
    "...fYf.fYYf.f...",
    "..fYYffYYYffYf..",
    ".LLLLLLLLLLLLLL.",
    "..L..........L..",
    "................",
  ],
};

// ---------------------------------------------------------------- DUNGEON: a torch, a potion, a chest

/** Dim wall bricks behind the torch. */
function bricks(rows: string[]): string[] {
  return rows.map((r, y) =>
    r
      .split("")
      .map((c, x) => {
        if (c !== ".") return c;
        const mortar = y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 7;
        return mortar ? "." : "k";
      })
      .join(""),
  );
}

const TORCH = { k: "#1A1F33", Y: "#FFD000", f: "#FF5A00", W: "#FFFFE0", s: "#8A8A9A", t: "#8A5A2A", m: "#55556A" };

const torchBase = [
  "......sssss.....",
  ".......ttt......",
  ".......ttt......",
  ".....mmtttmm....",
  ".......ttt......",
  ".......ttt......",
  "........t.......",
  "................",
];

const torchA: Sprite = {
  palette: TORCH,
  rows: bricks([
    ".......Y........",
    "......YY........",
    "......YfY.Y.....",
    ".....fYYYfY.....",
    ".....fYWYYf.....",
    ".....ffYWYf.....",
    "......fffff.....",
    "......fffff.....",
    ...torchBase,
  ]),
};

const torchB: Sprite = {
  palette: TORCH,
  rows: bricks([
    "........Y.......",
    "........YY......",
    ".....Y.YfY......",
    ".....fYYYYf.....",
    ".....fYYWYf.....",
    ".....fYWYff.....",
    "......fffff.....",
    "......fffff.....",
    ...torchBase,
  ]),
};

const POTION = { k: "#9A6030", g: "#7FA8D0", r: "#E0203A", R: "#FF8090", o: "#FFC0C8" };

const potionA: Sprite = {
  palette: POTION,
  rows: [
    "................",
    "......kkkk......",
    "......kkkk......",
    "......g..g......",
    "......g..g...o..",
    ".....g....g.....",
    "....g......g....",
    "...grrrrrrrrg...",
    "...grRrrrorrg...",
    "...grRrrrrrrg...",
    "...grrrorrrrg...",
    "...grrrrrrorg...",
    "....grrrrrrg....",
    ".....gggggg.....",
    "................",
    "................",
  ],
};

const potionB: Sprite = {
  palette: POTION,
  rows: [
    "................",
    "......kkkk...o..",
    "......kkkk......",
    "......g..g......",
    "......g..g......",
    ".....g....g.....",
    "....g......g....",
    "...grrrrorrrg...",
    "...grRrrrrrrg...",
    "...grRorrrrrg...",
    "...grrrrrrorg...",
    "...grrrrrrrrg...",
    "....grrrorrg....",
    ".....gggggg.....",
    "................",
    "................",
  ],
};

const CHEST = { d: "#6A3A14", b: "#A8642A", G: "#FFC020", k: "#2A1A0A", Y: "#FFF070", s: "#FFFFFF" };

const chestShut: Sprite = {
  palette: CHEST,
  rows: [
    "................",
    "................",
    "................",
    "................",
    "..dddddddddddd..",
    ".dbbbbbbbbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".GGGGGGGGGGGGGG.",
    ".dbbbbbGGbbbbbd.",
    ".dbbbbbGkbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dddddddddddddd.",
    "................",
    "................",
    "................",
  ],
};

const chestOpenA: Sprite = {
  palette: CHEST,
  rows: [
    "...s.......s....",
    "..dddddddddddd..",
    ".dbbbbbbbbbbbbd.",
    ".GGGGGGGGGGGGGG.",
    "..Y..Y.s..Y..Y..",
    ".YYYYYYYYYYYYYY.",
    ".dGYGGYGGYGGYGd.",
    ".GGGGGGGGGGGGGG.",
    ".dbbbbbGGbbbbbd.",
    ".dbbbbbGkbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dddddddddddddd.",
    "................",
    "................",
    "................",
  ],
};

const chestOpenB: Sprite = {
  palette: CHEST,
  rows: [
    "s.....s.....s..s",
    "..dddddddddddd..",
    ".dbbbbbbbbbbbbd.",
    ".GGGGGGGGGGGGGG.",
    ".Y..Y..Y.s..Y...",
    ".YYYYYYYYYYYYYY.",
    ".dGYGGYGGYGGYGd.",
    ".GGGGGGGGGGGGGG.",
    ".dbbbbbGGbbbbbd.",
    ".dbbbbbGkbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dbbbbbbbbbbbbd.",
    ".dddddddddddddd.",
    "................",
    "................",
    "................",
  ],
};

const SKULL = { w: "#E8E8E8", k: "#000000" };

const skull: Sprite = {
  palette: SKULL,
  rows: mirror([
    "........",
    "........",
    "....wwww",
    "...wwwww",
    "..wwwwww",
    "..wwwwww",
    "..w..www",
    "..w..www",
    "..wwwwww",
    "...wwww.",
    "....wwww",
    "....w.w.",
    "....wwww",
    "........",
    "........",
    "........",
  ]),
};

/** Small hearts for the round counter: full, and spent. */
export const heartFull: Sprite = { palette: { r: "#FF2040" }, rows: ["rr.rr", "rrrrr", ".rrr.", "..r.."] };
export const heartEmpty: Sprite = { palette: { e: "#4A0A14" }, rows: ["ee.ee", "eeeee", ".eee.", "..e.."] };

// ---------------------------------------------------------------- STEALTH: a radar, a coffee, intel, an alert

/** One radar frame: a ring, a crosshair, and a sweep pointing at `angle` (radians, clockwise from up). */
function radar(angle: number, blipLit: boolean): Sprite {
  const rows: string[] = [];
  const c = 7.5;
  for (let y = 0; y < 16; y++) {
    let row = "";
    for (let x = 0; x < 16; x++) {
      const dx = x - c;
      const dy = y - c;
      const d = Math.sqrt(dx * dx + dy * dy);
      let ch = ".";
      if (d > 6.3 && d < 7.7) ch = "d";
      else if (d < 6.3 && (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6) && Math.floor(d) % 2 === 0) ch = "d";
      if (d < 6.5 && d > 0.4) {
        const a = Math.atan2(dx, -dy); // clockwise from up
        let behind = angle - a;
        while (behind < 0) behind += Math.PI * 2;
        while (behind >= Math.PI * 2) behind -= Math.PI * 2;
        if (behind < 0.3) ch = "G";
        else if (behind < 0.9) ch = "m";
      }
      if ((x === 10 || x === 11) && (y === 4 || y === 5)) ch = blipLit ? "x" : "X";
      row += ch;
    }
    rows.push(row);
  }
  return { palette: { d: "#0F4A1C", m: "#1E8A33", G: "#7CFF7C", x: "#FF3030", X: "#501010" }, rows };
}

const MUG = { w: "#E8E8E8", c: "#7A4520", s: "#9AA0B0" };

const mugBody = [
  "...wwwwwwww.....",
  "...wccccccwww...",
  "...wccccccw..w..",
  "...wccccccw..w..",
  "...wccccccwww...",
  "...wccccccw.....",
  "....wwwwww......",
  "..wwwwwwwwww....",
];

const mugA: Sprite = {
  palette: MUG,
  rows: ["................", ".....s...s......", "......s...s.....", ".....s...s......", "......s...s.....", ".....s...s......", "................", "................", ...mugBody],
};

const mugB: Sprite = {
  palette: MUG,
  rows: ["................", "......s...s.....", ".....s...s......", "......s...s.....", ".....s...s......", "................", "................", "................", ...mugBody],
};

const INTEL = { f: "#E0B050", F: "#B08030", r: "#FF2020", w: "#FFFFFF" };

const intel: Sprite = {
  palette: INTEL,
  rows: [
    "................",
    "................",
    ".FFFFF..........",
    ".FfffffFFFFFFFF.",
    ".Fffffffffffffw.",
    ".Fffffffffffffw.",
    ".Fffrrrrrrrrffw.",
    ".Fffr.r.r.rrffw.",
    ".Fffrrrrrrrrffw.",
    ".Fffffffffffffw.",
    ".Fffffffffffffw.",
    ".Fffffffffffffw.",
    ".FFFFFFFFFFFFFF.",
    "................",
    "................",
    "................",
  ],
};

const alertMark: Sprite = {
  palette: { r: "#FF1A1A", y: "#FFD000" },
  rows: [
    "................",
    "......rrrr......",
    "......rrrr......",
    "......rrrr......",
    "......rrrr......",
    "......rrrr......",
    "......rrrr......",
    "......rrrr......",
    ".......rr.......",
    ".......rr.......",
    "................",
    "................",
    "......rrrr......",
    "......rrrr......",
    "................",
    "................",
  ],
};

// ---------------------------------------------------------------- registry

const RADAR_FRAMES = 8;

/** Every sprite the themes draw, by name. Radar frames are `radar0`..`radar7`. */
function build(name: string): Sprite | null {
  if (name.startsWith("radar")) {
    const i = Number(name.slice(5));
    // The blip lights up just after the sweep crosses it (it sits at about 1 o'clock).
    return radar((i / RADAR_FRAMES) * Math.PI * 2, i === 1 || i === 2);
  }
  switch (name) {
    case "beastIdle": return beastIdle;
    case "beastRoar": return beastRoar;
    case "beastDown": return beastDown;
    case "campA": return campA;
    case "campB": return campB;
    case "torchA": return torchA;
    case "torchB": return torchB;
    case "potionA": return potionA;
    case "potionB": return potionB;
    case "chestShut": return chestShut;
    case "chestOpenA": return chestOpenA;
    case "chestOpenB": return chestOpenB;
    case "skull": return skull;
    case "heartFull": return heartFull;
    case "heartEmpty": return heartEmpty;
    case "mugA": return mugA;
    case "mugB": return mugB;
    case "intel": return intel;
    case "alert": return alertMark;
    default: return null;
  }
}

export const RADAR_FRAME_COUNT = RADAR_FRAMES;

/** XPM2 text of a sprite, keeping only the colors it uses. */
export function toXpm(s: Sprite): string {
  const used: string[] = [];
  for (const row of s.rows) {
    for (const ch of row) if (ch !== "." && used.indexOf(ch) < 0) used.push(ch);
  }
  const lines = ["! XPM2", `${s.rows[0].length} ${s.rows.length} ${used.length + 1} 1`, ". c none"];
  for (const ch of used) lines.push(`${ch} c ${s.palette[ch] ?? "#FF00FF"}`);
  for (const row of s.rows) lines.push(row);
  return lines.join("\n");
}

const cache: Record<string, string> = {};

/** The XPM2 text of a named sprite, built once. */
export function xpmOf(name: string): string {
  const hit = cache[name];
  if (hit !== undefined) return hit;
  const s = build(name);
  if (!s) throw new Error(`no sprite "${name}"`);
  const xpm = toXpm(s);
  cache[name] = xpm;
  return xpm;
}

/** Width and height of a named sprite. */
export function sizeOf(name: string): { w: number; h: number } {
  const s = build(name);
  if (!s) throw new Error(`no sprite "${name}"`);
  return { w: s.rows[0].length, h: s.rows.length };
}
