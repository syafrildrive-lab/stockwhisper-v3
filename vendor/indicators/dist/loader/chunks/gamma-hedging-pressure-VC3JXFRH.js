import {
  WindowExtreme,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gamma-hedging-pressure.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  gammaLength: 20,
  normLookback: 100,
  useSmoothing: true,
  smoothLength: 5,
  extremeLevel: 70
};
var inputConfig = [
  { id: "gammaLength", type: "int", title: "Gamma Calculation Length", defval: 20 },
  { id: "normLookback", type: "int", title: "Normalization Lookback", defval: 100 },
  { id: "useSmoothing", type: "bool", title: "Enable EMA Smoothing", defval: true },
  { id: "smoothLength", type: "int", title: "EMA Length", defval: 5 },
  { id: "extremeLevel", type: "int", title: "Extreme Level", defval: 70, min: 50, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Bullish Gamma Pressure", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Bearish Gamma Pressure", color: color.red, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_extreme", price: 70, title: "Extreme Level", color: color.gray, linestyle: "dashed" },
  { id: "hline_zero", price: 0, title: "Zero Line", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "Gamma Hedging Pressure PRO (0\u2013100 / 0\u2013100)",
  shortTitle: "Gamma Hedging Pressure PRO (0\u2013100 / 0\u2013100)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBg = String(color.new(color.green, 85));
  const bearBg = String(color.new(color.red, 85));
  const level = cfg.extremeLevel;
  return {
    init() {
      const s = {
        dev: new WindowStdev(cfg.gammaLength),
        lowest: new WindowExtreme(true, cfg.normLookback),
        highest: new WindowExtreme(false, cfg.normLookback),
        ema: cfg.useSmoothing ? taStep.ema(cfg.smoothLength) : null,
        close: [],
        bulls: [],
        bears: [],
        plot0: [],
        plot1: [],
        bgColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.dev, s.lowest, s.highest, ...s.ema ? [s.ema] : []];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.close, s.bulls, s.bears, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      s.close[i] = c;
      const volatility = s.dev.step(c);
      const momentum = i - cfg.gammaLength >= 0 ? c - s.close[i - cfg.gammaLength] : NaN;
      const gammaRaw = momentum / (isNaN(volatility) ? NaN : Math.max(volatility, 1e-5));
      const lowestVal = s.lowest.step(gammaRaw);
      const highestVal = s.highest.step(gammaRaw);
      const d = highestVal - lowestVal;
      const rangeVal = isNaN(d) ? NaN : Math.max(d, 1e-5);
      const gammaNorm = 200 * (gammaRaw - lowestVal) / rangeVal - 100;
      const g = s.ema ? s.ema.step(gammaNorm) : gammaNorm;
      const bullPressure = isNaN(g) ? NaN : Math.max(g, 0);
      const bearPressure = isNaN(g) ? NaN : Math.abs(Math.min(g, 0));
      s.bulls[i] = bullPressure;
      s.bears[i] = bearPressure;
      s.plot0[i] = { time, value: fin(bullPressure), color: color.green };
      s.plot1[i] = { time, value: fin(bearPressure), color: color.red };
      const bg = gt(bullPressure, level) ? bullBg : gt(bearPressure, level) ? bearBg : null;
      if (bg)
        s.bgColors.push({ time, color: bg });
      const pBull = i > 0 ? s.bulls[i - 1] : NaN;
      const pBear = i > 0 ? s.bears[i - 1] : NaN;
      const flags = [
        gt(bullPressure, level),
        gt(bearPressure, level),
        bullPressure > level && pBull <= level,
        bearPressure > level && pBear <= level
      ];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.extremeLevel, options: { title: "Extreme Level", color: color.gray, linestyle: "dashed" } },
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }
        ],
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Extreme Bullish Gamma", message: "Bullish Gamma Pressure above threshold" },
  { id: "alert1", title: "Extreme Bearish Gamma", message: "Bearish Gamma Pressure above threshold" },
  { id: "alert2", title: "Bullish Pressure Rising", message: "Bullish Gamma crossing extreme level" },
  { id: "alert3", title: "Bearish Pressure Rising", message: "Bearish Gamma crossing extreme level" }
];
var GammaHedgingPressure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  GammaHedgingPressure,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
