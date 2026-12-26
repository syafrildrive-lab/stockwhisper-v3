import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bb-stoch-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  bbLength: 20,
  bbMult: 2,
  kSmooth: 3,
  dSmooth: 3,
  rsiLen: 14,
  stochLen: 14,
  upperLimit: 90,
  lowerLimit: 10
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "bbLength", type: "int", title: "Bollinger Band Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "StdDev", defval: 2, min: 1e-3, step: 0.1 },
  { id: "kSmooth", type: "int", title: "K", defval: 3, min: 1 },
  { id: "dSmooth", type: "int", title: "D", defval: 3, min: 1 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "stochLen", type: "int", title: "Stochastic Length", defval: 14, min: 1 },
  { id: "upperLimit", type: "int", title: "Upper Limit", defval: 90, min: 1 },
  { id: "lowerLimit", type: "int", title: "Lower Limit", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "BB Basis", color: "#872323", lineWidth: 1 },
  { id: "plot1", title: "BB Upper", color: "#009688", lineWidth: 1 },
  { id: "plot2", title: "BB Lower", color: "#009688", lineWidth: 1 }
];
var metadata = {
  title: "BB Stochastic RSI Extreme Signal",
  shortTitle: "BBSR Extreme",
  overlay: true
};
function study(inputs) {
  const { src, bbLength, bbMult, kSmooth, dSmooth, rsiLen, stochLen, upperLimit, lowerLimit } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = bbLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        basis: new WindowSma(bbLength),
        dev: new WindowStdev(bbLength),
        rsi: taStep.rsi(rsiLen),
        rsiHigh: new WindowExtreme(false, stochLen),
        rsiLow: new WindowExtreme(true, stochLen),
        kSma: new WindowSma(kSmooth),
        dSma: new WindowSma(dSmooth),
        upper: [],
        lower: [],
        k: [],
        d: [],
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [[], [], []],
        times: [[], [], []],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.basis, s.dev, s.rsi, s.rsiHigh, s.rsiLow, s.kSma, s.dSma];
      s.lists = [s.markers, ...s.times];
      s.series = [s.upper, s.lower, s.k, s.d, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = value(b);
      const basis = s.basis.step(v);
      const dev = s.dev.step(v) * bbMult;
      const upper = basis + dev;
      const lower = basis - dev;
      s.upper[i] = upper;
      s.lower[i] = lower;
      const r = s.rsi.step(v);
      const h = s.rsiHigh.step(r);
      const l = s.rsiLow.step(r);
      const stochRSI = r == null || h == null || l == null || h === l ? NaN : (r - l) / (h - l) * 100;
      const k = s.kSma.step(stochRSI);
      const d = s.dSma.step(k);
      s.k[i] = k;
      s.d[i] = d;
      s.plot0[i] = { time, value: i < warmup || basis == null ? NaN : basis };
      s.plot1[i] = { time, value: i < warmup || upper == null ? NaN : upper };
      s.plot2[i] = { time, value: i < warmup || lower == null ? NaN : lower };
      let bear = false;
      let bull = false;
      if (i >= 1) {
        const closeCur = b.close;
        const closePrev = bars[i - 1].close;
        const upperPrev = s.upper[i - 1];
        const lowerPrev = s.lower[i - 1];
        const kPrev = s.k[i - 1];
        const dPrev = s.d[i - 1];
        if (!(upperPrev == null || lowerPrev == null || kPrev == null || dPrev == null || isNaN(kPrev) || isNaN(dPrev))) {
          bear = closePrev > upperPrev && closeCur < upper && kPrev > upperLimit && dPrev > upperLimit;
          bull = closePrev < lowerPrev && closeCur > lower && kPrev < lowerLimit && dPrev < lowerLimit;
          if (bear)
            s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: "#FF5252" });
          if (bull)
            s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: "#4CAF50" });
        }
      }
      [bear || bull, bear, bull].forEach((f, j) => {
        s.flags[j][i] = f;
        if (f)
          s.times[j].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot1", plot2: "plot2", options: { color: "rgba(25,135,135,0.05)" } }
        ],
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
  { id: "alert0", title: "Any Signal", message: "{{exchange}}:{{ticker}} {{interval}} BB Stochastic Extreme!" },
  { id: "alert1", title: "Bearish Signal", message: "{{exchange}}:{{ticker}} {{interval}} Bearish BB Stochastic Extreme!" },
  { id: "alert2", title: "Bullish Signal", message: "{{exchange}}:{{ticker}} {{interval}} Bullish BB Stochastic Extreme!" }
];
var BBStochRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BBStochRSI,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
