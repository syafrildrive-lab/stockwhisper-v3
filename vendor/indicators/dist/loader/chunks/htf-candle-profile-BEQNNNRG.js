import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  periodChanges,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/htf-candle-profile.ts
import {
  ta,
  str,
  color,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  tf: "W",
  offset: 5,
  minPeriod: 50,
  dHigh: true,
  dLow: true,
  dClose: true,
  dOpen: true,
  dPoc: true,
  bullishColor: "#4CAF50",
  bearishColor: "#F23645"
};
var LEVELS = "Levels";
var inputConfig = [
  { id: "tf", type: "timeframe", title: "TimeFrame", defval: "W", options: ["D", "W", "M"], tooltip: "Daily, Weekly, Monthly" },
  { id: "offset", type: "int", title: "Profile Offset", defval: 5 },
  {
    id: "minPeriod",
    type: "int",
    title: "Min Period Profile",
    defval: 50,
    min: 10,
    tooltip: "Defines how many bars must pass before calculating the HTF candle profile to ensure enough data for accurate volume distribution."
  },
  { id: "dHigh", type: "bool", title: "High", defval: true, group: LEVELS, inline: "Levels" },
  { id: "dLow", type: "bool", title: "Low", defval: true, group: LEVELS, inline: "Levels" },
  { id: "dClose", type: "bool", title: "Close", defval: true, group: LEVELS, inline: "Levels" },
  { id: "dOpen", type: "bool", title: "Open", defval: true, group: LEVELS, inline: "Levels" },
  { id: "dPoc", type: "bool", title: "PoC", defval: true, group: LEVELS, inline: "Levels", tooltip: "HTF Levels" },
  { id: "bullishColor", type: "color", title: "", defval: "#4CAF50", inline: "candle" },
  { id: "bearishColor", type: "color", title: "", defval: "#F23645", inline: "candle" }
];
var plotConfig = [];
var shapeConfig = [
  { id: "char0", kind: "char", title: "TimeFrame", char: "W", location: "bottom", color: "#2962ff", size: "small" }
];
var barColorConfig = [{ id: "bgcolor0", kind: "bgcolor", title: "Background Color" }];
var drawingKinds = ["line", "box", "label"];
var metadata = {
  title: "HTF Candle Profile [ChartPrime]",
  shortTitle: "HTF Candle Profile [ChartPrime]",
  overlay: true
};
var SHOW_LAST = 1e3;
var gt = (a, b) => a - b > 1e-10;
var le = (a, b) => a - b <= 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const ms = chart?.timeUnit === "ms" || n > 0 && bars[0].time >= 1e12;
  const changeBg = String(color.new(fg, 90));
  const changes = n > 0 ? periodChanges(bars, cfg.tf, chart) : [];
  const atr = ta.atr(bars, 200).toArray().map((v) => v ?? NaN);
  const markers = [];
  const bgColors = [];
  const start = [];
  const O = [];
  const C = [];
  let period = 0;
  let Op = NaN;
  let Cl = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const changed = i > 0 && changes[i - 1];
    if (changed) {
      O.push(b.open);
      C.push(b.close);
      start.push(i);
    }
    if (start.length > 1) {
      if (i - start[start.length - 1] < cfg.minPeriod) {
        period = i - start[start.length - 2];
        Op = O[O.length - 2];
        Cl = C[C.length - 1];
      } else {
        period = i - start[start.length - 1];
        Op = O[O.length - 1];
        Cl = b.close;
      }
    }
    if (i >= n - SHOW_LAST) {
      if (changed)
        bgColors.push({ id: "bgcolor0", time: b.time, color: changeBg });
      if (changed) {
        markers.push({ id: "char0", time: b.time, position: "bottom", shape: "circle", char: cfg.tf, color: fg, size: "small" });
      }
    }
  }
  resetDrawings({ line: 500, box: 500, label: 50, polyline: 100 });
  if (n > 0) {
    const L = n - 1;
    setDrawingBar(L, true);
    const HL = [];
    for (let i = 0; i <= period; i++) {
      HL.push(L - i >= 0 ? bars[L - i].high : NaN);
      HL.push(L - i >= 0 ? bars[L - i].low : NaN);
    }
    const vals = HL.filter((v) => !Number.isNaN(v));
    const max = vals.length ? Math.max(...vals) : NaN;
    const min = vals.length ? Math.min(...vals) : NaN;
    const atrL = atr[L] * 0.3;
    const height = max - min;
    const size = Math.ceil(height / atrL);
    const step = height / size;
    if (!(size > 0)) {
      throw new Error(`Index 0 is out of bounds, array size is 0`);
    }
    const binsVol = new Array(size).fill(0);
    for (let k = 0; k <= period; k++) {
      const close = L - k >= 0 ? bars[L - k].close : NaN;
      const vol = L - k >= 0 ? bars[L - k].volume ?? NaN : NaN;
      for (let i = 0; i <= size - 1; i++) {
        const loww = min + step * i;
        const mid = loww + step / 2;
        if (le(Math.abs(close - mid), step))
          binsVol[i] = binsVol[i] + vol;
      }
    }
    const binsDefined = binsVol.filter((v) => !Number.isNaN(v));
    const binsMax = binsDefined.length ? Math.max(...binsDefined) : NaN;
    const barColor = gt(Cl, Op) ? cfg.bullishColor : cfg.bearishColor;
    const faded = color.new(barColor, 90);
    for (let i = 0; i <= size - 1; i++) {
      const bot = min + step * i;
      const top = bot + step;
      const volumeVal = Math.trunc(binsVol[i] / binsMax * 50);
      const indx = L + 50 + cfg.offset;
      const bgColor = String(color.from_gradient(volumeVal, 0, 50, faded, barColor));
      box.new(indx, top, indx - volumeVal, bot, bg, 1, "solid", "none", "bar_index", bgColor);
      if (volumeVal === 50 && cfg.dPoc) {
        const y = (bot + top) / 2;
        line.new(indx - volumeVal, y, L - period, y, "bar_index", "none", barColor);
        label.new(
          L - period,
          (top + bot) / 2,
          str.tostring(binsVol[i], "volume"),
          "bar_index",
          "price",
          "transparent",
          "label_right",
          fg
        );
      }
    }
    const indxBar = L + 55 + cfg.offset;
    line.new(indxBar, max, indxBar, min, "bar_index", "none", barColor);
    line.new(indxBar, Cl, indxBar, Op, "bar_index", "none", barColor, "solid", 10);
    if (cfg.dHigh) {
      label.new(indxBar, max, "High: " + str.tostring(max), "bar_index", "price", "transparent", "label_down", fg);
      line.new(L - period, max, indxBar, max, "bar_index", "none", barColor, "dashed");
    }
    if (cfg.dLow) {
      label.new(indxBar, min, "Low: " + str.tostring(min), "bar_index", "price", "transparent", "label_up", fg);
      line.new(L - period, min, indxBar, min, "bar_index", "none", barColor, "dashed");
    }
    if (cfg.dClose) {
      label.new(indxBar, Cl, "Close: " + str.tostring(Cl), "bar_index", "price", "transparent", "label_left", fg);
      line.new(L - period, Cl, indxBar, Cl, "bar_index", "none", barColor, "dotted");
    }
    if (cfg.dOpen) {
      label.new(indxBar, Op, "Open: " + str.tostring(Op), "bar_index", "price", "transparent", "label_left", fg);
      line.new(L - period, Op, indxBar, Op, "bar_index", "none", barColor, "dotted");
    }
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars, ms ? "ms" : "s");
  resetDrawings();
  if (n > 1) {
    const lastTime = bars[n - 1].time;
    const future = /* @__PURE__ */ new Map();
    for (let k = 1; k <= 60 + Math.max(0, cfg.offset); k++)
      future.set(barTime(bars, n - 1 + k), timeAfterLastBar(bars, k, chart));
    const at = (t) => t > lastTime ? future.get(t) ?? t : t;
    for (const l of drawn.lines ?? []) {
      l.time1 = at(l.time1);
      l.time2 = at(l.time2);
    }
    for (const b of drawn.boxes ?? []) {
      b.time1 = at(b.time1);
      b.time2 = at(b.time2);
    }
    for (const l of drawn.labels ?? [])
      l.time = at(l.time);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    bgColors,
    ...drawn
  };
}
var HtfCandleProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  barColorConfig,
  drawingKinds
};
export {
  HtfCandleProfile,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
