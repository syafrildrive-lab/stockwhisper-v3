import {
  alertStates,
  crossedOver
} from "./chunk-JJ5JHFUC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kinetic-slippage-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  volEmaLength: 20,
  sigLength: 9,
  sigSpike: 0
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR / Range Period", defval: 14, min: 1 },
  { id: "volEmaLength", type: "int", title: "Volume EMA Period", defval: 20, min: 1 },
  { id: "sigLength", type: "int", title: "Signal Line Period", defval: 9, min: 1 },
  { id: "sigSpike", type: "float", title: "Spike Signal Level", defval: 0, min: 0 }
];
var upColor = String(color.new(color.green, 30));
var downColor = String(color.new(color.red, 30));
var plotConfig = [
  { id: "plot0", title: "KSI Histogram", color: upColor, lineWidth: 2, style: "histogram" },
  { id: "plot1", title: "Signal Line", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "Kinetic Slippage Index (KSI)",
  shortTitle: "KSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const tr = taStep.tr(true);
      const emaVol = taStep.ema(cfg.volEmaLength);
      const sig = taStep.ema(cfg.sigLength);
      const s = { tr, emaVol, sig, ksiPine: [], plot0: [], plot1: [], steps: [tr, emaVol, sig], vars: {}, lists: [], series: [] };
      s.series = [s.ksiPine, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const trueRange = s.tr.step(b.high, b.low, b.close) ?? NaN;
      const volume = b.volume ?? NaN;
      const emaVolume = s.emaVol.step(volume) ?? NaN;
      let ksi = 0;
      if (gt(emaVolume, 0)) {
        const den = volume * emaVolume;
        ksi = (den === 0 ? NaN : Math.pow(trueRange, 2) / den) * 1e6;
      }
      const signal = s.sig.step(ksi) ?? NaN;
      s.ksiPine[i] = isNaN(ksi) && volume * emaVolume === 0 && Math.pow(trueRange, 2) > 0 ? Infinity : ksi;
      s.plot0[i] = { time: b.time, value: ksi, color: gt(ksi, signal) ? upColor : downColor };
      s.plot1[i] = { time: b.time, value: signal, color: color.orange };
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } },
          { value: cfg.sigSpike, options: { title: "Spike Line", color: color.orange, linestyle: "dashed" } }
        ],
        alerts: alertStates(alertConditions, bars, [crossedOver(s.ksiPine, cfg.sigSpike)])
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
  {
    id: "alert0",
    title: "KSI Anomalous Spike",
    message: "KSI Alert! Anomalous volume/range divergence detected on {{exchange}}:{{ticker}}, TF: {{interval}}. Potential trend exhaustion or false breakout."
  }
];
var KineticSlippageIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KineticSlippageIndex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
