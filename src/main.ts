// Questodoro: a Pomodoro timer for the BUSY Bar where each focus session is a little game.
//
// Controls
//   Start (short)   start, pause, resume; skips a celebration
//   Start (hold)    abandon the focus session (the theme shows its failure) or skip a break;
//                   before starting: a 25-second demo session that counts nothing
//   Wheel           before starting or while paused: one minute more or less
//   Wheel press     next theme; hold it to skip to the next phase without reward
//   Back            quit
import type { DisplayDrawParams } from "@busy-app/busy-lib";
import { device } from "@shared/device";
import { loadValues } from "@shared/settings";
import manifest from "./appmeta/manifest.json";
import { backScreen } from "./back";
import { THEMES } from "./themes";
import type { El, Mode, Phase, View } from "./view";

const APP = manifest.id;

/** How long a celebration or a failure stays on screen. */
const EVENT_MS = 5000;
/** How long the theme's name shows after switching. */
const BANNER_MS = 1500;
/** Wait this long after the last theme switch before writing it to flash. */
const SAVE_DELAY_MS = 3000;

const MIN = 60;
const LIMITS: Record<Phase, number> = { focus: 120 * MIN, short: 60 * MIN, long: 60 * MIN };

function report(err: unknown): void {
  console.error(`${APP}: ${err instanceof Error ? err.message : String(err)}`);
}

// ---------------------------------------------------------------- settings and saved progress

interface Config {
  focus: number;
  short: number;
  long: number;
  rounds: number;
  autoBreak: boolean;
}

const config: Config = { focus: 25 * MIN, short: 5 * MIN, long: 15 * MIN, rounds: 4, autoBreak: true };

function clampInt(value: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof value === "number" ? Math.round(value) : NaN;
  return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
}

function applySettings(values: Record<string, unknown>): void {
  config.focus = clampInt(values.focus_min, 1, 120, 25) * MIN;
  config.short = clampInt(values.short_min, 1, 60, 5) * MIN;
  config.long = clampInt(values.long_min, 1, 60, 15) * MIN;
  config.rounds = clampInt(values.rounds, 2, 4, 4);
  config.autoBreak = values.auto_break !== false;
}

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    report(err);
  }
}

// ---------------------------------------------------------------- state

let phase: Phase = "focus";
let mode: Mode = "ready";
/** Length of the current phase, in seconds. */
let total = config.focus;
/** Time left while ready or paused, in ms. */
let leftMs = total * 1000;
/** When the running phase ends (Date.now() time). */
let endsAt = 0;
/** When the current celebration or failure ends. */
let eventEndsAt = 0;
let round = 0;
let themeIndex = 0;
let loot = [0, 0, 0];
let tick = 0;
let banner: string | null = null;
/** The user has set this phase's length with the wheel: settings arriving late must not override it. */
let touched = false;

function restore(): void {
  const t = Number(readStored("theme"));
  if (t >= 0 && t < THEMES.length) themeIndex = Math.floor(t);
  const saved = (readStored("loot") ?? "").split(",").map(Number);
  loot = THEMES.map((_, i) => (saved[i] >= 0 ? Math.floor(saved[i]) : 0));
  const r = Number(readStored("round"));
  if (r >= 0 && r < 4) round = Math.floor(r);
}

function saveProgress(): void {
  writeStored("loot", loot.join(","));
  writeStored("round", String(round));
}

// ---------------------------------------------------------------- sessions today and this week

/** Days since 1970-01-01 in the bar's local time. */
function dayNumber(): number {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/** Weeks counted from a Monday (1970-01-01 was a Thursday). */
function weekNumber(day: number): number {
  return Math.floor((day + 3) / 7);
}

let statDay = 0;
let statToday = 0;
let statWeek = 0;

function restoreStats(): void {
  const s = (readStored("stats") ?? "").split(",").map(Number);
  if (s.length === 3 && s.every((n) => n >= 0)) {
    statDay = s[0];
    statToday = s[1];
    statWeek = s[2];
  }
}

/** Today's and this week's counts, reset when the day or the week has changed. */
function stats(): { today: number; week: number } {
  const day = dayNumber();
  return {
    today: day === statDay ? statToday : 0,
    week: weekNumber(day) === weekNumber(statDay) ? statWeek : 0,
  };
}

function countSession(): void {
  const s = stats();
  statDay = dayNumber();
  statToday = s.today + 1;
  statWeek = s.week + 1;
  writeStored("stats", `${statDay},${statToday},${statWeek}`);
}

function lengthOf(p: Phase): number {
  return p === "focus" ? config.focus : p === "short" ? config.short : config.long;
}

function secondsLeft(now: number): number {
  const ms = mode === "running" ? endsAt - now : leftMs;
  return Math.max(0, Math.ceil(ms / 1000));
}

function view(now: number): View {
  return {
    phase,
    mode,
    left: mode === "won" || mode === "lost" ? 0 : secondsLeft(now),
    total,
    round: Math.min(round, config.rounds),
    rounds: config.rounds,
    loot: loot[themeIndex],
    tick,
    banner,
  };
}

// ---------------------------------------------------------------- drawing

/** What the device shows now, by element id, as last sent. */
let sent: Record<string, string> = {};
/** Size of each rectangle on screen, by id. */
let sizes: Record<string, string> = {};
let inFlight = false;
let dirty = false;
let pendingLed: string | null = null;

function frame(): El[] {
  const theme = THEMES[themeIndex];
  const v = view(Date.now());
  return theme.front(v).concat(backScreen(v, theme, stats()));
}

/** Sends the changed elements; at most one request at a time, later changes coalesce. */
async function flush(): Promise<void> {
  inFlight = true;
  try {
    while (dirty) {
      dirty = false;
      const els = frame();
      const seen: Record<string, boolean> = {};
      const changed: El[] = [];
      // The device loses a rectangle redrawn at another size: such rectangles are cleared, then drawn anew.
      const resized: string[] = [];
      for (const el of els) {
        seen[el.id] = true;
        const json = JSON.stringify(el);
        if (sent[el.id] !== json) {
          if (el.type === "rectangle") {
            const size = `${el.width}x${el.height}`;
            if (sizes[el.id] !== undefined && sizes[el.id] !== size) resized.push(el.id);
            sizes[el.id] = size;
          }
          changed.push(el);
          sent[el.id] = json;
        }
      }
      const gone = Object.keys(sent).filter((id) => !seen[id]);
      for (const id of gone) {
        delete sent[id];
        delete sizes[id];
      }

      const clear = gone.concat(resized);
      if (clear.length > 0) await device.DisplayClear({ application_name: APP, element_ids: clear });
      if (changed.length > 0 || pendingLed) {
        const params: DisplayDrawParams = { application_name: APP, priority: 50, elements: changed };
        if (pendingLed) params.led_notification_color = pendingLed;
        pendingLed = null;
        await device.DisplayDraw(params);
      }
    }
  } catch (err) {
    // Unsure what reached the screen: resend everything next time.
    sent = {};
    sizes = {};
    throw err;
  } finally {
    inFlight = false;
  }
}

function draw(): void {
  dirty = true;
  if (!inFlight) void flush().catch(report);
}

// ---------------------------------------------------------------- timers

let ticker: ReturnType<typeof setInterval> | null = null;
let bannerTimer: ReturnType<typeof setTimeout> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

/** The 1 s ticker runs only while something moves: a running phase, a pause (blinking), an event. */
function syncTicker(): void {
  const needed = mode !== "ready";
  if (needed && ticker === null) ticker = setInterval(onTick, 1000);
  if (!needed && ticker !== null) {
    clearInterval(ticker);
    ticker = null;
  }
}

function onTick(): void {
  tick += 1;
  const now = Date.now();
  // The clock can jump (a time sync, or the emulator's `time reset`): keep the deadlines within reach.
  if (mode === "running" && endsAt - now > total * 1000) endsAt = now + total * 1000;
  if ((mode === "won" || mode === "lost") && eventEndsAt - now > EVENT_MS) eventEndsAt = now + EVENT_MS;
  if (mode === "running" && now >= endsAt) finishPhase(now);
  else if ((mode === "won" || mode === "lost") && now >= eventEndsAt) afterEvent();
  draw();
}

// ---------------------------------------------------------------- the Pomodoro cycle

function setPhase(p: Phase): void {
  phase = p;
  total = lengthOf(p);
  leftMs = total * 1000;
  mode = "ready";
  touched = false;
}

function start(): void {
  endsAt = Date.now() + leftMs;
  mode = "running";
}

/** Hold Start before beginning: a 25-second focus session, to see the whole game at once. */
let demoRun = false;
let demoEnded = false;
const DEMO_SECONDS = 25;

function quickDemo(): void {
  setPhase("focus");
  total = DEMO_SECONDS;
  leftMs = total * 1000;
  touched = true;
  demoRun = true;
  start();
}

function pause(): void {
  leftMs = Math.max(0, endsAt - Date.now());
  mode = "paused";
}

function finishPhase(now: number): void {
  // A quick demo shows the celebration but counts nothing.
  if (phase === "focus" && !demoRun) {
    round += 1;
    loot[themeIndex] += 1;
    saveProgress();
    countSession();
  }
  demoEnded = demoRun;
  demoRun = false;
  mode = "won";
  eventEndsAt = now + EVENT_MS;
  pendingLed = THEMES[themeIndex].led;
}

/** After a celebration or a failure: on to the next phase. */
function afterEvent(): void {
  if (demoEnded) {
    // After the quick demo, back to a normal focus session, ready to start.
    demoEnded = false;
    setPhase("focus");
  } else if (mode === "lost") {
    setPhase("focus");
  } else if (phase === "focus") {
    setPhase(round >= config.rounds ? "long" : "short");
    if (config.autoBreak) start();
  } else {
    if (phase === "long") {
      round = 0;
      saveProgress();
    }
    setPhase("focus");
  }
  syncTicker();
}

/** Abandon the focus session (a failure), or end a break early. */
function abandon(): void {
  if (phase === "focus") {
    mode = "lost";
    eventEndsAt = Date.now() + EVENT_MS;
  } else {
    if (phase === "long") {
      round = 0;
      saveProgress();
    }
    setPhase("focus");
  }
}

/** Skip to the next phase, without reward. */
function skip(): void {
  if (phase === "focus") setPhase(round + 1 >= config.rounds ? "long" : "short");
  else {
    if (phase === "long") {
      round = 0;
      saveProgress();
    }
    setPhase("focus");
  }
}

function nudge(delta: number): void {
  if (mode === "ready") {
    total = Math.min(LIMITS[phase], Math.max(MIN, total + delta * MIN));
    leftMs = total * 1000;
    touched = true;
  } else if (mode === "paused") {
    const left = Math.min(LIMITS[phase], Math.max(MIN, Math.ceil(leftMs / 1000) + delta * MIN));
    total = Math.max(total + (left - Math.ceil(leftMs / 1000)), left);
    leftMs = left * 1000;
  }
}

function nextTheme(): void {
  themeIndex = (themeIndex + 1) % THEMES.length;
  banner = THEMES[themeIndex].name;
  if (bannerTimer !== null) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    bannerTimer = null;
    banner = null;
    draw();
  }, BANNER_MS);
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    writeStored("theme", String(themeIndex));
  }, SAVE_DELAY_MS);
}

// ---------------------------------------------------------------- entry point

function main(): void {
  restore();
  restoreStats();
  setPhase("focus");
  draw();

  // Settings arrive a moment later; apply them unless the user already turned the wheel.
  void loadValues()
    .then((values) => {
      if (!values) return;
      applySettings(values);
      if (mode === "ready" && !touched) setPhase(phase);
      draw();
    })
    .catch(report);

  let quitting = false;
  const unbind = listen("input", (event) => {
    if (quitting) return;

    if (event.key === "back") {
      if (event.action !== "short") return;
      quitting = true;
      if (ticker !== null) clearInterval(ticker);
      ticker = null;
      if (bannerTimer !== null) clearTimeout(bannerTimer);
      bannerTimer = null;
      if (saveTimer !== null) {
        clearTimeout(saveTimer);
        saveTimer = null;
        writeStored("theme", String(themeIndex));
      }
      // Not detached from inside the handler itself: it is the last handle, and the app stops on the spot.
      setTimeout(unbind, 0);
      return;
    }

    if (event.key === "encoder") {
      nudge(event.delta);
    } else if (event.key === "start") {
      if (event.action === "short") {
        if (mode === "ready") start();
        else if (mode === "running") pause();
        else if (mode === "paused") start();
        else afterEvent();
      } else if (event.action === "long") {
        if (mode === "running" || mode === "paused") {
          demoRun = false;
          abandon();
        } else if (mode === "ready" && phase === "focus") quickDemo();
        else return;
      } else return;
    } else if (event.key === "ok") {
      if (event.action === "short") nextTheme();
      else if (event.action === "long") skip();
      else return;
    } else return;

    syncTicker();
    draw();
  });
}

main();
