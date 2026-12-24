import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-parabolic-sar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  start: 2,
  increment: 2,
  maximum: 2,
  sus: true,
  sds: true,
  disc: false
};
var inputConfig = [
  { id: "start", type: "int", title: "Start - Default = 2 - Multiplied by .01", defval: 2, min: 0, max: 10 },
  { id: "increment", type: "int", title: "Step Setting (Sensitivity) - Default = 2 - Multiplied by .01", defval: 2, min: 0, max: 10 },
  { id: "maximum", type: "int", title: "Maximum Step (Sensitivity) - Default = 2 - Multiplied by .10", defval: 2, min: 1, max: 10 },
  { id: "sus", type: "bool", title: "Show Up Trending Parabolic Sar", defval: true },
  { id: "sds", type: "bool", title: "Show Down Trending Parabolic Sar", defval: true },
  { id: "disc", type: "bool", title: "Start and Step settings are *.01 so 2 = .02 etc, Maximum Step is *.10 so 2 = .2", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1("#00FF00");
var RED = V1("#FF0000");
var plotConfig = [
  { id: "plot0", title: "Up Trending SAR", color: LIME, lineWidth: 4, style: "circles" },
  { id: "plot1", title: "Up Trending SAR", color: RED, lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "CM_Parabolic SAR",
  shortTitle: "CM_P-SAR",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var truthy = (v) => !isNaN(v) && v !== 0;
var SarStep = class {
  constructor(start, inc, max) {
    this.start = start;
    this.inc = inc;
    this.max = max;
    this.acceleration = start;
    this.nAcceleration = start;
  }
  sarValue = NaN;
  extremePoint = NaN;
  acceleration;
  isUpTrend = false;
  nSar = NaN;
  nExtreme = NaN;
  nAcceleration;
  nUpTrend = false;
  stepped = false;
  step(bars, i) {
    this.stepped = false;
    if (i === 0)
      return NaN;
    const { start, inc, max } = this;
    const high = bars[i].high;
    const low = bars[i].low;
    let { sarValue, extremePoint, acceleration, isUpTrend } = this;
    let isFirstTrendBar = false;
    if (i === 1) {
      if (bars[i].close > bars[i - 1].close) {
        isUpTrend = true;
        extremePoint = high;
        sarValue = bars[i - 1].low;
      } else {
        isUpTrend = false;
        extremePoint = low;
        sarValue = bars[i - 1].high;
      }
      isFirstTrendBar = true;
      acceleration = start;
    }
    sarValue = sarValue + acceleration * (extremePoint - sarValue);
    if (isUpTrend) {
      if (sarValue > low) {
        isFirstTrendBar = true;
        isUpTrend = false;
        sarValue = Math.max(high, extremePoint);
        extremePoint = low;
        acceleration = start;
      }
    } else {
      if (sarValue < high) {
        isFirstTrendBar = true;
        isUpTrend = true;
        sarValue = Math.min(low, extremePoint);
        extremePoint = high;
        acceleration = start;
      }
    }
    if (!isFirstTrendBar) {
      if (isUpTrend) {
        if (high > extremePoint) {
          extremePoint = high;
          acceleration = Math.min(acceleration + inc, max);
        }
      } else {
        if (low < extremePoint) {
          extremePoint = low;
          acceleration = Math.min(acceleration + inc, max);
        }
      }
    }
    if (isUpTrend) {
      sarValue = Math.min(sarValue, bars[i - 1].low);
      if (i > 1) {
        sarValue = Math.min(sarValue, bars[i - 2].low);
      }
    } else {
      sarValue = Math.max(sarValue, bars[i - 1].high);
      if (i > 1) {
        sarValue = Math.max(sarValue, bars[i - 2].high);
      }
    }
    this.nSar = sarValue;
    this.nExtreme = extremePoint;
    this.nAcceleration = acceleration;
    this.nUpTrend = isUpTrend;
    this.stepped = true;
    return sarValue;
  }
  commit() {
    if (this.stepped) {
      this.sarValue = this.nSar;
      this.extremePoint = this.nExtreme;
      this.acceleration = this.nAcceleration;
      this.isUpTrend = this.nUpTrend;
    }
    this.stepped = false;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sar = new SarStep(cfg.start * 0.01, cfg.increment * 0.01, cfg.maximum * 0.1);
      const s = { sar, plot0: [], plot1: [], steps: [sar], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const sar = s.sar.step(bars, i);
      const colUp = ge(b.close, sar) ? LIME : "transparent";
      const colDown = le(b.close, sar) ? RED : "transparent";
      s.plot0[i] = { time: b.time, value: cfg.sus && truthy(sar) ? sar : NaN, color: colUp };
      s.plot1[i] = { time: b.time, value: cfg.sds && truthy(sar) ? sar : NaN, color: colDown };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var CmParabolicSar = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmParabolicSar,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
