import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/entropy-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  entropyLength: 20,
  atrLength: 14,
  bandMultiplier: 1.5,
  maType: "SMA",
  showBands: true,
  showBackground: true,
  entropyThreshold: 2,
  showCandleColoring: true,
  minBodyPercent: 0.03
};
var inputConfig = [
  { id: "entropyLength", type: "int", title: "Entropy Length", defval: 20 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "bandMultiplier", type: "float", title: "Band Multiplier", defval: 1.5, step: 0.1 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "SMA", options: ["SMA", "EMA", "WMA"] },
  { id: "showBands", type: "bool", title: "Show Bands", defval: true },
  { id: "showBackground", type: "bool", title: "Color Background by Entropy", defval: true },
  { id: "entropyThreshold", type: "float", title: "Entropy Threshold for Dynamic Background", defval: 2 },
  { id: "showCandleColoring", type: "bool", title: "Color Candles Based on Entropy Bands", defval: true },
  { id: "minBodyPercent", type: "float", title: "Minimum Candle Body Size (%) to Confirm Breakout", defval: 0.03 }
];
var BAND_COLOR = String(color.rgb(47, 192, 187));
var FILL_COLOR = String(color.rgb(146, 146, 148, 94));
var plotConfig = [
  { id: "plot0", title: "Midline", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Upper Band", color: BAND_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: BAND_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Upper Fill Edge", color: "transparent", lineWidth: 1 },
  { id: "plot4", title: "Lower Fill Edge", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Entropy Bands (TechnoBlooms)",
  shortTitle: "Entropy Bands (TechnoBlooms)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.entropyLength;
  const basisStep = () => {
    if (cfg.maType === "EMA")
      return taStep.ema(len);
    if (cfg.maType === "WMA") {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    return new WindowSma(len);
  };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        basis: basisStep(),
        entropy: new WindowSma(len),
        atr: taStep.atr(cfg.atrLength),
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.basis, s.entropy, s.atr];
      s.lists = [s.barColors];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const basis = s.basis.step(close);
      const entropy = s.entropy.step((b.high - b.low) / close);
      const atr = s.atr.step(b.high, b.low, close);
      const width = cfg.bandMultiplier * (entropy + atr);
      const upper = basis + width;
      const lower = basis - width;
      const time = b.time;
      s.plot0[i] = { time, value: cfg.showBands ? fin(basis) : NaN, color: color.blue };
      s.plot1[i] = { time, value: cfg.showBands ? fin(upper) : NaN, color: BAND_COLOR };
      s.plot2[i] = { time, value: cfg.showBands ? fin(lower) : NaN, color: BAND_COLOR };
      s.plot3[i] = { time, value: fin(upper) };
      s.plot4[i] = { time, value: fin(lower) };
      if (cfg.showCandleColoring) {
        const bodyPercent = Math.abs(close - b.open) / close * 100;
        if (!gt(bodyPercent, cfg.minBodyPercent))
          return;
        const c = gt(close, upper) ? "#06f093" : lt(close, lower) ? "#ff03ea" : "#6e6b6f";
        s.barColors.push({ time: b.time, color: c });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        fills: [{ plot1: "plot3", plot2: "plot4", options: { color: FILL_COLOR }, colors: new Array(n).fill(FILL_COLOR) }],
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
var EntropyBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EntropyBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
