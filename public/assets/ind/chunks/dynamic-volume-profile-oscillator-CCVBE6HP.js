import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-volume-profile-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  priceSrc: "close",
  volumeSrc: "volume",
  lookback: 50,
  profilePeriods: 10,
  smoothing: 5,
  sensitivity: 1,
  meanReversion: true,
  useAdaptiveMidline: true,
  midlinePeriod: 50,
  zoneWidth: 1.5,
  colorBars: true
};
var inputConfig = [
  { id: "priceSrc", type: "source", title: "Price Source", defval: "close" },
  {
    id: "volumeSrc",
    type: "source",
    title: "Volume Source",
    defval: "volume",
    options: ["volume", "open", "high", "low", "close", "hl2", "hlc3", "ohlc4", "hlcc4"]
  },
  { id: "lookback", type: "int", title: "Lookback Period", defval: 50, min: 10 },
  { id: "profilePeriods", type: "int", title: "Profile Calculation Periods", defval: 10, min: 5, max: 100 },
  { id: "smoothing", type: "int", title: "Smoothing Length", defval: 5, min: 1, max: 50 },
  { id: "sensitivity", type: "float", title: "Sensitivity", defval: 1, min: 0.1, max: 5, step: 0.1 },
  { id: "meanReversion", type: "bool", title: "Mean Reversion Mode", defval: true },
  { id: "useAdaptiveMidline", type: "bool", title: "Use Adaptive Midline", defval: true },
  { id: "midlinePeriod", type: "int", title: "Adaptive Midline Period", defval: 50, min: 10, max: 200 },
  { id: "zoneWidth", type: "float", title: "Zone Width Multiplier", defval: 1.5, min: 0.5, max: 3, step: 0.1 },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true }
];
var BULL = "rgb(0, 241, 255)";
var BEAR = "rgb(255, 1, 154)";
var GRAD_TRANSP = [70, 75, 80, 83, 86, 89, 92, 95, 98];
var c = (col, transp) => String(color.new(col, transp));
var plotConfig = [
  { id: "plot0", title: "Volume Profile Oscillator", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "Fast Signal", color: BULL, lineWidth: 1 },
  { id: "plot2", title: "Slow Signal", color: BULL, lineWidth: 1 },
  { id: "plot3", title: "Adaptive Midline", color: color.gray, lineWidth: 1 },
  { id: "plot4", title: "Upper Zone", color: c(BEAR, 0), lineWidth: 1 },
  ...GRAD_TRANSP.map((tr, k) => ({ id: `plot${5 + k}`, title: `UG${k + 2}`, color: c(BEAR, tr), lineWidth: 1 })),
  { id: "plot14", title: "Lower Zone", color: c(BULL, 0), lineWidth: 1 },
  ...GRAD_TRANSP.map((tr, k) => ({ id: `plot${15 + k}`, title: `LG${k + 2}`, color: c(BULL, tr), lineWidth: 1 }))
];
var metadata = {
  title: "Dynamic Volume Profile Oscillator | AlphaAlgos",
  shortTitle: "Dynamic Volume Profile Oscillator",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const priceOf = barSource(cfg.priceSrc);
  const volOf = cfg.volumeSrc === "volume" ? (b) => b.volume ?? NaN : barSource(cfg.volumeSrc);
  return {
    fullRunReason: () => isBarSource(cfg.priceSrc) && isBarSource(cfg.volumeSrc) ? null : "source of another study",
    init() {
      const svSma = taStep.sma();
      const lo = taStep.lowest();
      const hi = taStep.highest();
      const oscEma = taStep.ema(cfg.smoothing);
      const midSma = taStep.sma();
      const sdStdev = taStep.stdev();
      const fastEma = taStep.ema(5);
      const slowEma = taStep.ema(15);
      const s = {
        svSma,
        lo,
        hi,
        oscEma,
        midSma,
        sdStdev,
        fastEma,
        slowEma,
        plotData: Array.from({ length: 24 }, () => []),
        barColors: [],
        steps: [...cfg.meanReversion ? [] : [svSma, lo, hi], oscEma, ...cfg.useAdaptiveMidline ? [midSma] : [], sdStdev, fastEma, slowEma],
        vars: { prices: [], profile: [] },
        lists: [],
        series: []
      };
      s.series = [...s.plotData, ...cfg.colorBars ? [s.barColors] : []];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const p = priceOf(b) ?? NaN;
      const v = s.vars;
      if (v.profile.length === 0 || i % cfg.profilePeriods === 0) {
        const prices2 = [];
        const profile2 = [];
        for (let k = 0; k <= Math.min(cfg.lookback - 1, i); k++) {
          prices2.push(priceOf(bars[i - k]) ?? NaN);
          profile2.push(volOf(bars[i - k]) ?? NaN);
        }
        v.prices = prices2;
        v.profile = profile2;
      }
      const { prices, profile } = v;
      const sumVol = profile.reduce((a, x) => a + x, 0);
      let vwap;
      let dev;
      if (sumVol > 0) {
        let spv = 0;
        for (let k = 0; k < prices.length; k++)
          spv += prices[k] * profile[k];
        const vw = spv / sumVol;
        let sd2 = 0;
        for (let k = 0; k < prices.length; k++)
          sd2 += Math.abs(prices[k] - vw) * (profile[k] / sumVol);
        vwap = vw;
        dev = sd2;
      } else {
        vwap = p;
        dev = 0;
      }
      let raw;
      if (cfg.meanReversion) {
        const d = dev * cfg.sensitivity;
        raw = d === 0 ? NaN : 50 + (p - vwap) / d * 25;
      } else {
        const sv = s.svSma.step(volOf(b) ?? NaN, cfg.smoothing) ?? NaN;
        const lo = s.lo.step(sv, cfg.lookback) ?? NaN;
        const hi = s.hi.step(sv, cfg.lookback) ?? NaN;
        const range = hi - lo;
        raw = range <= 0 ? 50 : Math.min(100, Math.max(0, (sv - lo) / range * 100));
      }
      const osc = s.oscEma.step(raw) ?? NaN;
      const mid = cfg.useAdaptiveMidline ? s.midSma.step(osc, cfg.midlinePeriod) ?? NaN : 50;
      const sd = (s.sdStdev.step(osc, cfg.midlinePeriod) ?? NaN) * cfg.zoneWidth;
      const fast = s.fastEma.step(osc) ?? NaN;
      const slow = s.slowEma.step(osc) ?? NaN;
      const plots = s.plotData;
      const bullish = osc > mid || fast > slow;
      const main = bullish ? BULL : BEAR;
      plots[0][i] = { time: t, value: osc, color: main };
      plots[1][i] = { time: t, value: fast, color: c(main, 40) };
      plots[2][i] = { time: t, value: slow, color: c(main, 70) };
      plots[3][i] = { time: t, value: mid };
      const upper = mid + sd;
      const lower = mid - sd;
      const upStep = (upper - mid) / 10;
      const loStep = (mid - lower) / 10;
      plots[4][i] = { time: t, value: upper };
      plots[14][i] = { time: t, value: lower };
      for (let k = 1; k <= 9; k++) {
        plots[4 + k][i] = { time: t, value: upper - upStep * k };
        plots[14 + k][i] = { time: t, value: lower + loStep * k };
      }
      if (cfg.colorBars)
        s.barColors[i] = { time: t, color: main };
    },
    copyVars: (v) => ({ ...v }),
    result(s) {
      const plots = {};
      for (let k = 0; k < 24; k++)
        plots[`plot${k}`] = s.plotData[k].slice();
      const fills = [];
      for (const [first, col] of [[4, BEAR], [14, BULL]]) {
        for (let k = 0; k < 9; k++) {
          fills.push({ plot1: `plot${first + k}`, plot2: `plot${first + k + 1}`, options: { color: c(col, GRAD_TRANSP[k]) } });
        }
        fills.push({ plot1: `plot${first + 9}`, plot2: "plot3", options: { color: c(col, 99) } });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        barColors: s.barColors.slice()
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
var DynamicVolumeProfileOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicVolumeProfileOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
