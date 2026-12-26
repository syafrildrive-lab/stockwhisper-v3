import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-profile-pivot-levels.ts
import { str, array } from "oakscriptjs";
var defaultInputs = {
  start: 200,
  bins: 50,
  poc: true,
  pivots: true,
  pivotLength: 10,
  pivotFilter: 20
};
var inputConfig = [
  { id: "start", type: "int", title: "Period", defval: 200, max: 500, group: "Volume Profile" },
  { id: "bins", type: "int", title: "Volume Profile Resolution", defval: 50, group: "Volume Profile" },
  { id: "poc", type: "bool", title: "PoC", defval: true, group: "Volume Profile" },
  { id: "pivots", type: "bool", title: "Display", defval: true, group: "Pivots" },
  { id: "pivotLength", type: "int", title: "Length", defval: 10, group: "Pivots" },
  { id: "pivotFilter", type: "int", title: "Filter % 0-100", defval: 20, group: "Pivots" }
];
var plotConfig = [];
var metadata = {
  title: "Volume Profile + Pivot Levels [ChartPrime]",
  shortTitle: "Volume Profile + Pivot Levels [ChartPrime]",
  overlay: true
};
var MAX_COUNT = 500;
var MAROON = "#880E4F";
var TEAL = "#089981";
var BLUE = "#2962FF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => b - a <= EPS;
var le = (a, b) => a - b <= EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var Live = class {
  list = [];
  keep = null;
  add(o) {
    this.list.push(o);
    if (this.list.length > MAX_COUNT + 5) {
      let extra = this.list.length - MAX_COUNT;
      this.list = this.list.filter((old) => {
        if (extra === 0 || old === this.keep)
          return true;
        old.dead = true;
        extra--;
        return false;
      });
    }
    return o;
  }
};
var isValue = (v) => v !== null && v !== void 0 && !Number.isNaN(v);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { start, bins, pivotLength } = cfg;
  return {
    init() {
      const ph = new PivotStep(pivotLength, pivotLength, true);
      const pl = new PivotStep(pivotLength, pivotLength, false);
      return { ph, pl, steps: [ph, pl], vars: { pivots: [] }, lists: [], series: [] };
    },
    copyVars: (v) => ({ pivots: v.pivots.slice() }),
    bar(s, i, bars) {
      const pivots = s.vars.pivots;
      const b = bars[i];
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      if (isValue(ph))
        pivots.push({ value: bars[i - pivotLength].high, index: i - pivotLength, isHigh: true });
      if (isValue(pl))
        pivots.push({ value: bars[i - pivotLength].low, index: i - pivotLength, isHigh: false });
      for (let k = 0; k < pivots.length; k++) {
        if (pivots[k].index <= i - start)
          pivots.splice(k, 1);
      }
    },
    result(s, bars) {
      const pivots = s.vars.pivots;
      const n = bars.length;
      const last = n - 1;
      const lines = new Live();
      const labels = new Live();
      const polylines = [];
      const interval = barInterval(bars);
      const timeOf = (x) => x < 0 && n > 0 ? bars[0].time + x * interval : barTime(bars, x, interval);
      if (n > 0) {
        const H = (j) => last - j >= 0 ? bars[last - j].high : NaN;
        const L = (j) => last - j >= 0 ? bars[last - j].low : NaN;
        const C = (j) => last - j >= 0 ? bars[last - j].close : NaN;
        const O = (j) => last - j >= 0 ? bars[last - j].open : NaN;
        const V = (j) => last - j >= 0 ? bars[last - j].volume ?? NaN : NaN;
        const hl = [];
        for (let j = 0; j <= start - 1; j++)
          hl.push(H(j), L(j));
        const top = array.max(hl);
        const bottom = array.min(hl);
        const binSize = (top - bottom) / bins;
        const binVol = new Array(bins).fill(0);
        const delta = new Array(bins).fill(0);
        for (let b = 0; b <= bins - 1; b++) {
          const binLow = bottom + binSize * b;
          const binHigh = binLow + binSize;
          for (let j = 0; j <= start - 1; j++) {
            if (ge(C(j), binLow - binSize) && lt(C(j), binHigh + binSize))
              binVol[b] += V(j);
            delta[b] += gt(C(j), O(j)) ? V(0) : -V(0);
          }
        }
        const points = [];
        const pivotLevels = [];
        const binMax = array.max(binVol);
        for (let b = 0; b <= bins - 1; b++) {
          const binLow = bottom + binSize * b;
          const binHigh = binLow + binSize;
          const mid = (binLow + binHigh) / 2;
          const binValue = binVol[b];
          const left = last - start;
          const right = left + Math.round(binValue / binMax * 50);
          const volPercent = binValue / binMax * 100;
          if (b === 0)
            points.push({ x: left, y: binLow });
          points.push({ x: right + 4, y: mid });
          if (b === bins - 1)
            points.push({ x: left, y: binHigh });
          if (eq(volPercent, 100) && cfg.poc) {
            lines.keep = lines.add({
              x1: right + 4,
              y1: mid,
              x2: last,
              y2: mid,
              color: BLUE,
              width: 2,
              dotted: false,
              overlay: false,
              dead: false
            });
            labels.keep = labels.add({
              x: last,
              y: mid,
              text: str.tostring(binValue, "volume"),
              style: "label_left",
              color: BLUE,
              overlay: false,
              dead: false
            });
          }
          if (pivots.length > 0 && cfg.pivots) {
            for (const p of pivots) {
              if (le(Math.abs(mid - p.value), binSize) && ge(volPercent, cfg.pivotFilter) && last - start + 54 <= p.index) {
                const css = p.isHigh ? MAROON : TEAL;
                const vol = str.tostring(binValue, "volume");
                const pct = str.tostring(volPercent, "percent");
                labels.add({
                  x: p.index,
                  y: p.value,
                  text: p.isHigh ? `${vol}
${pct}` : `${pct}
${vol}`,
                  style: p.isHigh ? "label_down" : "label_up",
                  color: css,
                  overlay: true,
                  dead: false
                });
                lines.add({
                  x1: p.index - pivotLength,
                  y1: p.value,
                  x2: p.index + pivotLength,
                  y2: p.value,
                  color: css,
                  width: 2,
                  dotted: false,
                  overlay: true,
                  dead: false
                });
                pivotLevels.push(lines.add({
                  x1: p.index,
                  y1: p.value,
                  x2: p.index,
                  y2: p.value,
                  color: css,
                  width: 1,
                  dotted: true,
                  overlay: false,
                  dead: false
                }));
              }
            }
          }
        }
        for (let j = start - 1; j >= 0; j--) {
          for (let k = 0; k < pivotLevels.length; k++) {
            const p = pivotLevels[k];
            const priceVal = p.dead ? NaN : p.y1;
            if (gt(H(j), priceVal) && lt(L(j), priceVal) && last - j > p.x1) {
              p.x2 = last - j;
              pivotLevels.splice(k, 1);
            } else if (!p.dead) {
              p.x2 = last;
            }
          }
        }
        const mColor = gt(array.sum(delta), 0) ? TEAL : MAROON;
        if (lines.keep && !lines.keep.dead)
          lines.keep.color = mColor;
        if (labels.keep && !labels.keep.dead)
          labels.keep.color = mColor;
        polylines.push({
          points: points.filter((p) => !Number.isNaN(p.x)).map((p) => ({ time: timeOf(p.x), price: p.y })),
          curved: true,
          closed: false,
          lineColor: mColor,
          lineWidth: 4,
          forceOverlay: true
        });
      }
      const outLines = lines.list.filter((l) => !Number.isNaN(l.x1)).map((l) => ({
        time1: timeOf(l.x1),
        price1: l.y1,
        time2: timeOf(l.x2),
        price2: l.y2,
        color: l.color,
        width: l.width,
        ...l.dotted ? { style: "dotted" } : {},
        ...l.overlay ? { forceOverlay: true } : {}
      }));
      const outLabels = labels.list.map((l) => ({
        time: timeOf(l.x),
        price: l.y,
        text: l.text,
        color: l.color,
        textColor: "#FFFFFF",
        style: l.style,
        ...l.overlay ? { forceOverlay: true } : {}
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: outLines,
        labels: outLabels,
        polylines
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
var VolumeProfilePivotLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeProfilePivotLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
