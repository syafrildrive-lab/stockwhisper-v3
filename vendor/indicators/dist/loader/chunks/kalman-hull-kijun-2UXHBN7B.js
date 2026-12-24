import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kalman-hull-kijun.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  basePeriod: 26,
  src: "close",
  measurementNoise: 3,
  processNoise: 0.01,
  showKijun: true,
  showFill: true,
  lineWidth: 3,
  paintCandles: true,
  longColor: "#00ff00",
  shortColor: "#ff0000"
};
var inputConfig = [
  { id: "basePeriod", type: "int", title: "Kijun Base Period", defval: 26, group: "Kijun Sen Base Settings" },
  { id: "src", type: "source", title: "Kalman Price Source", defval: "close", group: "Kalman Hull Settings" },
  {
    id: "measurementNoise",
    type: "float",
    title: "Measurement Noise",
    defval: 3,
    step: 1,
    group: "Kalman Hull Settings",
    tooltip: "Lookback Period/ Calculation Length"
  },
  { id: "processNoise", type: "float", title: "Process Noise", defval: 0.01, step: 0.01, group: "Kalman Hull Settings" },
  { id: "showKijun", type: "bool", title: "Show Kijun on Chart?", defval: true, group: "Plotting and UI Settings" },
  { id: "showFill", type: "bool", title: "Show Gradient Fill", defval: true, group: "Plotting and UI Settings" },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 3, group: "Plotting and UI Settings" },
  { id: "paintCandles", type: "bool", title: "Paint candles according to Trend?", defval: true, group: "Plotting and UI Settings" },
  { id: "longColor", type: "color", title: "Long Color", defval: "#00ff00", group: "Plotting and UI Settings", inline: "Col" },
  { id: "shortColor", type: "color", title: "Short Color", defval: "#ff0000", group: "Plotting and UI Settings", inline: "Col" }
];
var plotConfig = [
  { id: "plot0", title: "Kalman Hull Kijun", color: "#00ff00", lineWidth: 3, visible: "showKijun" },
  { id: "plot1", title: "Price (hidden)", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Rim Lower", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Rim Upper", color: "#2962ff", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Kalman Hull Kijun [BackQuant]",
  shortTitle: "Kalman Hull Kijun [BackQuant]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const longStrong = String(color.new(cfg.longColor, 10));
  const longWeak = String(color.new(cfg.longColor, 85));
  const shortStrong = String(color.new(cfg.shortColor, 10));
  const shortWeak = String(color.new(cfg.shortColor, 85));
  const longRim = String(color.new(cfg.longColor, 35));
  const shortRim = String(color.new(cfg.shortColor, 35));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        lo: new WindowExtreme(true, cfg.basePeriod),
        hi: new WindowExtreme(false, cfg.basePeriod),
        atr: taStep.atr(14),
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        upTop: [],
        upBottom: [],
        upTopColor: [],
        upBottomColor: [],
        dnTop: [],
        dnBottom: [],
        dnTopColor: [],
        dnBottomColor: [],
        upRim: [],
        dnRim: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        // var float[] stateEstimate = array.new_float(5, na); var float[] errorCovariance = array.new_float(5, 100.0).
        // The 5 elements always hold the same value (same start, same update), so one state is kept.
        vars: { state: NaN, cov: 100 },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.lo, s.hi, s.atr];
      s.lists = [s.barColors, ...s.times];
      s.series = [
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.upTop,
        s.upBottom,
        s.upTopColor,
        s.upBottomColor,
        s.dnTop,
        s.dnBottom,
        s.dnTopColor,
        s.dnBottomColor,
        s.upRim,
        s.dnRim,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const kalman = (src, noise) => {
        const predState = v.state;
        const predCov = v.cov + cfg.processNoise;
        const kg = predCov / (predCov + noise);
        v.state = predState + kg * (src - predState);
        v.cov = (1 - kg) * predCov;
        return v.state;
      };
      const p = value(b);
      if (isNaN(v.state)) {
        v.state = p;
        v.cov = 1;
      }
      kalman(p, cfg.measurementNoise);
      const half = kalman(p, cfg.measurementNoise / 2);
      const full = kalman(p, cfg.measurementNoise);
      const hma = kalman(2 * half - full, Math.round(Math.sqrt(cfg.measurementNoise)));
      const base = (s.lo.step(hma) + s.hi.step(hma)) / 2;
      const atr = s.atr.step(b.high, b.low, b.close);
      const time = b.time;
      const c = b.close;
      const col = gt(p, base) ? cfg.longColor : lt(p, base) ? cfg.shortColor : color.white;
      const above = gt(c, base);
      const below = lt(c, base);
      s.upTop[i] = above ? c : base;
      s.upBottom[i] = above ? base : c;
      s.upTopColor[i] = above ? longStrong : null;
      s.upBottomColor[i] = above ? longWeak : null;
      s.dnTop[i] = below ? base : c;
      s.dnBottom[i] = below ? c : base;
      s.dnTopColor[i] = below ? shortStrong : null;
      s.dnBottomColor[i] = below ? shortWeak : null;
      s.upRim[i] = above ? longRim : "transparent";
      s.dnRim[i] = below ? shortRim : "transparent";
      if (cfg.paintCandles)
        s.barColors.push({ time, color: col });
      s.plot0[i] = { time, value: base, color: col };
      s.plot1[i] = { time, value: cfg.showFill ? c : NaN };
      s.plot2[i] = { time, value: c - atr * 0.08 };
      s.plot3[i] = { time, value: c + atr * 0.08 };
      const long = gt(p, base);
      const short = lt(p, base);
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(time);
      if (short)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          // Up Energy
          {
            plot1: "plot1",
            plot2: "plot0",
            gradient: { topValue: s.upTop.slice(), bottomValue: s.upBottom.slice(), topColor: s.upTopColor.slice(), bottomColor: s.upBottomColor.slice() }
          },
          // Down Energy
          {
            plot1: "plot1",
            plot2: "plot0",
            gradient: { topValue: s.dnTop.slice(), bottomValue: s.dnBottom.slice(), topColor: s.dnTopColor.slice(), bottomColor: s.dnBottomColor.slice() }
          },
          // Up Rim
          { plot1: "plot1", plot2: "plot2", colors: s.upRim.slice() },
          // Down Rim
          { plot1: "plot1", plot2: "plot3", colors: s.dnRim.slice() }
        ],
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Kalman Hull Kijun Long", message: "Kalman Hull Kijun Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Kalman Hull Kijun Short", message: "Kalman Hull Kijun Short {{exchange}}:{{ticker}}" }
];
var KalmanHullKijun = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KalmanHullKijun,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
