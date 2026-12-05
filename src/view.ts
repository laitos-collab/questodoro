// What the screen is built from, and small helpers that make display elements.
import type { DisplayDrawParams } from "@busy-app/busy-lib";
import { xpmOf } from "./sprites";

/** One DisplayDraw element. */
export type El = DisplayDrawParams["elements"][number];

export type Phase = "focus" | "short" | "long";

/**
 * - `ready`: waiting for Start, the phase's full time shown.
 * - `running` / `paused`: the phase is under way.
 * - `won`: a phase just ended; the theme celebrates for a few seconds.
 * - `lost`: a focus session was abandoned; the theme shows its failure for a few seconds.
 */
export type Mode = "ready" | "running" | "paused" | "won" | "lost";

/** Everything a theme needs to draw one frame. */
export interface View {
  phase: Phase;
  mode: Mode;
  /** Whole seconds left in the phase. */
  left: number;
  /** Length of the phase, in seconds. */
  total: number;
  /** Focus sessions finished in the current cycle, 0..rounds. */
  round: number;
  /** Focus sessions per cycle, before the long break. */
  rounds: number;
  /** Focus sessions finished with this theme, ever. */
  loot: number;
  /** Animation counter: +1 every second while something moves. */
  tick: number;
  /** A word shown big for a moment instead of the time (the theme's name after switching). */
  banner: string | null;
}

export interface Theme {
  /** Shown on the bar when switching to it: capitals, short. */
  name: string;
  /** What a finished focus session is called on the back screen, e.g. "HUNTS". */
  lootName: string;
  /** Color the status LED blinks when a phase ends. */
  led: string;
  /** The front display, 72x16. */
  front(v: View): El[];
}

/** Elapsed share of the phase, 0..1. */
export function elapsed(v: View): number {
  return v.total > 0 ? Math.min(1, Math.max(0, 1 - v.left / v.total)) : 0;
}

/** "MM:SS", or "H:MM:SS" for an hour or more. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const two = (n: number) => (n < 10 ? "0" : "") + n;
  return h > 0 ? `${h}:${two(m)}:${two(ss)}` : `${two(m)}:${two(ss)}`;
}

export function sprite(id: string, name: string, x: number, y: number, display: Screen = "front"): El {
  return { id, type: "xpmbitmap", data: xpmOf(name), x, y, align: "top_left", display };
}

/**
 * A filled rectangle. `z` matters for overlapping elements: the device does not keep drawing order when it
 * replaces an element, so a bar drawn over its track needs a higher z_index than the track.
 */
export function box(id: string, x: number, y: number, width: number, height: number, color: string, display: Screen = "front", z = 0): El {
  return { id, type: "rectangle", x, y, width, height, fill: "solid", fill_colors: [color], border_width: 0, align: "top_left", display, z_index: z };
}

/** A horizontal gradient bar, drawn over a track (z_index 1). */
export function bar(id: string, x: number, y: number, width: number, height: number, from: string, to: string): El {
  return { id, type: "rectangle", x, y, width, height, fill: "gradient_h", fill_colors: [from, to], border_width: 0, align: "top_left", z_index: 1 };
}

export type Font = "tiny" | "small" | "normal" | "bold" | "large" | "extra_large";
export type Screen = "front" | "back";

/** Text placed by x, y and align; no layout, so no font metrics are needed. */
export function text(
  id: string,
  value: string,
  font: Font,
  x: number,
  y: number,
  color: string,
  align: El["align"] = "top_left",
  display: Screen = "front",
): El {
  return { id, type: "text", text: value, font, color, x, y, align, display };
}

/** True on every other second: for blinking. */
export function blink(v: View): boolean {
  return v.tick % 2 === 0;
}
