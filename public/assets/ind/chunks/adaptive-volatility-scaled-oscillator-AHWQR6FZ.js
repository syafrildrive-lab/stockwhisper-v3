import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-volatility-scaled-oscillator.ts
import { taStep, taCore, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  metricMeasure: "Standard Deviation",
  length: 20,
  dev: 12,
  periodVol: 14,
  smoothingLength: 5
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  {
    id: "metricMeasure",
    type: "string",
    title: "Volatility Measure",
    defval: "Standard Deviation",
    options: ["Volume", "Close", "Standard Deviation", "ATR", "Yang"]
  },
  { id: "length", type: "int", title: "Bars to Analyze", defval: 20, min: 2 },
  { id: "dev", type: "int", title: "ATR / Standard Deviation Period", defval: 12, min: 1 },
  { id: "periodVol", type: "int", title: "Yang Volatility Period", defval: 14, min: 1 },
  { id: "smoothingLength", type: "int", title: "Smoothing Period", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Scaled Volatility", color: "#2962ff", lineWidth: 2, style: "columns" },
  { id: "plot1", title: "Adaptive Smoothing", color: "#2962ff", lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: color.gray, linestyle: "dashed" },
  { id: "hline_high", price: 2, title: "High Volatility", color: color.blue, linestyle: "dotted" },
  { id: "hline_low", price: -2, title: "Low Volatility", color: color.blue, linestyle: "dotted" }
];
var metadata = {
  title: "Adaptive Volatility-Scaled Oscillator [AVSO] (Zeiierman)",
  shortTitle: "Adaptive Volatility-Scaled Oscillator [AVSO] (Zeiierman)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcOf = barSource(cfg.src);
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  const zero = (x) => isNaN(x) ? 0 : x;
  const yang = (b, s) => {
    const rOo = zero(Math.log(b.open / s.vars.prevClose));
    const rOc = zero(Math.log(b.close / b.open));
    const rHl = zero(Math.log(b.high / b.low));
    const k = 0.34;
    const c = 0.34;
    let s2 = k * s.vOo.variance(rOo) + (1 - k) * s.vOc.variance(rOc) + c * s.vHl.variance(rHl);
    s2 = !isNaN(s2) && !(0 - s2 > EPS) ? s2 : 0;
    return Math.sqrt(s2);
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let measure;
      let atr = null;
      let dev = null;
      let vOo = null;
      let vOc = null;
      let vHl = null;
      switch (cfg.metricMeasure) {
        case "Volume":
          measure = (b) => b.volume ?? NaN;
          break;
        case "Close":
          measure = (b) => b.close;
          break;
        case "ATR":
          atr = taStep.atr(cfg.dev);
          measure = (b, s2) => s2.atr.step(b.high, b.low, b.close);
          break;
        case "Yang":
          taCore.variance([], cfg.periodVol);
          vOo = new WindowStdev(cfg.periodVol);
          vOc = new WindowStdev(cfg.periodVol);
          vHl = new WindowStdev(cfg.periodVol);
          measure = yang;
          break;
        default:
          dev = new WindowStdev(cfg.dev);
          measure = (b, s2) => s2.dev.step(b.close);
      }
      const s = {
        measure,
        atr,
        dev,
        vOo,
        vOc,
        vHl,
        mean: new WindowSma(cfg.length),
        sd: new WindowStdev(cfg.length),
        plot0: [],
        plot1: [],
        bgColors: [],
        steps: [],
        vars: { ema: NaN, prevClose: NaN },
        lists: [],
        series: []
      };
      s.steps = [atr, dev, vOo, vOc, vHl, s.mean, s.sd].filter((m) => m !== null);
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const m = s.measure(b, s);
      v.prevClose = b.close;
      const dollarVolume = srcOf(b) * m;
      const metric = gt(dollarVolume, 0) ? Math.log(dollarVolume) / 10 : NaN;
      const mean = s.mean.step(metric);
      const sd = s.sd.step(metric);
      const z = (metric - mean) / sd;
      if (i === 0)
        v.ema = z;
      if (Number.isFinite(z)) {
        const len = cfg.smoothingLength + Math.trunc(Math.abs(z) * 2);
        const alpha = 2 / (len + 1);
        v.ema = alpha * z + (1 - alpha) * (Number.isFinite(v.ema) ? v.ema : 0);
      }
      const clamped = Math.max(Math.min(z, 3), -3);
      const norm = (clamped + 3) / 6;
      const r = Math.trunc(173 + (41 - 173) * norm);
      const g = Math.trunc(216 + (98 - 216) * norm);
      const bl = Math.trunc(230 + (255 - 230) * norm);
      const zColor = String(color.rgb(r, g, bl));
      if (gt(z, 2))
        s.bgColors.push({ id: "bgcolor0", time: b.time, color: String(color.new(zColor, 80)) });
      else if (gt(-2, z))
        s.bgColors.push({ id: "bgcolor1", time: b.time, color: String(color.new(zColor, 80)) });
      s.plot0[i] = { time: b.time, value: finite(z), color: zColor };
      s.plot1[i] = { time: b.time, value: finite(v.ema), color: zColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        bgColors: s.bgColors.slice()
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
var AdaptiveVolatilityScaledOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  AdaptiveVolatilityScaledOscillator,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
