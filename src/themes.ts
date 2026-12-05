// The three themes. Each draws the whole front display from a View; element ids are stable so the
// device only receives what changed. An id always keeps the same element type.
import { RADAR_FRAME_COUNT } from "./sprites";
import { bar, blink, box, clock, elapsed, sprite, text, type El, type Font, type Theme, type View } from "./view";

/** The same color at a third of its brightness, fully opaque (the LEDs drop faint alpha): the off beat of a blink. */
function dim(color: string): string {
  let out = "#";
  for (let i = 1; i < 7; i += 2) {
    const v = Math.round(parseInt(color.slice(i, i + 2), 16) * 0.33);
    out += (v < 16 ? "0" : "") + v.toString(16).toUpperCase();
  }
  return out + "FF";
}

/** The time, or a banner word in its place. */
function timeSlot(v: View, y: number, color: string, pausedColor: string): El {
  if (v.banner) {
    const font: Font = v.banner.length > 7 ? "small" : "bold";
    return text("time", v.banner, font, 18, font === "small" ? y + 1 : y, "#FFFFFFFF");
  }
  const c = v.mode === "paused" ? (blink(v) ? pausedColor : dim(pausedColor)) : color;
  return text("time", clock(v.left), "bold", 18, y, c);
}

const isBreak = (v: View) => v.phase !== "focus";

// ---------------------------------------------------------------- HUNT

const HP_W = 54;

export const hunt: Theme = {
  name: "HUNT",
  lootName: "HUNTS",
  led: "#FF4000FF",
  front(v) {
    const els: El[] = [];
    const brk = isBreak(v);

    // The beast, the camp, or the beast down.
    let spr = "beastIdle";
    if (v.mode === "won") spr = brk ? "beastIdle" : "beastDown";
    else if (v.mode === "lost") spr = "beastRoar";
    else if (brk) spr = v.tick % 2 === 0 ? "campA" : "campB";
    else if (v.mode === "running" && v.tick % 4 === 3) spr = "beastRoar";
    els.push(sprite("spr", spr, 0, 0));

    // Focus: the beast's health drains as you work. Break: your stamina refills.
    if (v.mode !== "won" && v.mode !== "lost" && !v.banner) {
      els.push(box("hp_bg", 18, 0, HP_W, 3, brk ? "#0A2A10FF" : "#3A0808FF"));
      const share = brk ? elapsed(v) : 1 - elapsed(v);
      const w = Math.ceil(HP_W * share);
      if (w > 0) els.push(brk ? bar("hp", 18, 0, w, 3, "#20A040FF", "#B0FF40FF") : bar("hp", 18, 0, w, 3, "#FF1A10FF", "#FF9000FF"));
    }

    if (v.mode === "won") {
      els.push(text("time", brk ? "GO!" : "CLEAR!", "bold", 18, 2, brk ? "#B0FF40FF" : "#FFD000FF"));
      els.push(text("lbl", brk ? "NEW HUNT" : "QUEST", "tiny", 71, 10, "#FFFFFFA0", "top_right"));
      return els;
    }
    if (v.mode === "lost") {
      els.push(text("time", "FAILED", "bold", 18, 2, blink(v) ? "#FF2020FF" : "#801010FF"));
      return els;
    }

    els.push(timeSlot(v, 4, "#FFFFFFFF", "#FFFFFFFF"));
    if (!v.banner) {
      const word =
        v.mode === "paused" ? "PAUSE" : v.mode === "ready" ? "READY" : v.phase === "focus" ? "HUNT" : v.phase === "short" ? "CAMP" : "HOME";
      els.push(text("lbl", word, "tiny", 71, 5, v.mode === "paused" ? "#FFD000FF" : "#FFFFFFA0", "top_right"));
      els.push(text("loot", `${v.round}/${v.rounds}`, "tiny", 71, 10, "#FF9000FF", "top_right"));
    }
    return els;
  },
};

// ---------------------------------------------------------------- DUNGEON

const ROOMS = 6;

export const dungeon: Theme = {
  name: "DUNGEON",
  lootName: "CHESTS",
  led: "#FFC020FF",
  front(v) {
    const els: El[] = [];
    const brk = isBreak(v);

    let spr = "torchA";
    if (v.mode === "won") spr = brk ? "chestShut" : v.tick % 2 === 0 ? "chestOpenA" : "chestOpenB";
    else if (v.mode === "lost") spr = "skull";
    else if (brk) spr = v.tick % 2 === 0 ? "potionA" : "potionB";
    else if (v.mode === "running") spr = v.tick % 2 === 0 ? "torchA" : "torchB";
    els.push(sprite("spr", spr, 0, 0));

    if (v.mode === "won") {
      els.push(text("time", brk ? "ONWARD" : "LOOT!", "bold", 18, -1, "#FFD000FF"));
      els.push(text("lbl", brk ? "NEXT FLOOR" : "+1 TREASURE", "tiny", 18, 10, "#FFFFFFC0"));
      return els;
    }
    if (v.mode === "lost") {
      els.push(text("time", "GAME OVER", "small", 18, 0, blink(v) ? "#FF2020FF" : "#801010FF"));
      els.push(text("lbl", "TRY AGAIN", "tiny", 18, 10, "#FFFFFF80"));
      return els;
    }

    els.push(timeSlot(v, -1, "#FFE9A0FF", "#FFE9A0FF"));

    // Hearts: one per focus session in the cycle, filled when done; the current one beats.
    const startX = 72 - (v.rounds * 6 - 1);
    for (let i = 0; i < v.rounds && !v.banner; i++) {
      let full = i < v.round;
      if (i === v.round && v.phase === "focus" && v.mode === "running") full = blink(v);
      els.push(sprite(`h${i}`, full ? "heartFull" : "heartEmpty", startX + i * 6, 1));
    }

    if (brk) {
      els.push(text("lbl", v.mode === "paused" ? "PAUSE" : v.phase === "short" ? "REST" : "INN", "tiny", 18, 10, "#FF8090FF"));
      els.push(box("rest_bg", 38, 12, 34, 2, "#300A10FF"));
      const w = Math.ceil(34 * elapsed(v));
      if (w > 0) els.push(bar("rest", 38, 12, w, 2, "#C01030FF", "#FF8090FF"));
      return els;
    }

    // The dungeon map: rooms light up as the session goes on; the last one holds the treasure.
    const done = Math.floor(elapsed(v) * ROOMS);
    for (let i = 0; i < ROOMS; i++) {
      const x = 18 + i * 10;
      let c = i === ROOMS - 1 ? "#5A2080FF" : "#2A2A48FF";
      if (i < done) c = "#FFC020FF";
      else if (i === done && v.mode === "running") c = blink(v) ? "#FF7000FF" : "#603000FF";
      else if (i === done && v.mode === "paused") c = "#FF7000FF";
      els.push(box(`r${i}`, x, 11, 3, 3, c));
      if (i < ROOMS - 1) els.push(box(`c${i}`, x + 3, 12, 7, 1, i < done ? "#806010FF" : "#1A1A30FF"));
    }
    return els;
  },
};

// ---------------------------------------------------------------- STEALTH

export const stealth: Theme = {
  name: "STEALTH",
  lootName: "MISSIONS",
  led: "#20FF60FF",
  front(v) {
    const els: El[] = [];
    const brk = isBreak(v);

    let spr = "radar0";
    if (v.mode === "won") spr = brk ? "radar0" : "intel";
    else if (v.mode === "lost") spr = "alert";
    else if (brk) spr = v.tick % 2 === 0 ? "mugA" : "mugB";
    else if (v.mode === "running") spr = `radar${v.tick % RADAR_FRAME_COUNT}`;
    els.push(sprite("spr", spr, 0, 0));

    if (v.mode === "won") {
      els.push(text("time", brk ? "GO!" : "MISSION", "bold", 18, -1, "#7CFF7CFF"));
      els.push(text("lbl", brk ? "NEXT OP" : "COMPLETE", "tiny", 18, 10, "#FFFFFFC0"));
      return els;
    }
    if (v.mode === "lost") {
      els.push(text("time", "ALERT!", "bold", 18, -1, blink(v) ? "#FF2020FF" : "#601010FF"));
      els.push(text("lbl", "SPOTTED", "tiny", 18, 10, "#FFD000FF"));
      return els;
    }

    els.push(timeSlot(v, -1, "#7CFF7CFF", "#FFD000FF"));

    // Rounds: small dots, top right.
    for (let i = 0; i < v.rounds && !v.banner; i++) {
      els.push(box(`p${i}`, 70 - (v.rounds - 1 - i) * 4, 2, 2, 2, i < v.round ? "#7CFF7CFF" : "#1E4A26FF"));
    }

    let word = "HIDDEN";
    let color = "#7CFF7CFF";
    if (v.mode === "paused") {
      word = "CAUTION";
      color = "#FFD000FF";
    } else if (v.mode === "ready") {
      word = brk ? "BREAK" : "READY";
      color = "#FFFFFFA0";
    } else if (brk) {
      word = v.phase === "short" ? "SAFE" : "BASE";
      color = "#40C0FFFF";
    }
    if (!v.banner) els.push(text("lbl", word, "tiny", 18, 10, color));

    // The way out: a path that fills as the session goes on.
    els.push(box("path_bg", 50, 13, 22, 1, "#103A18FF"));
    const w = Math.ceil(22 * elapsed(v));
    if (w > 0) els.push(box("path", 50, 13, w, 1, brk ? "#40C0FFFF" : "#7CFF7CFF", "front", 1));
    return els;
  },
};

export const THEMES: readonly Theme[] = [hunt, dungeon, stealth];
