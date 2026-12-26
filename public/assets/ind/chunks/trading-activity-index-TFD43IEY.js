import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trading-activity-index.ts
import { taStep, color, math } from "oakscriptjs";
var defaultInputs = {
  lenForm: 20,
  lenHist: 252
};
var inputConfig = [
  { id: "lenForm", type: "int", title: "Formation Window (bars)", defval: 20, min: 2, step: 1 },
  { id: "lenHist", type: "int", title: "History Window (bars)", defval: 252, min: 50, step: 5 }
];
function blend(v, from, to) {
  const [r1, g1, b1] = from;
  const [r2, g2, b2] = to;
  const r = r1 + (r2 - r1) * v;
  const g = g1 + (g2 - g1) * v;
  const b = b1 + (b2 - b1) * v;
  return String(color.rgb(math.round(r), math.round(g), math.round(b)));
}
var LIGHT_BLUE = [173, 216, 230];
var ORANGE_RED = [255, 69, 0];
var DEEP_BLUE = [0, 0, 255];
var gradientColor = (v) => blend(v, LIGHT_BLUE, ORANGE_RED);
var blueGradient = (v) => blend(v, LIGHT_BLUE, DEEP_BLUE);
var plotConfig = [
  { id: "plot0", title: "Trading Activity", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "P20", color: blueGradient(0.2), lineWidth: 1 },
  { id: "plot2", title: "P40", color: blueGradient(0.4), lineWidth: 1 },
  { id: "plot3", title: "P60", color: blueGradient(0.6), lineWidth: 1 },
  { id: "plot4", title: "P80", color: blueGradient(0.8), lineWidth: 1 }
];
var metadata = {
  title: "Trading Activity Index (Zeiierman)",
  shortTitle: "Trading Activity Index",
  overlay: false
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var PercentilesLinear = class {
  constructor(length, percentages) {
    this.length = length;
    this.percentages = percentages;
  }
  values = [];
  bars = [];
  count = 0;
  pending = NaN;
  pendingK = 0;
  stepped = false;
  /** The percentiles of the window with `v` in `out` (NaN before bar `length - 1`) */
  step(v, out) {
    this.stepped = true;
    this.pending = v;
    const { values, bars, length } = this;
    const i = this.count;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.pendingK = k;
    if (i < length - 1) {
      for (let p = 0; p < this.percentages.length; p++)
        out[p] = NaN;
      return;
    }
    let old = -1;
    if (i >= length) {
      const r = bars.indexOf(i - length);
      old = r < k ? r : r + 1;
    }
    const inserted = (j) => j < k ? values[j] : j === k ? v : values[j - 1];
    const at = (j) => old < 0 || j < old ? inserted(j) : inserted(j + 1);
    for (let p = 0; p < this.percentages.length; p++) {
      const pos = this.percentages[p] / 100 * length - 0.5;
      if (pos <= 0)
        out[p] = at(0);
      else if (pos >= length - 1)
        out[p] = at(length - 1);
      else {
        const lo = Math.floor(pos);
        out[p] = at(lo) + (pos - lo) * (at(lo + 1) - at(lo));
      }
    }
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const { values, bars, length } = this;
    const i = this.count++;
    const k = this.pendingK;
    values.splice(k, 0, this.pending);
    bars.splice(k, 0, i);
    if (i >= length) {
      const old = bars.indexOf(i - length);
      values.splice(old, 1);
      bars.splice(old, 1);
    }
  }
};
var BAND_COLORS = [blueGradient(0.2), blueGradient(0.4), blueGradient(0.6), blueGradient(0.8)];
function study(inputs) {
  const { lenForm, lenHist } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        avg: taStep.sma(),
        pct: new PercentilesLinear(lenHist, [20, 40, 60, 80]),
        pctOut: [NaN, NaN, NaN, NaN],
        vMin: taStep.lowest(),
        vMax: taStep.highest(),
        plots: [[], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.avg, s.pct, s.vMin, s.vMax];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const dlrVolAvg = s.avg.step(b.close * (b.volume ?? NaN), lenForm);
      const vscale = isNaN(dlrVolAvg) ? NaN : Math.log(Math.max(dlrVolAvg, 1e-10));
      s.pct.step(vscale, s.pctOut);
      for (let k = 0; k < 4; k++) {
        s.plots[1 + k][i] = { time, value: s.pctOut[k], color: BAND_COLORS[k] };
      }
      const vMin = s.vMin.step(vscale, lenHist);
      const vMax = s.vMax.step(vscale, lenHist);
      let rank01;
      if (eq(vMax, vMin))
        rank01 = 0.5;
      else {
        const r = (vscale - vMin) / (vMax - vMin);
        rank01 = isNaN(r) ? NaN : Math.max(0, Math.min(1, r));
      }
      s.plots[0][i] = { time, value: vscale, color: gradientColor(rank01) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        markers: []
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
var TradingActivityIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TradingActivityIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
