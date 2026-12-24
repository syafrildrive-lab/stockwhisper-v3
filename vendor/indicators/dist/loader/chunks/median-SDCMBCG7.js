import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/median.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  source: "hl2",
  length: 3,
  atrLength: 14,
  atrMult: 2
};
var inputConfig = [
  { id: "source", type: "source", title: "Median Source", defval: "hl2" },
  { id: "length", type: "int", title: "Median Length", defval: 3 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMult", type: "int", title: "ATR Multiplier", defval: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Median", color: "#F23645", lineWidth: 3 },
  { id: "plot1", title: "Upper Band", color: "#00E676", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "#E040FB", lineWidth: 1 },
  { id: "plot3", title: "Median EMA", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Median",
  shortTitle: "Median",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var NearestRankStep = class {
  constructor(length, percentage) {
    this.length = length;
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  values = [];
  barIds = [];
  pendingBar = -1;
  pendingValue = NaN;
  rank;
  step(bar, v) {
    this.pendingBar = bar;
    this.pendingValue = v;
    if (bar < this.length - 1)
      return NaN;
    const c = this.values;
    let k = 0;
    while (k < c.length && !(c[k] >= v))
      k++;
    const inserted = (x) => x < k ? c[x] : x === k ? v : c[x - 1];
    let gone = c.length + 1;
    if (bar >= this.length) {
      const old = this.barIds.indexOf(bar - this.length);
      gone = old < k ? old : old + 1;
    }
    const j = this.rank - 1;
    return j < gone ? inserted(j) : inserted(j + 1);
  }
  commit() {
    if (this.pendingBar < 0)
      return;
    const bar = this.pendingBar;
    const v = this.pendingValue;
    this.pendingBar = -1;
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    values.splice(k, 0, v);
    this.barIds.splice(k, 0, bar);
    if (bar >= this.length) {
      const old = this.barIds.indexOf(bar - this.length);
      values.splice(old, 1);
      this.barIds.splice(old, 1);
    }
  }
};
function study(inputs) {
  const { source, length, atrLength, atrMult } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      taCore.percentile_nearest_rank([], length, 50);
      const rank = new NearestRankStep(length, 50);
      const atr = taStep.atr(atrLength);
      const ema = taStep.ema(length);
      const s = {
        rank,
        atr,
        ema,
        medianData: [],
        upperData: [],
        lowerData: [],
        emaData: [],
        fillColors: [],
        steps: [rank, atr, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.medianData, s.upperData, s.lowerData, s.emaData, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const median = s.rank.step(i, value(b));
      const atr = atrMult * s.atr.step(b.high, b.low, b.close);
      const medianEma = s.ema.step(median);
      s.medianData[i] = { time, value: median };
      s.upperData[i] = { time, value: median + atr };
      s.lowerData[i] = { time, value: median - atr };
      s.emaData[i] = { time, value: medianEma };
      s.fillColors[i] = gt(median, medianEma) ? "#00E676E6" : "#E040FBE6";
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          plot0: s.medianData.slice(),
          plot1: s.upperData.slice(),
          plot2: s.lowerData.slice(),
          plot3: s.emaData.slice()
        },
        fills: [{ plot1: "plot0", plot2: "plot3", options: { title: "Fill color" }, colors: s.fillColors.slice() }]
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
var Median = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Median,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
