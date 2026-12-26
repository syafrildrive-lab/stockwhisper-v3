import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bullish-volume-anomaly.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "{{ticker}}", message: "Alert Fired!" }
];
var defaultInputs = {
  atrLength: 14,
  atrMult: 3,
  bandMult: 5,
  bandLength: 288
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier for ZigZag", defval: 3 },
  { id: "bandMult", type: "float", title: "Band Multiplier", defval: 5 },
  { id: "bandLength", type: "int", title: "Band Length", defval: 288 }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Upper Band", color: color.green, lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "Bullish Volume Anomaly",
  shortTitle: "Bullish Volume Anomaly",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const W = 480;
  const l = cfg.bandLength;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        atr: taStep.atr(cfg.atrLength),
        cum: taStep.cum(),
        ssMean: taStep.sma(),
        ssDev: taStep.stdev(),
        cMean: taStep.sma(),
        cDev: taStep.stdev(),
        pDev: taStep.stdev(),
        ema: taStep.ema(l),
        p: [],
        down: [],
        up: [],
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [],
        times: [],
        markers: [],
        steps: [],
        vars: { LL: NaN, HH: NaN, trend: 1 },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.cum, s.ssMean, s.ssDev, s.cMean, s.cDev, s.pDev, s.ema];
      s.lists = [s.times, s.markers];
      s.series = [s.p, s.down, s.up, s.plot0, s.plot1, s.plot2, s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const close = b.close;
      const atr = s.atr.step(b.high, b.low, close);
      if (i === 0) {
        v.LL = b.low;
        v.HH = b.high;
        v.trend = 1;
      }
      const thr = atr * cfg.atrMult;
      const { LL, HH, trend } = v;
      let nextLL = LL;
      let nextHH = HH;
      let nextTrend = trend;
      if (!isNaN(thr)) {
        if (trend > 0) {
          if (ge(b.high, HH))
            nextHH = b.high;
          else if (lt(b.low, HH - thr)) {
            nextTrend = -1;
            nextLL = b.low;
          }
        } else if (le(b.low, LL))
          nextLL = b.low;
        else if (gt(b.high, LL + thr)) {
          nextTrend = 1;
          nextHH = b.high;
        }
      }
      v.LL = nextLL;
      v.HH = nextHH;
      v.trend = nextTrend;
      const signedVolume = nextTrend === 1 ? b.volume ?? NaN : -(b.volume ?? NaN);
      const ss = s.cum.step(signedVolume);
      const ssMean = s.ssMean.step(ss, W);
      const ssDev = s.ssDev.step(ss, W);
      const sv = (ss - ssMean) / ssDev;
      const cMean = s.cMean.step(close, W);
      const cDev = s.cDev.step(close, W);
      const p = (close - cMean) / cDev;
      s.p[i] = p;
      const pDev = s.pDev.step(p, W);
      const c = (i >= W ? p - s.p[i - W] : NaN) / pDev;
      const ema = s.ema.step(close);
      let mean = 0;
      for (let k = 0; k <= l - 1; k++) {
        const o = i - k >= 0 ? bars[i - k].open : NaN;
        if (!isNaN(o) && Math.abs(o) > EPS)
          mean = mean + Math.abs(o - bars[i - k].close) / o;
      }
      const range = mean / l;
      s.up[i] = ema * (1 + range * cfg.bandMult);
      s.down[i] = ema * (1 - range * cfg.bandMult);
      const signal = i >= 1 && gt(sv - p, 2) && lt(c, 1) && gt(sv, 0) && lt(b.high, s.down[i - 1]);
      s.flags[i] = signal;
      if (signal) {
        s.times.push(b.time);
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "normal" });
      }
      const time = b.time;
      s.plot0[i] = { time, value: fin(ema), color: color.blue };
      s.plot1[i] = { time, value: i > 0 ? fin(s.up[i - 1]) : NaN, color: color.green };
      s.plot2[i] = { time, value: i > 0 ? fin(s.down[i - 1]) : NaN, color: color.red };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
var BullishVolumeAnomaly = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BullishVolumeAnomaly,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
