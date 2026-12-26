import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pullback-sar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  start: 0.01,
  increment: 0.01,
  maximum: 0.1
};
var inputConfig = [
  { id: "start", type: "float", title: "Start", defval: 0.01 },
  { id: "increment", type: "float", title: "Increment", defval: 0.01 },
  { id: "maximum", type: "float", title: "Max Value", defval: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "SAR", color: color.gray, lineWidth: 1, style: "cross" }
];
var metadata = {
  title: "Pullback SAR",
  shortTitle: "Pullback SAR",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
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
      const sar = new SarStep(cfg.start, cfg.increment, cfg.maximum);
      const s = {
        sar,
        isBull: [],
        isBear: [],
        pbUp: [],
        pbDown: [],
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [sar],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.isBull, s.isBear, s.pbUp, s.pbDown, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const p = i > 0 ? bars[i - 1] : void 0;
      const pClose = p ? p.close : NaN;
      const sar = s.sar.step(bars, i);
      s.isBull[i] = gt(b.close, sar);
      s.isBear[i] = lt(b.close, sar);
      s.pbUp[i] = i > 0 && s.isBull[i - 1] && lt(b.close, pClose) && lt(b.low, p.low);
      s.pbDown[i] = i > 0 && s.isBear[i - 1] && gt(b.close, pClose) && gt(b.high, p.high);
      const reentryLong = i > 0 && s.pbUp[i - 1] && s.isBull[i] && gt(b.close, pClose);
      const reentryShort = i > 0 && s.pbDown[i - 1] && s.isBear[i] && lt(b.close, pClose);
      [reentryLong, reentryShort].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
      if (reentryLong) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (reentryShort) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
      s.plot0[i] = { time: b.time, value: sar, color: color.gray };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Alert Long", message: "Pullback SAR: LONG signal" },
  { id: "alert1", title: "Alert Short", message: "Pullback SAR: SHORT signal" }
];
var PullbackSar = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PullbackSar,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
