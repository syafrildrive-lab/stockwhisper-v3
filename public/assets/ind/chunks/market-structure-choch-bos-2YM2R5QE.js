import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/market-structure-choch-bos.ts
import { ta, math, str, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  length: 5,
  showBull: true,
  bullCss: "#089981",
  showBear: true,
  bearCss: "#F23645",
  showSupport: false,
  supCss: "#089981",
  showResistance: false,
  resCss: "#F23645",
  showDash: false,
  dashLoc: "Top Right",
  textSize: "Small"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 5, min: 3 },
  { id: "showBull", type: "bool", title: "Bullish Structures", defval: true, inline: "bull", group: "Style" },
  { id: "bullCss", type: "color", title: "", defval: "#089981", inline: "bull", group: "Style" },
  { id: "showBear", type: "bool", title: "Bearish Structures", defval: true, inline: "bear", group: "Style" },
  { id: "bearCss", type: "color", title: "", defval: "#F23645", inline: "bear", group: "Style" },
  { id: "showSupport", type: "bool", title: "Support", defval: false, inline: "s", group: "Style" },
  { id: "supCss", type: "color", title: "", defval: "#089981", inline: "s", group: "Style" },
  { id: "showResistance", type: "bool", title: "Resistance", defval: false, inline: "r", group: "Style" },
  { id: "resCss", type: "color", title: "", defval: "#F23645", inline: "r", group: "Style" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: false, group: "Dashboard" },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: "Dashboard"
  },
  { id: "textSize", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], group: "Dashboard" }
];
var plotConfig = [
  { id: "plot0", title: "Resistance Breakout", color: "#089981", lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Support Breakout", color: "#F23645", lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Market Structure CHoCH/BOS (Fractal) [LuxAlgo]",
  shortTitle: "LuxAlgo - Market Structure (Fractal)",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const p = Math.trunc(length / 2);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const signOf = (x) => x.map((v, i) => i === 0 ? NaN : math.sign(v - x[i - 1]));
  const dh = math.sum(signOf(high), p);
  const dl = math.sum(signOf(low), p);
  const highest = ta.highest(new Series(bars, (b) => b.high), length).toArray();
  const lowest = ta.lowest(new Series(bars, (b) => b.low), length).toArray();
  const at = (x, i) => i >= 0 ? x[i] ?? NaN : NaN;
  const held = /* @__PURE__ */ new Set();
  const limit = (list, onDelete) => {
    if (list.length <= MAX_OBJECTS + 5)
      return;
    for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
      if (held.has(list[k]))
        k++;
      else
        onDelete(list.splice(k, 1)[0]);
    }
  };
  const hold = (before, now) => {
    if (before)
      held.delete(before);
    held.add(now);
    return now;
  };
  const lines = [];
  const labels = [];
  const newLine = (x1, x2, y, col, dashed) => {
    const o = { x1, x2, y, color: col, dashed, deleted: false };
    lines.push(o);
    limit(lines, (l) => {
      l.deleted = true;
    });
    return o;
  };
  const newLabel = (l) => {
    labels.push(l);
    limit(labels, () => void 0);
    return l;
  };
  const upper = { value: NaN, loc: NaN, iscrossed: false };
  const lower = { value: NaN, loc: NaN, iscrossed: false };
  let lowerLvl = null;
  let upperLvl = null;
  let msLbl = null;
  let bullMsCount = 0;
  let bearMsCount = 0;
  let bullfCount = 0;
  let bearfCount = 0;
  let brokenSup = false;
  let brokenRes = false;
  let os = 0;
  const crossUp = callsite.crossover();
  const crossDn = callsite.crossunder();
  const resBreak = new Array(n).fill(NaN);
  const supBreak = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const close = bars[i].close;
    const bullf = eq(at(dh, i), -p) && eq(at(dh, i - p), p) && eq(at(high, i - p), at(highest, i));
    const bearf = eq(at(dl, i), p) && eq(at(dl, i - p), -p) && eq(at(low, i - p), at(lowest, i));
    bullfCount += bullf ? 1 : 0;
    bearfCount += bearf ? 1 : 0;
    const brokenRes1 = brokenRes;
    const brokenSup1 = brokenSup;
    if (bullf) {
      upper.value = high[i - p];
      upper.loc = i - p;
      upper.iscrossed = false;
    }
    if (crossUp(close, upper.value) && !upper.iscrossed) {
      newLine(upper.loc, i, upper.value, cfg.showBull ? cfg.bullCss : "transparent", false);
      msLbl = hold(msLbl, newLabel({
        x: Math.trunc((i + upper.loc) / 2),
        y: upper.value,
        text: os === -1 ? "ChoCH" : "BOS",
        textColor: cfg.showBull ? cfg.bullCss : "transparent",
        style: "label_down"
      }));
      let k = 2;
      let min = at(low, i - 1);
      const end = i - upper.loc - 1;
      for (let j = 2; end >= 2 ? j <= end : j >= end; j += end >= 2 ? 1 : -1) {
        min = math.min(at(low, i - j), min);
        k = eq(at(low, i - j), min) ? j : k;
      }
      if (cfg.showSupport) {
        lowerLvl = hold(lowerLvl, newLine(i - k, i, min, cfg.bullCss, true));
        brokenSup = false;
      }
      upper.iscrossed = true;
      bullMsCount += 1;
      os = 1;
    } else if (cfg.showSupport && !brokenSup) {
      if (lowerLvl && !lowerLvl.deleted)
        lowerLvl.x2 = i;
      if (lowerLvl && lt(close, lowerLvl.y))
        brokenSup = true;
    }
    if (bearf) {
      lower.value = low[i - p];
      lower.loc = i - p;
      lower.iscrossed = false;
    }
    if (crossDn(close, lower.value) && !lower.iscrossed) {
      newLine(lower.loc, i, lower.value, cfg.showBear ? cfg.bearCss : "transparent", false);
      newLabel({
        x: Math.trunc((i + lower.loc) / 2),
        y: lower.value,
        text: os === 1 ? "ChoCH" : "BOS",
        textColor: cfg.showBear ? cfg.bearCss : "transparent",
        style: "label_up"
      });
      let k = 2;
      let max = at(high, i - 1);
      const end = i - lower.loc - 1;
      for (let j = 2; end >= 2 ? j <= end : j >= end; j += end >= 2 ? 1 : -1) {
        max = math.max(at(high, i - j), max);
        k = eq(at(high, i - j), max) ? j : k;
      }
      if (cfg.showResistance) {
        upperLvl = hold(upperLvl, newLine(i - k, i, max, cfg.bearCss, true));
        brokenRes = false;
      }
      lower.iscrossed = true;
      bearMsCount += 1;
      os = -1;
    } else if (cfg.showResistance && !brokenRes) {
      if (upperLvl && !upperLvl.deleted)
        upperLvl.x2 = i;
      if (upperLvl && gt(close, upperLvl.y))
        brokenRes = true;
    }
    if (brokenRes && !brokenRes1)
      resBreak[i] = bars[i].low;
    if (brokenSup && !brokenSup1)
      supBreak[i] = bars[i].high;
  }
  const tableSize = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Small" ? "small" : "normal";
  const cells = [];
  if (cfg.showDash && n > 0) {
    cells.push(
      { column: 0, row: 0, text: "Structure To Fractal %", textColor: "#FFFFFF", textSize: tableSize },
      { column: 0, row: 1, text: "Bullish", textColor: "#089981", textSize: tableSize },
      { column: 1, row: 1, text: "Bearish", textColor: "#F23645", textSize: tableSize },
      { column: 0, row: 2, text: str.tostring(bullMsCount / bullfCount * 100, "percent"), textColor: "#089981", textSize: tableSize },
      { column: 1, row: 2, text: str.tostring(bearMsCount / bearfCount * 100, "percent"), textColor: "#F23645", textSize: tableSize }
    );
  }
  const table = {
    position: cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right",
    columns: 2,
    rows: 3,
    cells,
    ...cfg.showDash && n > 0 ? { merges: [{ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 }] } : {},
    bgColor: "#1E222D",
    borderColor: "#373A46",
    borderWidth: 1,
    frameColor: "#373A46",
    frameWidth: 1
  };
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: resBreak[i] })),
      plot1: bars.map((b, i) => ({ time: b.time, value: supBreak[i] }))
    },
    lines: lines.map((l) => ({
      time1: T(l.x1),
      price1: l.y,
      time2: T(l.x2),
      price2: l.y,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {}
    })),
    labels: labels.map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: "transparent",
      textColor: l.textColor,
      style: l.style,
      size: "tiny"
    })),
    tables: [table]
  };
}
var MarketStructureChochBos = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketStructureChochBos,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
