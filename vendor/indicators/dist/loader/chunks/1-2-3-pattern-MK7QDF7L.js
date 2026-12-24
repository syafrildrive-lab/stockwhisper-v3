import {
  foregroundColorOf,
  tickerOf
} from "./chunk-H55OUSQC.js";

// src/community/1-2-3-pattern.ts
import {
  ta,
  Series,
  callsite,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  prd: 10,
  showBreak: true,
  showPattern: true,
  showPvts: false,
  visuell: "Diamond",
  colBull: "#31BE0C",
  colBear: "#DF3D3D",
  size: "tiny"
};
var inputConfig = [
  { id: "prd", type: "int", title: "Period", defval: 10, tooltip: "Pivot period" },
  { id: "showBreak", type: "bool", title: "Show Break", defval: true, inline: "break" },
  { id: "showPattern", type: "bool", title: "Show Pattern", defval: true, tooltip: "Show the 1-2-3 Pattern" },
  { id: "showPvts", type: "bool", title: "Show Pivots", defval: false, tooltip: "Enable the HH/HL/LL/LH labels" },
  {
    id: "visuell",
    type: "string",
    title: "",
    defval: "Diamond",
    options: ["Diamond", "XCross", "Cross", "Flag", "Square"],
    inline: "break"
  },
  { id: "colBull", type: "color", title: "", defval: "#31BE0C", inline: "break" },
  { id: "colBear", type: "color", title: "", defval: "#DF3D3D", inline: "break" },
  {
    id: "size",
    type: "string",
    title: "",
    defval: "tiny",
    options: ["tiny", "small", "normal", "large", "huge"],
    inline: "break",
    tooltip: "Show pattern break, set the size, and coloring"
  }
];
var plotConfig = [];
var metadata = {
  title: "1-2-3 Pattern (Expo)",
  shortTitle: "1-2-3 Pattern (Expo)",
  overlay: true
};
var MAX_OBJECTS = 500;
var V5_LABEL_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var SHAPES = {
  Diamond: "diamond",
  XCross: "xcross",
  Cross: "cross",
  Flag: "flag",
  Square: "square"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = cfg.prd;
  const shape = SHAPES[cfg.visuell];
  const fg = foregroundColorOf(chart);
  const ticker = tickerOf(chart);
  const alertCalls = [];
  const pvtHi = ta.pivothigh(new Series(bars, (b) => b.high), prd, prd).toArray();
  const pvtLo = ta.pivotlow(new Series(bars, (b) => b.low), prd, prd).toArray();
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const pvts = [0, 0, 0];
  const idx = [0, 0, 0];
  let pos = 0;
  let pattern = true;
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  let prevP1 = NaN;
  const push = (price, index) => {
    pvts.pop();
    idx.pop();
    pvts.unshift(price);
    idx.unshift(index);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const hi = pvtHi[i] ?? NaN;
    const lo = pvtLo[i] ?? NaN;
    if (!isNaN(hi) && pos <= 0) {
      const price = bars[i - prd].high;
      if (cfg.showPvts) {
        label.new(i - prd, price, gt(hi, pvts[1]) ? "HH" : "LH", "bar_index", "price", "transparent", "label_down", fg);
      }
      push(price, i - prd);
      pos = 1;
    }
    if (!isNaN(lo) && pos >= 0) {
      const price = bars[i - prd].low;
      if (cfg.showPvts) {
        label.new(i - prd, price, gt(lo, pvts[1]) ? "HL" : "LL", "bar_index", "price", "transparent", "label_up", fg);
      }
      push(price, i - prd);
      pos = -1;
    }
    const up = crossUp(b.high, pvts[1]);
    if (up && pattern) {
      if (gt(pvts[0], pvts[2]) && lt(pvts[0], pvts[1])) {
        if (cfg.showBreak) {
          label.new(i, b.high, "", "bar_index", "price", cfg.colBull, shape, V5_LABEL_TEXT, cfg.size);
          line.new(idx[1], pvts[1], i, pvts[1], "bar_index", "none", fg, "dashed");
        }
        if (cfg.showPattern) {
          label.new(idx[2], pvts[2], "1", "bar_index", "price", "transparent", "label_up", fg);
          label.new(idx[1], pvts[1], "2", "bar_index", "price", "transparent", "label_down", fg);
          label.new(idx[0], pvts[0], "3", "bar_index", "price", "transparent", "label_up", fg);
          line.new(idx[2], pvts[2], idx[1], pvts[1], "bar_index", "none", fg);
          line.new(idx[1], pvts[1], idx[0], pvts[0], "bar_index", "none", fg);
        }
        alertCalls.push({ time: b.time, message: "Bullish 1-2-3 Pattern Identified on: " + ticker, freq: "once_per_bar_close" });
        pattern = false;
      }
    }
    const down = crossDown(b.low, pvts[1]);
    if (down && pattern) {
      if (lt(pvts[0], pvts[2]) && gt(pvts[0], pvts[1])) {
        if (cfg.showBreak) {
          label.new(i, b.low, "", "bar_index", "price", cfg.colBear, shape, V5_LABEL_TEXT, cfg.size);
          line.new(idx[1], pvts[1], i, pvts[1], "bar_index", "none", fg, "dashed");
        }
        if (cfg.showPattern) {
          label.new(idx[2], pvts[2], "1", "bar_index", "price", "transparent", "label_down", fg);
          label.new(idx[1], pvts[1], "2", "bar_index", "price", "transparent", "label_up", fg);
          label.new(idx[0], pvts[0], "3", "bar_index", "price", "transparent", "label_down", fg);
          line.new(idx[2], pvts[2], idx[1], pvts[1], "bar_index", "none", fg);
          line.new(idx[1], pvts[1], idx[0], pvts[0], "bar_index", "none", fg);
        }
        alertCalls.push({ time: b.time, message: "Bearish 1-2-3 Pattern Identified on: " + ticker, freq: "once_per_bar_close" });
        pattern = false;
      }
    }
    const change = pvts[1] - prevP1;
    if (!isNaN(change) && change !== 0)
      pattern = true;
    prevP1 = pvts[1];
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alertCalls
  };
}
var Pattern123 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  Pattern123,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
