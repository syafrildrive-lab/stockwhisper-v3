import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-scaled-deviation-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 20,
  devLen: 20,
  upper: 1,
  lower: -1,
  atrLen: 14,
  atrMult: 1.5
};
var inputConfig = [
  { id: "len", type: "int", title: "Momentum Length", defval: 20, min: 1 },
  { id: "devLen", type: "int", title: "Deviation Length", defval: 20, min: 1 },
  { id: "upper", type: "float", title: "Upper Threshold", defval: 1, step: 0.2 },
  { id: "lower", type: "float", title: "Lower Threshold", defval: -1, step: 0.2 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Reaction Multiplier", defval: 1.5, step: 0.1 }
];
var ZERO_COL = String(color.new(color.gray, 50));
var OSC_COL = "#2962FF";
var LONG_COL = String(color.new(color.rgb(0, 180, 255), 40));
var SHORT_COL = String(color.new(color.rgb(255, 80, 60), 40));
var FILL_LONG = String(color.new(color.rgb(0, 180, 255), 70));
var FILL_SHORT = String(color.new(color.rgb(255, 80, 60), 70));
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: ZERO_COL, lineWidth: 1 },
  { id: "plot1", title: "Oscillator", color: OSC_COL, lineWidth: 2 }
];
var metadata = {
  title: "ATR-Scaled Deviation Oscillator",
  shortTitle: "ATR-DevOsc",
  overlay: false
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, devLen, upper, lower, atrLen, atrMult } = cfg;
  return {
    init() {
      const atr = taStep.atr(atrLen);
      const atrAvg = new WindowSma(atrLen);
      const ema = taStep.ema(2);
      const longX = taStep.crossover();
      const shortX = taStep.crossunder();
      const s = {
        atr,
        atrAvg,
        ema,
        longX,
        shortX,
        plot0: [],
        plot1: [],
        fillColors: [],
        candles: [],
        flags: [[], []],
        times: [[], []],
        // var int Trend = 0
        steps: [atr, atrAvg, ema, longX, shortX],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.plot0, s.plot1, s.fillColors, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const at = (j) => j >= 0 ? bars[j].close : NaN;
      const atrVal = s.atr.step(b.high, b.low, b.close);
      const atrAvg = s.atrAvg.step(atrVal);
      const currMom = at(i) - at(i - len);
      let sumSq = 0;
      for (let k = 0; k <= devLen - 1; k++) {
        const delta = at(i - k) - at(i - k - len);
        sumSq += delta * delta;
      }
      const dev = Math.sqrt(sumSq / devLen);
      const atrRatio = eq(atrAvg, 0) ? 1 : atrVal / atrAvg * atrMult;
      const devAdj = dev / atrRatio;
      const osc = currMom / (eq(devAdj, 0) ? 1 : devAdj);
      const smoothOsc = s.ema.step(osc);
      const longSignal = s.longX.step(smoothOsc, upper);
      const shortSignal = s.shortX.step(smoothOsc, lower);
      if (longSignal)
        s.vars.trend = 1;
      else if (shortSignal)
        s.vars.trend = -1;
      const trend = s.vars.trend;
      const coloring = trend === 1 ? LONG_COL : trend === -1 ? SHORT_COL : "transparent";
      s.plot0[i] = { time: b.time, value: 0, color: ZERO_COL };
      s.plot1[i] = { time: b.time, value: Number.isFinite(smoothOsc) ? smoothOsc : NaN, color: OSC_COL };
      s.fillColors[i] = trend >= 0 ? FILL_LONG : FILL_SHORT;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: coloring,
        borderColor: coloring,
        wickColor: coloring,
        forceOverlay: true
      };
      s.flags[0][i] = !!longSignal;
      s.flags[1][i] = !!shortSignal;
      if (longSignal)
        s.times[0].push(b.time);
      if (shortSignal)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // hline(upper) / hline(lower): default colour and style
        hlines: [
          { value: upper, options: { title: "Upper Threshold", color: "#787B86", linestyle: "dashed" } },
          { value: lower, options: { title: "Lower Threshold", color: "#787B86", linestyle: "dashed" } }
        ],
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillColors.slice() }],
        plotCandles: { trendCandles: s.candles.slice() },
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
  { id: "alert0", title: "ATR-DevOsc Long", message: "ATR-DevOsc: Long signal on {{ticker}} at {{close}}" },
  { id: "alert1", title: "ATR-DevOsc Short", message: "ATR-DevOsc: Short signal on {{ticker}} at {{close}}" }
];
var AtrScaledDeviationOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AtrScaledDeviationOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
