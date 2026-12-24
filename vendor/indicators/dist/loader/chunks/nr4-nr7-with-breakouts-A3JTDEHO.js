import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/nr4-nr7-with-breakouts.ts
import {
  ta,
  callsite,
  Series,
  timeframe,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  tf: "D",
  ptype: "NR4/NR7",
  sigTog: true,
  sigSize: "Small",
  upSigColor: "#089981",
  downSigColor: "#f23645",
  nr4Color: "rgba(102, 187, 106, 0.3)",
  nr7Color: "rgba(255, 238, 88, 0.3)",
  rngColor: "#787b86"
};
var inputConfig = [
  {
    id: "tf",
    type: "timeframe",
    title: "Timeframe",
    defval: "D",
    group: "Patterns",
    tooltip: "Sets the HTF to identify NR4 and NR7 on."
  },
  {
    id: "ptype",
    type: "string",
    title: "Pattern Type",
    defval: "NR4/NR7",
    options: ["NR4/NR7", "NR4", "NR7"],
    group: "Patterns"
  },
  { id: "sigTog", type: "bool", title: "Show Breakout Signals", defval: true, group: "Breakout Signals" },
  {
    id: "sigSize",
    type: "string",
    title: "Signal Size",
    defval: "Small",
    options: ["Tiny", "Small", "Normal", "Large", "Huge"],
    group: "Breakout Signals"
  },
  { id: "upSigColor", type: "color", title: "Up Color", defval: "#089981", group: "Breakout Signals", inline: "Colors" },
  { id: "downSigColor", type: "color", title: "Down Color", defval: "#f23645", group: "Breakout Signals", inline: "Colors" },
  { id: "nr4Color", type: "color", title: "NR4 Pattern", defval: "rgba(102, 187, 106, 0.3)", group: "Style" },
  { id: "nr7Color", type: "color", title: "NR7 Pattern", defval: "rgba(255, 238, 88, 0.3)", group: "Style" },
  { id: "rngColor", type: "color", title: "Range Color", defval: "#787b86", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "NR4 & NR7 with Breakouts [LuxAlgo]",
  shortTitle: "LuxAlgo - NR4/NR7 w/ Breakouts",
  overlay: true
};
var MAX_OBJECTS = 500;
var MAX_POLYLINES = 100;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var INVIS = "rgba(0, 0, 0, 0)";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tf = cfg.tf;
  const sigSize = cfg.sigSize.toLowerCase();
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS, polyline: MAX_POLYLINES });
  const chartTf = chartTimeframe(bars, chart);
  const same = tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
  if (!same && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`NR4 & NR7 with Breakouts: the timeframe ${tf} is lower than the chart timeframe ${chartTf}; its bars are not available (choose a timeframe of at least ${chartTf})`);
  }
  let htf;
  let group;
  if (same) {
    htf = bars;
    group = bars.map((_b, i) => i);
  } else {
    const s = higherTimeframeBars(bars, tf, chart);
    htf = s.htf;
    group = s.group;
  }
  const rng = htf.map((b) => b.high - b.low);
  const lst4 = ta.lowest(new Series(htf, (_b, j) => rng[j]), 4).toArray();
  const lst7 = ta.lowest(new Series(htf, (_b, j) => rng[j]), 7).toArray();
  const nr7Pattern = rng.map((r, j) => cfg.ptype !== "NR4" && eq(r, lst7[j] ?? NaN));
  const nr4Pattern = rng.map((r, j) => cfg.ptype !== "NR7" && eq(r, lst4[j] ?? NaN) && !nr7Pattern[j]);
  const newTf = same ? bars.map((_b, i) => i > 0) : periodChanges(bars, tf, chart);
  let downCheck = false;
  let upCheck = false;
  let upFired = false;
  let downFired = false;
  const bx = varDrawing();
  const hLn = varDrawing();
  const lLn = varDrawing();
  const mLn = varDrawing();
  let rh = NaN;
  let rl = NaN;
  const crossDown = callsite.crossunder();
  const crossUp = callsite.crossover();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const g = group[i] - 1;
    const nr4 = g >= 0 && nr4Pattern[g];
    const nr7 = g >= 0 && nr7Pattern[g];
    const ph = g >= 0 ? htf[g].high : NaN;
    const pl = g >= 0 ? htf[g].low : NaN;
    const NR = nr4 || nr7;
    if (NR) {
      rh = ph;
      rl = pl;
    }
    const mid = (rh + rl) / 2;
    const isNewTf = newTf[i];
    if (isNewTf && NR) {
      if (bx.value) {
        box.set_top(bx.value, rh);
        box.set_bottom(bx.value, rl);
        box.set_right(bx.value, i);
        box.set_bgcolor(bx.value, nr4 ? cfg.nr4Color : cfg.nr7Color);
      }
      upCheck = true;
      downCheck = true;
      hLn.value = line.new(i, rh, i + 1, rh, "bar_index", "none", cfg.rngColor);
      lLn.value = line.new(i, rl, i + 1, rl, "bar_index", "none", cfg.rngColor);
      mLn.value = line.new(i, mid, i + 1, mid, "bar_index", "none", cfg.rngColor, "dashed");
    }
    if (isNewTf) {
      upFired = false;
      downFired = false;
      bx.value = box.new(i, b.high, i, b.low, void 0, 0, void 0, void 0, void 0, INVIS);
    }
    if (gt(b.close, mid) && !downCheck)
      downCheck = true;
    let downSignal = false;
    if (crossDown(b.close, rl) && downCheck) {
      downSignal = true;
      downCheck = false;
      downFired = true;
    }
    if (lt(b.close, mid) && !upCheck)
      upCheck = true;
    let upSignal = false;
    if (crossUp(b.close, rh) && upCheck) {
      upSignal = true;
      upCheck = false;
      upFired = true;
    }
    if (NR || upFired || downFired) {
      if (hLn.value)
        line.set_x2(hLn.value, i);
      if (lLn.value)
        line.set_x2(lLn.value, i);
      if (mLn.value)
        line.set_x2(mLn.value, i);
    }
    if (upSignal && cfg.sigTog) {
      label.new(i, rl, "\n\u25B2", "bar_index", "price", INVIS, "label_center", cfg.upSigColor, sigSize);
    }
    if (downSignal && cfg.sigTog) {
      label.new(i, rh, "\u25BC\n", "bar_index", "price", INVIS, "label_center", cfg.downSigColor, sigSize);
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var Nr4Nr7WithBreakouts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Nr4Nr7WithBreakouts,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
