import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/elliot-wave-impulse.ts
import {
  ta,
  str,
  Series,
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  zigzagLength: 10,
  errorPercent: 5,
  entryPercent: 30,
  zigzagWidth: 2,
  zigzagStyle: "dotted"
};
var inputConfig = [
  { id: "source", type: "source", title: "source", defval: "close" },
  { id: "zigzagLength", type: "int", title: "zigzagLength", defval: 10, min: 0, step: 5 },
  { id: "errorPercent", type: "int", title: "errorPercent", defval: 5, min: 2, max: 20, step: 5 },
  { id: "entryPercent", type: "int", title: "entryPercent", defval: 30, min: 10, max: 100, step: 10 },
  { id: "zigzagWidth", type: "int", title: "zigzagWidth", defval: 2, min: 1, step: 1 },
  { id: "zigzagStyle", type: "string", title: "zigzagStyle", defval: "dotted", options: ["dashed", "dotted", "solid"] }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "table"];
var alertConditions = [
  { id: "alert0", title: "New impulse wave alert", message: "New impulse wave detected on {{ticker}}" }
];
var metadata = {
  title: "Elliot Wave - Impulse",
  shortTitle: "EW - Impulse",
  overlay: true
};
var MAX_OBJECTS = 500;
var MAX_PIVOT_SIZE = 10;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLUE = "#2196F3";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (x) => !Number.isNaN(x) && x !== 0;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = cfg.zigzagLength;
  const errMin = (100 - cfg.errorPercent) / 100;
  const errMax = (100 + cfg.errorPercent) / 100;
  const entryRange = cfg.entryPercent / 100;
  const width = cfg.zigzagWidth;
  const style = cfg.zigzagStyle;
  const hb = ta.highestbars(new Series(bars, (b) => b.high), length).toArray();
  const lb = ta.lowestbars(new Series(bars, (b) => b.low), length).toArray();
  const timeMs = (i) => i >= 0 ? bars[i].time * 1e3 : NaN;
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const zigzagpivots = [];
  const zigzagpivotbars = [];
  const zigzagpivotdirs = [];
  const waveLines = [null, null];
  let targetLines = [];
  let targetLabels = [];
  const patterncount = [0, 0];
  let pivotDirPrev = NaN;
  const waveFlags = new Array(n).fill(false);
  const drawLineWithLabel = (i, target, lbl, lineColor) => {
    const t = timeMs(i);
    const timeDiffEnd = t - timeMs(i - 10);
    const timeDiffLabel = t - timeMs(i - 5);
    const targetLine = line.new(t, target, t + timeDiffEnd, target, "bar_time", void 0, lineColor);
    const targetLabel = label.new(
      t + timeDiffLabel,
      target,
      `${lbl} : ${str.tostring(target)}`,
      "bar_time",
      "price",
      BLUE,
      "none",
      BLACK,
      "normal"
    );
    return [targetLine, targetLabel];
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const phigh = hb[i] === 0 ? b.high : NaN;
    const plow = lb[i] === 0 ? b.low : NaN;
    const pivotDir = truthy(phigh) && Number.isNaN(plow) ? 1 : truthy(plow) && Number.isNaN(phigh) ? -1 : pivotDirPrev;
    const dirchanged = truthy(pivotDir - pivotDirPrev);
    pivotDirPrev = pivotDir;
    let dir = pivotDir;
    if (truthy(phigh) || truthy(plow)) {
      let value = dir === 1 ? phigh : plow;
      const bar = i;
      if (!dirchanged && zigzagpivots.length >= 1) {
        const pivot = zigzagpivots.shift();
        zigzagpivotbars.shift();
        const pivotdir = zigzagpivotdirs.shift();
        value = lt(value * pivotdir, pivot * pivotdir) ? pivot : value;
      }
      if (zigzagpivots.length >= 2) {
        const lastPoint = zigzagpivots[1];
        dir = gt(dir * value, dir * lastPoint) ? dir * 2 : dir;
      }
      zigzagpivots.unshift(value);
      zigzagpivotbars.unshift(bar);
      zigzagpivotdirs.unshift(dir);
      if (zigzagpivots.length > MAX_PIVOT_SIZE) {
        zigzagpivots.pop();
        zigzagpivotbars.pop();
        zigzagpivotdirs.pop();
      }
    }
    const start = 1;
    let waveFound = false;
    if (zigzagpivots.length >= 3 + start) {
      const point2 = zigzagpivots[start];
      const point2Bar = zigzagpivotbars[start];
      const point2Dir = zigzagpivotdirs[start];
      const point1 = zigzagpivots[start + 1];
      const point1Bar = zigzagpivotbars[start + 1];
      const point1Dir = zigzagpivotdirs[start + 1];
      const point0 = zigzagpivots[start + 2];
      const point0Bar = zigzagpivotbars[start + 2];
      const w1Length = Math.abs(point1 - point0);
      const w2Length = Math.abs(point2 - point1);
      const r2 = w2Length / w1Length;
      const existingW1 = waveLines[0];
      const existingW2 = waveLines[1];
      const existing0 = existingW1 ? line.get_y1(existingW1) : NaN;
      const existing1 = existingW2 ? line.get_y1(existingW2) : NaN;
      const existing2 = existingW2 ? line.get_y2(existingW2) : NaN;
      const d = gt(point0, point1) ? -1 : 1;
      const entry = point2 + d * entryRange * w2Length;
      const stop = point0;
      const tstop = point2 - d * entryRange * w2Length;
      const target1 = point2 + d * 1.618 * w2Length;
      const target2 = point2 + d * 2 * w2Length;
      const target3 = point2 + d * 2.618 * w2Length;
      const target4 = point2 + d * 3.236 * w2Length;
      const stopColor = d === 1 ? RED : GREEN;
      const targetColor = d === 1 ? GREEN : RED;
      const ignore = eq(existing0, point0) || eq(existing1, point1) || eq(existing2, point2);
      const inRange = (ratio) => gt(r2, ratio * errMin) && lt(r2, ratio * errMax);
      const patternMatched = inRange(0.5) || inRange(0.618) || inRange(0.764) || inRange(0.854);
      const dirMatched = point1Dir === 2 && point2Dir === -1 || point1Dir === -2 && point2Dir === 1;
      const directionColor = gt(point1, point2) ? GREEN : RED;
      if (!ignore && patternMatched && dirMatched) {
        const w1 = line.new(point0Bar, point0, point1Bar, point1, "bar_index", void 0, directionColor, style, width);
        const w2 = line.new(point1Bar, point1, point2Bar, point2, "bar_index", void 0, directionColor, style, width);
        waveLines[0] = w1;
        waveLines[1] = w2;
        for (const l of targetLines)
          line.delete(l);
        for (const l of targetLabels)
          label.delete(l);
        targetLines = [];
        targetLabels = [];
        const made = [
          drawLineWithLabel(i, entry, "Entry", BLUE),
          drawLineWithLabel(i, stop, "Stop", stopColor),
          drawLineWithLabel(i, tstop, "T.Stop", stopColor),
          drawLineWithLabel(i, target1, "Target - 1", targetColor),
          drawLineWithLabel(i, target2, "Target - 2", targetColor),
          drawLineWithLabel(i, target3, "Target - 3", targetColor),
          drawLineWithLabel(i, target4, "Target - 4", targetColor)
        ];
        for (const [l, lb2] of made) {
          targetLines.unshift(l);
          targetLabels.unshift(lb2);
        }
        patterncount[d === 1 ? 0 : 1] += 1;
        waveFound = true;
      }
    }
    waveFlags[i] = waveFound;
    if (i === n - 1) {
      const stats = table.new("top_right", 3, MAX_PIVOT_SIZE + 2, void 0, void 0, void 0, void 0, 1);
      table.cell(stats, 1, 0, "Bullish", void 0, void 0, WHITE, void 0, void 0, "auto", BLACK);
      table.cell(stats, 2, 0, "Bearish", void 0, void 0, WHITE, void 0, void 0, "auto", BLACK);
      for (let direction = 0; direction <= 1; direction++) {
        table.cell(
          stats,
          direction + 1,
          1,
          str.tostring(patterncount[direction]),
          void 0,
          void 0,
          BLACK,
          void 0,
          void 0,
          "auto",
          WHITE
        );
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, [waveFlags])
  };
}
var ElliotWaveImpulse = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions
};
export {
  ElliotWaveImpulse,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
