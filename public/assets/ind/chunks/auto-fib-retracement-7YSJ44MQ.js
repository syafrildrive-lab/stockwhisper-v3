import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";

// src/standard/auto-fib-retracement.ts
import {
  ZigZag as ZigZagEngine,
  color,
  drawingOutputs,
  holdDrawing,
  label,
  line,
  linefill,
  resetDrawings,
  setDrawingBar,
  str,
  ta
} from "oakscriptjs";
var LEVEL_KEYS = [
  "0",
  "0_236",
  "0_382",
  "0_5",
  "0_618",
  "0_65",
  "0_786",
  "1",
  "1_272",
  "1_414",
  "1_618",
  "1_65",
  "2_618",
  "2_65",
  "3_618",
  "3_65",
  "4_236",
  "4_618",
  "neg_0_236",
  "neg_0_382",
  "neg_0_618",
  "neg_0_65"
];
var LEVEL_DEFAULTS = {
  "0": [true, 0, "#787b86"],
  "0_236": [true, 0.236, "#f44336"],
  "0_382": [true, 0.382, "#81c784"],
  "0_5": [true, 0.5, "#4caf50"],
  "0_618": [true, 0.618, "#009688"],
  "0_65": [false, 0.65, "#009688"],
  "0_786": [true, 0.786, "#64b5f6"],
  "1": [true, 1, "#787b86"],
  "1_272": [false, 1.272, "#81c784"],
  "1_414": [false, 1.414, "#f44336"],
  "1_618": [true, 1.618, "#2962ff"],
  "1_65": [false, 1.65, "#2962ff"],
  "2_618": [true, 2.618, "#f44336"],
  "2_65": [false, 2.65, "#f44336"],
  "3_618": [true, 3.618, "#9c27b0"],
  "3_65": [false, 3.65, "#9c27b0"],
  "4_236": [true, 4.236, "#e91e63"],
  "4_618": [false, 4.618, "#81c784"],
  neg_0_236: [false, -0.236, "#f44336"],
  neg_0_382: [false, -0.382, "#81c784"],
  neg_0_618: [false, -0.618, "#009688"],
  neg_0_65: [false, -0.65, "#009688"]
};
var LEVEL_INLINE = {
  "0": "Level0",
  "0_236": "Level0",
  "0_382": "Level1",
  "0_5": "Level1",
  "0_618": "Level2",
  "0_65": "Level2",
  "0_786": "Level3",
  "1": "Level3",
  "1_272": "Level4",
  "1_414": "Level4",
  "1_618": "Level5",
  "1_65": "Level5",
  "2_618": "Level6",
  "2_65": "Level6",
  "3_618": "Level7",
  "3_65": "Level7",
  "4_236": "Level8",
  "4_618": "Level8",
  neg_0_236: "Level9",
  neg_0_382: "Level9",
  neg_0_618: "Level10",
  neg_0_65: "Level10"
};
var PROCESS_ORDER = [
  "neg_0_65",
  "neg_0_618",
  "neg_0_382",
  "neg_0_236",
  "0",
  "0_236",
  "0_382",
  "0_5",
  "0_618",
  "0_65",
  "0_786",
  "1",
  "1_272",
  "1_414",
  "1_618",
  "1_65",
  "2_618",
  "2_65",
  "3_618",
  "3_65",
  "4_236",
  "4_618"
];
var levelDefaults = Object.fromEntries(
  LEVEL_KEYS.flatMap((k) => {
    const [show, value, css] = LEVEL_DEFAULTS[k];
    return [[`show_${k}`, show], [`value_${k}`, value], [`color_${k}`, css]];
  })
);
var defaultInputs = {
  thresholdMultiplier: 3,
  depth: 10,
  reverse: false,
  extendLeft: false,
  extendRight: true,
  prices: true,
  levels: true,
  levelsFormat: "Values",
  labelsPosition: "Left",
  backgroundTransparency: 85,
  ...levelDefaults
};
var DEV_TOOLTIP = "Deviation is a multiplier that affects how much the price should deviate from the previous pivot in order for the bar to become a new pivot.";
var DEPTH_TOOLTIP = "The minimum number of bars that will be taken into account when calculating the indicator.";
var inputConfig = [
  { id: "thresholdMultiplier", type: "float", title: "Deviation", defval: 3, min: 0, tooltip: DEV_TOOLTIP },
  { id: "depth", type: "int", title: "Depth", defval: 10, min: 2, tooltip: DEPTH_TOOLTIP },
  { id: "reverse", type: "bool", title: "Reverse", defval: false, display: "data_window" },
  {
    id: "extendLeft",
    type: "bool",
    title: "Extend Left\u2007\u2007\u2007\u2007|\u2007\u2007\u2007\u2007Extend Right",
    defval: false,
    inline: "Extend Lines",
    display: "none"
  },
  { id: "extendRight", type: "bool", title: "", defval: true, inline: "Extend Lines", display: "none" },
  { id: "prices", type: "bool", title: "Show Prices", defval: true, display: "data_window" },
  { id: "levels", type: "bool", title: "Show Levels", defval: true, inline: "Levels", display: "data_window" },
  {
    id: "levelsFormat",
    type: "string",
    title: "",
    defval: "Values",
    options: ["Values", "Percent"],
    inline: "Levels",
    display: "data_window",
    active: "levels"
  },
  { id: "labelsPosition", type: "string", title: "Labels Position", defval: "Left", options: ["Left", "Right"], display: "data_window" },
  { id: "backgroundTransparency", type: "int", title: "Background Transparency", defval: 85, min: 0, max: 100, display: "data_window" },
  ...LEVEL_KEYS.flatMap((k) => {
    const [show, value, css] = LEVEL_DEFAULTS[k];
    const inline = LEVEL_INLINE[k];
    return [
      { id: `show_${k}`, type: "bool", title: "", defval: show, inline, display: "data_window" },
      // input(0) and input(1) are int inputs, the other values float inputs
      { id: `value_${k}`, type: Number.isInteger(value) ? "int" : "float", title: "", defval: value, inline, display: "data_window", active: `show_${k}` },
      { id: `color_${k}`, type: "color", title: "", defval: css, inline, display: "data_window", active: `show_${k}` }
    ];
  })
];
var plotConfig = [];
var metadata = {
  title: "Auto Fib Retracement",
  shortTitle: "Auto Fib Retracement",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var LABEL_PAD = "\n " + "\u200F  ".repeat(34) + "\u200F \n";
var NOT_ENOUGH_DATA = "Not enough data to calculate Auto Fib Retracement on the current symbol. Change the chart's timeframe to a lower one or select a smaller calculation depth using the indicator's `Depth` settings.";
var GRAY = "#787B86";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tick = mintickOf(chart);
  const meta = { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay };
  if (n === 0)
    return { metadata: meta, plots: {}, lines: [], labels: [], linefills: [], alertCalls: [] };
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const timeMs = (t) => t * toMs;
  const extending = cfg.extendLeft && cfg.extendRight ? "both" : cfg.extendLeft ? "left" : cfg.extendRight ? "right" : "none";
  const atr = ta.atr(bars, 10).toArray().map((v) => v ?? NaN);
  const fmt = (v) => str.tostring(v, "mintick", tick);
  const left = cfg.labelsPosition === "Left";
  resetDrawings();
  const zigZag = new ZigZagEngine({ devThreshold: cfg.thresholdMultiplier, depth: cfg.depth, extendLast: false });
  const pivotLines = [];
  const startOf = (p) => p === zigZag.pivots[0] ? p.end : p.start;
  let lastP = null;
  let lineLast = null;
  let startPrice = NaN;
  let height = NaN;
  const levelLines = /* @__PURE__ */ new Map();
  const levelLabels = /* @__PURE__ */ new Map();
  const alertCalls = [];
  const ticker = tickerOf(chart);
  const levelTexts = /* @__PURE__ */ new Map();
  const levelText = (k, m, r) => {
    const last = levelTexts.get(k);
    if (last && Object.is(last.r, r))
      return last.text;
    const lv = cfg.levelsFormat === "Values" ? str.tostring(m) : str.tostring(m * 100) + "%";
    const txt = (cfg.levels ? lv : "") + (cfg.prices ? "(" + fmt(r) + ")" : "");
    const text = (left ? txt : "       " + txt) + LABEL_PAD;
    levelTexts.set(k, { r, text });
    return text;
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (i === n - 1 && zigZag.pivots.length < 2) {
      setDrawingBar(null);
      throw new Error(NOT_ENOUGH_DATA);
    }
    zigZag.settings.devThreshold = atr[i] / bars[i].close * 100 * cfg.thresholdMultiplier;
    const before = zigZag.pivots.length;
    const lastEnd = before > 0 ? zigZag.pivots[before - 1].end : null;
    const changed = zigZag.update(bars[i], i);
    if (before > 0 && zigZag.pivots[before - 1].end !== lastEnd) {
      const p = zigZag.pivots[before - 1];
      const ln = pivotLines[before - 1];
      if (before === 1)
        line.set_xy1(ln, timeMs(p.end.time), p.end.price);
      line.set_xy2(ln, timeMs(p.end.time), p.end.price);
    }
    for (let k = before; k < zigZag.pivots.length; k++) {
      const p = zigZag.pivots[k];
      const s2 = startOf(p);
      pivotLines.push(line.new(timeMs(s2.time), s2.price, timeMs(p.end.time), p.end.price, "bar_time", "none", "transparent", "solid", 2));
    }
    if (changed) {
      lastP = zigZag.lastPivot();
      if (lastP) {
        const s2 = startOf(lastP);
        if (!lineLast) {
          lineLast = holdDrawing(
            line.new(timeMs(s2.time), s2.price, timeMs(lastP.end.time), lastP.end.price, "bar_time", "none", GRAY, "dashed", 1)
          );
        } else {
          line.set_xy1(lineLast, timeMs(s2.time), s2.price);
          line.set_xy2(lineLast, timeMs(lastP.end.time), lastP.end.price);
        }
        startPrice = cfg.reverse ? s2.price : lastP.end.price;
        const endPrice = cfg.reverse ? lastP.end.price : s2.price;
        height = (gt(startPrice, endPrice) ? -1 : 1) * Math.abs(startPrice - endPrice);
      }
    }
    if (!lastP)
      continue;
    const s = startOf(lastP);
    const e = lastP.end;
    let other = null;
    for (const k of PROCESS_ORDER) {
      if (!cfg[`show_${k}`])
        continue;
      const m = cfg[`value_${k}`];
      const css = cfg[`color_${k}`];
      const r = startPrice + height * m;
      const c0 = bars[i].close;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      if (gt(r, c0) && gt(c1, r) || gt(c0, r) && gt(r, c1)) {
        alertCalls.push({ time: bars[i].time, message: "Autofib: " + ticker + " crossing level " + str.tostring(m), freq: "once_per_bar" });
      }
      let id = levelLines.get(k);
      if (!id) {
        id = holdDrawing(line.new(timeMs(s.time), s.price, timeMs(bars[i].time), r, "bar_time", extending, css, "solid", 1));
        levelLines.set(k, id);
      }
      line.set_xy1(id, timeMs(s.time), r);
      line.set_xy2(id, timeMs(e.time), r);
      const text = levelText(k, m, r);
      const x = timeMs(left ? s.time : !cfg.extendRight ? e.time : bars[i].time);
      let lb = levelLabels.get(k);
      if (!lb) {
        lb = holdDrawing(
          label.new(x, r, text, "bar_time", "price", "#00000000", left ? "label_right" : "label_left", css, void 0, left ? "right" : "left")
        );
        levelLabels.set(k, lb);
      }
      label.set_xy(lb, x, r);
      label.set_text(lb, text);
      label.set_textcolor(lb, css);
      if (other)
        linefill.new(id, other, color.new(css, cfg.backgroundTransparency));
      other = id;
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, toMs === 1 ? "ms" : "s");
  return {
    metadata: meta,
    plots: {},
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    linefills: out.linefills ?? [],
    alertCalls
  };
}
var AutoFibRetracement = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction: true };
export {
  AutoFibRetracement,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
