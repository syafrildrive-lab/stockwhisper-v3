import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/fair-value-gap-luxalgo.ts
import {
  str,
  color,
  timeframe,
  box,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  thresholdPer: 0,
  auto: false,
  showLast: 0,
  mitigationLevels: false,
  tf: "",
  extend: 20,
  dynamic: false,
  bullCss: "rgba(8, 153, 129, 0.3)",
  bearCss: "rgba(242, 54, 69, 0.3)",
  showDash: false,
  dashLoc: "Top Right",
  textSize: "Small"
};
var inputConfig = [
  { id: "thresholdPer", type: "float", title: "Threshold %", defval: 0, min: 0, max: 100, step: 0.1, inline: "threshold" },
  { id: "auto", type: "bool", title: "Auto", defval: false, inline: "threshold" },
  { id: "showLast", type: "int", title: "Unmitigated Levels", defval: 0, min: 0 },
  { id: "mitigationLevels", type: "bool", title: "Mitigation Levels", defval: false },
  { id: "tf", type: "timeframe", title: "Timeframe", defval: "" },
  { id: "extend", type: "int", title: "Extend", defval: 20, min: 0, inline: "extend", group: "Style" },
  { id: "dynamic", type: "bool", title: "Dynamic", defval: false, inline: "extend", group: "Style" },
  { id: "bullCss", type: "color", title: "Bullish FVG", defval: "rgba(8, 153, 129, 0.3)", group: "Style" },
  { id: "bearCss", type: "color", title: "Bearish FVG", defval: "rgba(242, 54, 69, 0.3)", group: "Style" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: false, group: "Dashboard" },
  { id: "dashLoc", type: "string", title: "Location", defval: "Top Right", options: ["Top Right", "Bottom Right", "Bottom Left"], group: "Dashboard" },
  { id: "textSize", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], group: "Dashboard" }
];
var plotConfig = [
  { id: "plot0", title: "Bullish FVG Top", color: "transparent", lineWidth: 1 },
  { id: "plot1", title: "Bullish FVG Bottom", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Bearish FVG Top", color: "transparent", lineWidth: 1 },
  { id: "plot3", title: "Bearish FVG Bottom", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Fair Value Gap [LuxAlgo]",
  shortTitle: "LuxAlgo - Fair Value Gap",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Fair Value Gap: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const { htf, latest, first } = higherTimeframeBars(bars, tf, context);
  return { htf: htf.map((b, k) => ({ ...b, time: bars[first[k]].time })), latest };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const { bullCss, bearCss, dynamic } = cfg;
  const { htf, latest } = timeframeBars(bars, cfg.tf, chart);
  if (n > 0 && latest[0] < 0) {
    throw new Error("Error on bar 0: Cannot access the 'fvg.t' field of an undefined object. The object is 'na'.");
  }
  const bullAt = [];
  const bearAt = [];
  const fvgAt = [];
  {
    let newFvg = null;
    let cum = 0;
    for (let k = 0; k < htf.length; k++) {
      const b = htf[k];
      cum += (b.high - b.low) / b.low;
      const threshold = cfg.auto ? cum / k : cfg.thresholdPer / 100;
      const high2 = k >= 2 ? htf[k - 2].high : NaN;
      const low2 = k >= 2 ? htf[k - 2].low : NaN;
      const close1 = k >= 1 ? htf[k - 1].close : NaN;
      const bull = gt(b.low, high2) && gt(close1, high2) && gt((b.low - high2) / high2, threshold);
      const bear = lt(b.high, low2) && lt(close1, low2) && gt((low2 - b.high) / b.high, threshold);
      if (bull)
        newFvg = { max: b.low, min: high2, isbull: true, t: b.time };
      else if (bear)
        newFvg = { max: low2, min: b.high, isbull: false, t: b.time };
      bullAt.push(bull);
      bearAt.push(bear);
      fvgAt.push(newFvg);
    }
  }
  resetDrawings({ box: MAX_OBJECTS, line: MAX_OBJECTS });
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t2) => ms ? t2 : t2 * 1e3;
  const newLine = (t1, t2, price, css, dashed) => {
    line.new(toMs(t1), price, toMs(t2), price, "bar_time", void 0, css, dashed ? "dashed" : void 0);
  };
  let maxBull = NaN;
  let minBull = NaN;
  let bullCount = 0;
  let bullMitigated = 0;
  let maxBear = NaN;
  let minBear = NaN;
  let bearCount = 0;
  let bearMitigated = 0;
  let t = 0;
  const records = [];
  const areas = [];
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const flags = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const before = [bullCount, bearCount, bullMitigated, bearMitigated];
    setDrawingBar(i, i === last);
    const close = bars[i].close;
    const time = bars[i].time;
    const k = latest[i];
    const bull = k >= 0 && bullAt[k];
    const bear = k >= 0 && bearAt[k];
    const fvg = k >= 0 ? fvgAt[k] : null;
    const isNew = fvg !== null && fvg.t !== t;
    if (bull && isNew) {
      if (dynamic) {
        maxBull = fvg.max;
        minBull = fvg.min;
      } else {
        areas.unshift(box.new(i - 2, fvg.max, i + cfg.extend, fvg.min, NaN, void 0, void 0, void 0, void 0, bullCss));
      }
      records.unshift(fvg);
      bullCount += 1;
      t = fvg.t;
    } else if (dynamic) {
      maxBull = Math.max(Math.min(close, maxBull), minBull);
    }
    if (bear && fvg !== null && fvg.t !== t) {
      if (dynamic) {
        maxBear = fvg.max;
        minBear = fvg.min;
      } else {
        areas.unshift(box.new(i - 2, fvg.max, i + cfg.extend, fvg.min, NaN, void 0, void 0, void 0, void 0, bearCss));
      }
      records.unshift(fvg);
      bearCount += 1;
      t = fvg.t;
    } else if (dynamic) {
      minBear = Math.min(Math.max(close, minBear), maxBear);
    }
    for (let j = records.length - 1; j >= 0; j--) {
      const get = records[j];
      if (get.isbull) {
        if (lt(close, get.min)) {
          if (cfg.mitigationLevels)
            newLine(get.t, time, get.min, bullCss, true);
          if (!dynamic)
            box.delete(areas.splice(j, 1)[0]);
          records.splice(j, 1);
          bullMitigated += 1;
        }
      } else if (gt(close, get.max)) {
        if (cfg.mitigationLevels)
          newLine(get.t, time, get.max, bearCss, true);
        if (!dynamic)
          box.delete(areas.splice(j, 1)[0]);
        records.splice(j, 1);
        bearMitigated += 1;
      }
    }
    if (i === last && cfg.showLast > 0 && records.length > 0) {
      for (let j = 0; j <= Math.min(cfg.showLast - 1, records.length - 1); j++) {
        const get = records[j];
        const price = get.isbull ? get.min : get.max;
        newLine(get.t, time, price, get.isbull ? bullCss : bearCss, false);
      }
    }
    plot0.push(maxBull);
    plot1.push(minBull);
    plot2.push(maxBear);
    plot3.push(minBear);
    [bullCount, bearCount, bullMitigated, bearMitigated].forEach((v, k2) => flags[k2].push(i > 0 && v > before[k2]));
  }
  const cellSize = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Small" ? "small" : "normal";
  const solid = (c) => String(color.rgb(color.r(c), color.g(c), color.b(c)));
  const cells = [];
  if (cfg.showDash && n > 0) {
    const cell = (column, row, text, textColor) => {
      cells.push({ column, row, text, textColor, textSize: cellSize });
    };
    cell(1, 0, "Bullish", solid(bullCss));
    cell(2, 0, "Bearish", solid(bearCss));
    cell(0, 1, "Count", "#FFFFFF");
    cell(0, 2, "Mitigated", "#FFFFFF");
    cell(1, 1, str.tostring(bullCount), solid(bullCss));
    cell(2, 1, str.tostring(bearCount), solid(bearCss));
    cell(1, 2, str.tostring(bullMitigated / bullCount * 100, "percent"), solid(bullCss));
    cell(2, 2, str.tostring(bearMitigated / bearCount * 100, "percent"), solid(bearCss));
  }
  const table = {
    position: cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right",
    columns: 3,
    rows: 3,
    cells,
    bgColor: "#1E222D",
    borderColor: "#373A46",
    borderWidth: 1,
    frameColor: "#373A46",
    frameWidth: 1
  };
  setDrawingBar(null);
  const drawings = drawingOutputs(bars, ms ? "ms" : "s");
  const P = (values) => values.map((value, i) => ({ time: bars[i].time, value }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: P(plot0), plot1: P(plot1), plot2: P(plot2), plot3: P(plot3) },
    fills: [
      { plot1: "plot0", plot2: "plot1", colors: bars.map(() => bullCss) },
      { plot1: "plot2", plot2: "plot3", colors: bars.map(() => bearCss) }
    ],
    boxes: drawings.boxes ?? [],
    lines: drawings.lines ?? [],
    tables: n > 0 ? [table] : [],
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish FVG", message: "Bullish FVG detected" },
  { id: "alert1", title: "Bearish FVG", message: "Bearish FVG detected" },
  { id: "alert2", title: "Bullish FVG Mitigation", message: "Bullish FVG mitigated" },
  { id: "alert3", title: "Bearish FVG Mitigation", message: "Bearish FVG mitigated" }
];
var FairValueGapLuxalgo = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FairValueGapLuxalgo,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
