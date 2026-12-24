import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-avwap-with-breakout-screener.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  useHiLow: true,
  useOpen: true,
  kMode: "WMA",
  src: "hlc3",
  smoothK: 4,
  smoothD: 4,
  lengthRSI: 55,
  lengthStoch: 21,
  lowerBand: 20,
  upperBand: 80,
  lowerReversal: 20,
  upperReversal: 80
};
var inputConfig = [
  { id: "useHiLow", type: "bool", title: "Use High/Low instead of HLC3", defval: true, group: "Anchored VWAP" },
  { id: "useOpen", type: "bool", title: "Use open instead of close for alerts.", defval: true, group: "Anchored VWAP" },
  { id: "kMode", type: "string", title: "K Mode", defval: "WMA", options: ["SMA", "EMA", "WMA", "VWMA", "VAWMA"], group: "Stochastic RSI" },
  { id: "src", type: "source", title: "Source", defval: "hlc3", group: "Stochastic RSI" },
  { id: "smoothK", type: "int", title: "K", defval: 4, min: 1, group: "Stochastic RSI" },
  { id: "smoothD", type: "int", title: "D", defval: 4, min: 1, group: "Stochastic RSI" },
  { id: "lengthRSI", type: "int", title: "RSI", defval: 55, min: 1, group: "Lengths" },
  { id: "lengthStoch", type: "int", title: "Stochastic", defval: 21, min: 1, group: "Lengths" },
  { id: "lowerBand", type: "int", title: "Lower", defval: 20, min: 0, max: 50, group: "Band" },
  { id: "upperBand", type: "int", title: "Upper", defval: 80, min: 50, max: 100, group: "Band" },
  { id: "lowerReversal", type: "int", title: "Lower", defval: 20, min: 0, max: 100, group: "Reversal" },
  { id: "upperReversal", type: "int", title: "Upper", defval: 80, min: 0, max: 100, group: "Reversal" }
];
var HIGH_NEXT = String(color.new(color.red, 75));
var LOW_NEXT = String(color.new(color.green, 75));
var HIGH = String(color.new(color.red, 50));
var LOW = String(color.new(color.green, 50));
var BREAKOUT = String(color.new(color.green, 0));
var plotConfig = [
  { id: "plot0", title: "High Next", color: HIGH_NEXT, lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Low Next", color: LOW_NEXT, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "High", color: HIGH, lineWidth: 2, style: "circles" },
  { id: "plot3", title: "Low", color: LOW, lineWidth: 2, style: "circles" },
  { id: "plot4", title: "Breakout Above High Overlay", color: BREAKOUT, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Auto AVWAP (Anchored-VWAP) with Breakout Screener",
  shortTitle: "Auto AVWAP Breakout",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (x, r) => Number.isFinite(x) ? x : r;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.lengthRSI),
        stoch: taStep.stoch(cfg.lengthStoch),
        k: () => NaN,
        d: new WindowSma(1),
        volume: [],
        stochArr: [],
        hiAVWAP: [],
        plots: [[], [], [], [], []],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {
          hi: NaN,
          lo: NaN,
          phi: NaN,
          plo: NaN,
          state: 0,
          hiS: 0,
          loS: 0,
          hiV: 0,
          loV: 0,
          hiSNext: 0,
          loSNext: 0,
          hiVNext: 0,
          loVNext: 0
        },
        lists: [],
        series: []
      };
      const len = cfg.smoothK;
      let kStep = null;
      switch (cfg.kMode) {
        case "WMA": {
          const m = taStep.wma();
          kStep = m;
          s.k = (x) => m.step(x, len);
          break;
        }
        case "EMA": {
          const m = taStep.ema(len);
          kStep = m;
          s.k = (x) => m.step(x);
          break;
        }
        case "VWMA": {
          const m = new WindowVwma(len);
          kStep = m;
          s.k = (x, vol) => m.step(x, vol);
          break;
        }
        case "VAWMA":
          s.k = (_x, _vol, bar) => {
            let sum = 0;
            let vol = 0;
            for (let m = 1; m <= len; m++) {
              const i = len - m;
              const v = bar - i >= 0 ? s.volume[bar - i] * m : NaN;
              vol = vol + v;
              sum = sum + (bar - i >= 0 ? s.stochArr[bar - i] : NaN) * v;
            }
            return sum / vol;
          };
          break;
        default: {
          const m = new WindowSma(len);
          kStep = m;
          s.k = (x) => m.step(x);
        }
      }
      s.d = new WindowSma(cfg.smoothD);
      s.steps = [s.rsi, s.stoch, ...kStep ? [kStep] : [], s.d];
      s.lists = [s.markers, ...s.times];
      s.series = [s.volume, s.stochArr, s.hiAVWAP, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { high, low, close, time } = b;
      const v = s.vars;
      const volume = b.volume ?? NaN;
      s.volume[i] = volume;
      const rsi1 = s.rsi.step(value(b));
      const stoch = s.stoch.step(rsi1, rsi1, rsi1);
      s.stochArr[i] = stoch;
      const k = s.k(stoch, volume, i);
      const d = s.d.step(k);
      if (i === 0) {
        v.hi = bars[0].high;
        v.lo = bars[0].low;
        v.phi = bars[0].high;
        v.plo = bars[0].low;
      }
      if (lt(d, cfg.lowerBand) || gt(high, v.phi)) {
        v.phi = high;
        v.hiSNext = 0;
        v.hiVNext = 0;
      }
      if (gt(d, cfg.upperBand) || lt(low, v.plo)) {
        v.plo = low;
        v.loSNext = 0;
        v.loVNext = 0;
      }
      if (gt(high, v.hi)) {
        v.hi = high;
        v.hiS = 0;
        v.hiV = 0;
      }
      if (lt(low, v.lo)) {
        v.lo = low;
        v.loS = 0;
        v.loV = 0;
      }
      const hlc3 = (high + low + close) / 3;
      const vwapHi = cfg.useHiLow ? high : hlc3;
      const vwapLo = cfg.useHiLow ? low : hlc3;
      const vol = volume;
      v.hiS += vwapHi * vol;
      v.loS += vwapLo * vol;
      v.hiV += vol;
      v.loV += vol;
      v.hiSNext += vwapHi * vol;
      v.loSNext += vwapLo * vol;
      v.hiVNext += vol;
      v.loVNext += vol;
      if (v.state !== -1 && lt(d, cfg.lowerBand))
        v.state = -1;
      else if (v.state !== 1 && gt(d, cfg.upperBand))
        v.state = 1;
      if (gt(v.hi, v.phi) && v.state === 1 && lt(k, d) && lt(k, cfg.lowerReversal)) {
        v.hi = v.phi;
        v.hiS = v.hiSNext;
        v.hiV = v.hiVNext;
      }
      if (lt(v.lo, v.plo) && v.state === -1 && gt(k, d) && gt(k, cfg.upperReversal)) {
        v.lo = v.plo;
        v.loS = v.loSNext;
        v.loV = v.loVNext;
      }
      const hiAVWAP = v.hiS / v.hiV;
      const loAVWAP = v.loS / v.loV;
      s.hiAVWAP[i] = hiAVWAP;
      const breakout = gt(close, hiAVWAP) && le(nz(i > 0 ? bars[i - 1].close : NaN, close), nz(i > 0 ? s.hiAVWAP[i - 1] : NaN, hiAVWAP));
      if (breakout) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      s.plots[0][i] = { time, value: fin(v.hiSNext / v.hiVNext), color: HIGH_NEXT };
      s.plots[1][i] = { time, value: fin(v.loSNext / v.loVNext), color: LOW_NEXT };
      s.plots[2][i] = { time, value: fin(hiAVWAP), color: HIGH };
      s.plots[3][i] = { time, value: fin(loAVWAP), color: LOW };
      s.plots[4][i] = { time, value: breakout ? (high + low) / 2 : NaN, color: BREAKOUT };
      const resistanceBroken = gt((cfg.useOpen ? b.open : close) - hiAVWAP, 0);
      const supportBroken = lt((cfg.useOpen ? b.open : close) - loAVWAP, 0);
      const flags = [resistanceBroken || supportBroken, resistanceBroken, supportBroken];
      for (let k2 = 0; k2 < 3; k2++) {
        s.flags[k2][i] = flags[k2];
        if (flags[k2])
          s.times[k2].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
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
  { id: "alert0", title: "Breakout (\u25B2\u25BC)", message: "Breakout ({{ticker}} {{interval}})" },
  { id: "alert1", title: "Resistance Broken \u25B2", message: "Resistance Broken \u25B2 ({{ticker}} {{interval}})" },
  { id: "alert2", title: "Support Broken \u25BC", message: "Support Broken \u25BC ({{ticker}} {{interval}})" }
];
var AutoAvwapWithBreakoutScreener = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AutoAvwapWithBreakoutScreener,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
