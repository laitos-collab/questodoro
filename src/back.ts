// The back display: 160x80 in gray, the right 12 px belong to the firmware's status bar.
import { box, clock, elapsed, text, type El, type Theme, type View } from "./view";

const WHITE = "#FFFFFFFF";
const DIM = "#909090FF";
const DARK = "#303030FF";
const W = 148;

export interface Stats {
  today: number; // focus sessions finished today
  week: number; // and this week (Monday to Sunday)
}

export function backScreen(v: View, theme: Theme, stats: Stats): El[] {
  const phase = v.phase === "focus" ? "FOCUS" : v.phase === "short" ? "SHORT BREAK" : "LONG BREAK";
  let state = "";
  if (v.mode === "paused") state = "PAUSED - START TO RESUME";
  else if (v.mode === "ready") state = "START TO BEGIN";
  else if (v.mode === "won") state = v.phase === "focus" ? "SESSION DONE!" : "BREAK OVER";
  else if (v.mode === "lost") state = "SESSION ABANDONED";

  const els: El[] = [
    text("b_title", theme.name, "bold", 4, 1, WHITE, "top_left", "back"),
    text("b_phase", phase, "small", W - 4, 2, DIM, "top_right", "back"),
    text("b_time", clock(v.left), "extra_large", W / 2, 30, WHITE, "center", "back"),
    box("b_bar_bg", 4, 44, W - 8, 4, DARK, "back"),
    text("b_stats", `TODAY ${stats.today}   THIS WEEK ${stats.week}`, "tiny", 4, 63, WHITE, "top_left", "back"),
    text("b_info", `ROUND ${v.round}/${v.rounds}   ${theme.lootName} ${v.loot}`, "small", 4, 70, DIM, "top_left", "back"),
  ];
  const w = Math.round((W - 8) * elapsed(v));
  if (w > 0) els.push(box("b_bar", 4, 44, w, 4, WHITE, "back", 1));
  if (state) els.push(text("b_state", state, "small", W / 2, 52, WHITE, "top_mid", "back"));
  return els;
}
