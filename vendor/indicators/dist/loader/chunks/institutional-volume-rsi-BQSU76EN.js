import {
  WindowSma,
  WindowStdev,
  WindowVwma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/institutional-volume-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  srcType: "VWMA (Volume Weighted)",
  bbLen: 20,
  bbMult: 2
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "srcType", type: "string", title: "Source Type", defval: "VWMA (Volume Weighted)", options: ["VWMA (Volume Weighted)", "Close (Standard)"] },
  { id: "bbLen", type: "int", title: "Bands Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "Bands Multiplier", defval: 2, min: 0.1, step: 0.1 }
];
var BAND_COL = String(color.new(color.gray, 50));
var BASE_COL = String(color.new(color.white, 70));
var FILL_COL = String(color.new(color.blue, 95));
var BULL_COL = "#00E676";
var BEAR_COL = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot2", title: "Baseline", color: BASE_COL, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Institutional RSI", color: BULL_COL, lineWidth: 2 },
  { id: "plot4", title: "Bullish Extreme", color: color.white, lineWidth: 3, style: "circles" },
  { id: "plot5", title: "Bearish Extreme", color: color.white, lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "Institutional Volume RSI [Adaptive]",
  shortTitle: "IV-RSI [Adaptive]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const useVwma = cfg.srcType === "VWMA (Volume Weighted)";
  return {
    init() {
      const vwma = useVwma ? new WindowVwma(cfg.rsiLen) : null;
      const rsi = taStep.rsi(cfg.rsiLen);
      const basis = new WindowSma(cfg.bbLen);
      const dev = new WindowStdev(cfg.bbLen);
      const s = {
        vwma,
        rsi,
        basis,
        dev,
        plots: Array.from({ length: 6 }, () => []),
        flags: [[], []],
        times: [[], []],
        steps: [...vwma ? [vwma] : [], rsi, basis, dev],
        vars: { prevRsi: NaN, prevUpper: NaN, prevLower: NaN },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const rsiSrc = s.vwma ? s.vwma.step(b.close, b.volume ?? NaN) : b.close;
      const rsi = s.rsi.step(rsiSrc);
      const basis = s.basis.step(rsi);
      const dev = s.dev.step(rsi);
      const upper = basis + dev * cfg.bbMult;
      const lower = basis - dev * cfg.bbMult;
      const crossUp = i > 0 && rsi > upper && v.prevRsi <= v.prevUpper;
      const crossDn = i > 0 && rsi < lower && v.prevRsi >= v.prevLower;
      v.prevRsi = rsi;
      v.prevUpper = upper;
      v.prevLower = lower;
      const p = s.plots;
      p[0][i] = { time, value: upper, color: BAND_COL };
      p[1][i] = { time, value: lower, color: BAND_COL };
      p[2][i] = { time, value: basis, color: BASE_COL };
      p[3][i] = { time, value: rsi, color: gt(rsi, basis) ? BULL_COL : BEAR_COL };
      p[4][i] = { time, value: crossUp ? rsi : NaN, color: color.white };
      p[5][i] = { time, value: crossDn ? rsi : NaN, color: color.white };
      s.flags[0][i] = crossUp;
      s.flags[1][i] = crossDn;
      if (crossUp)
        s.times[0].push(time);
      if (crossDn)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3, plot4, plot5] = s.plots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5 },
        // fill(p_upper, p_lower, color = color.new(color.blue, 95), title = "Volatility Zone")
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Volatility Zone", color: FILL_COL } }],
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
  { id: "alert0", title: "Bullish Volatility Breakout", message: "IV-RSI broke above Upper Band" },
  { id: "alert1", title: "Bearish Volatility Breakout", message: "IV-RSI broke below Lower Band" }
];
var InstitutionalVolumeRSI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  InstitutionalVolumeRSI,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
