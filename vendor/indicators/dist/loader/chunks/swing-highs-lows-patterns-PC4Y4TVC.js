import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/swing-highs-lows-patterns.ts
var defaultInputs = {
  length: 21,
  swinghCss: "#FF5252",
  swinglCss: "#00897B"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 21, min: 1 },
  { id: "swinghCss", type: "color", title: "Swing High", defval: "#FF5252" },
  { id: "swinglCss", type: "color", title: "Swing Low", defval: "#00897B" }
];
var plotConfig = [
  { id: "plot0", title: "Anchor", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Swing Highs/Lows & Candle Patterns",
  shortTitle: "SwingPat",
  overlay: true
};
var MAX_LABELS = 500;
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const { length, swinghCss, swinglCss } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ph = new PivotStep(length, length, true);
      const pl = new PivotStep(length, length, false);
      const s = {
        ph,
        pl,
        closePlot: [],
        labels: [],
        steps: [ph, pl],
        vars: { phy: NaN, ply: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.labels];
      s.series = [s.closePlot];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const ph = s.ph.step(i, bars[i].high);
      const pl = s.pl.step(i, bars[i].low);
      s.closePlot[i] = { time: bars[i].time, value: NaN };
      const hasPh = !Number.isNaN(ph) && ph !== 0;
      const hasPl = !Number.isNaN(pl) && pl !== 0;
      const pivotIdx = i - length;
      if (pivotIdx < 0)
        return;
      const o = bars[pivotIdx].open;
      const h = bars[pivotIdx].high;
      const l = bars[pivotIdx].low;
      const c = bars[pivotIdx].close;
      const d = Math.abs(c - o);
      const c1 = pivotIdx >= 1 ? bars[pivotIdx - 1].close : NaN;
      const o1 = pivotIdx >= 1 ? bars[pivotIdx - 1].open : NaN;
      const isHammer = hasPl && gt(Math.min(o, c) - l, d) && lt(h - Math.max(c, o), d);
      const isInvHammer = hasPl && gt(h - Math.max(c, o), d) && lt(Math.min(c, o) - l, d);
      const isBullEng = gt(c, o) && lt(c1, o1) && gt(c, o1) && lt(o, c1);
      const isHanging = hasPh && gt(Math.min(c, o) - l, d) && lt(h - Math.max(o, c), d);
      const isShooting = hasPh && gt(h - Math.max(o, c), d) && lt(Math.min(c, o) - l, d);
      const isBearEng = gt(c, o) && lt(c1, o1) && gt(c, o1) && lt(o, c1);
      let patternName = "None";
      if (isHammer)
        patternName = "Hammer";
      else if (isInvHammer)
        patternName = "Inverted Hammer";
      else if (isBullEng)
        patternName = "Bullish Engulfing";
      else if (isHanging)
        patternName = "Hanging Man";
      else if (isShooting)
        patternName = "Shooting Star";
      else if (isBearEng)
        patternName = "Bearish Engulfing";
      if (hasPh) {
        const label = gt(ph, v.phy) ? "HH" : "LH";
        s.labels.push({
          time: bars[pivotIdx].time,
          price: ph,
          text: label + "\n" + patternName,
          textColor: swinghCss,
          color: "transparent",
          style: "label_down",
          size: "normal"
        });
        v.phy = ph;
      } else if (hasPl) {
        const label = lt(pl, v.ply) ? "LL" : "HL";
        s.labels.push({
          time: bars[pivotIdx].time,
          price: pl,
          text: label + "\n" + patternName,
          textColor: swinglCss,
          color: "transparent",
          style: "label_up",
          size: "normal"
        });
        v.ply = pl;
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.closePlot.slice() },
        // Pine draws labels only (no plotshape)
        markers: [],
        labels: s.labels.slice(-MAX_LABELS)
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var SwingHighsLowsPatterns = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SwingHighsLowsPatterns,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
