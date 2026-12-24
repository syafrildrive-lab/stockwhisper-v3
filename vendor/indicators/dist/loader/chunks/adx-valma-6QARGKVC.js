import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  AlmaStep,
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-valma.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 14,
  offsetValma: 0.7,
  sigma: 4,
  th: 22.5,
  smoothingMode: "Fast",
  showSignals: true,
  visualOffset: -1,
  adxMode: "Normalized ADX",
  normLen: 50
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "offsetValma", type: "float", title: "ALMA Offset", defval: 0.7, step: 0.025 },
  { id: "sigma", type: "float", title: "ALMA Sigma", defval: 4, step: 0.25 },
  { id: "th", type: "float", title: "Trend Threshold", defval: 22.5 },
  { id: "smoothingMode", type: "string", title: "DI Smoothing Mode", defval: "Fast", options: ["Fast", "Standard"] },
  { id: "showSignals", type: "bool", title: "Show Signals on Main Chart", defval: true },
  { id: "visualOffset", type: "int", title: "Signal Visual Offset", defval: -1, min: -10, max: 10 },
  { id: "adxMode", type: "string", title: "ADX Mode", defval: "Normalized ADX", options: ["Standard ADX", "Normalized ADX"] },
  { id: "normLen", type: "int", title: "Normalization Lookback", defval: 50, min: 1 }
];
var DI_PLUS_COL = color.rgb(4, 117, 0);
var DI_MINUS_COL = "#7e0000";
var ADX_UP = "#00ff15";
var ADX_DOWN = "#ff0000";
var FILL_UP = String(color.new("#00ff08", 90));
var FILL_DOWN = String(color.new("#ff0000", 90));
var plotConfig = [
  { id: "plot0", title: "DI+", color: DI_PLUS_COL, lineWidth: 1 },
  { id: "plot1", title: "DI-", color: DI_MINUS_COL, lineWidth: 1 },
  { id: "plot2", title: "ADX Final", color: ADX_UP, lineWidth: 2 }
];
var metadata = {
  title: "ADX-vALMA (N)",
  shortTitle: "ADX-vALMA (N)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var div = (x, y) => y === 0 ? NaN : x / y;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, offsetValma: off, sigma: sig } = cfg;
  const fast = cfg.smoothingMode === "Fast";
  const normalized = cfg.adxMode === "Normalized ADX";
  return {
    init() {
      const s = {
        tr: taStep.tr(true),
        rmas: fast ? [] : [taStep.rma(len), taStep.rma(len), taStep.rma(len)],
        lo: new WindowExtreme(true, cfg.normLen),
        hi: new WindowExtreme(false, cfg.normLen),
        almaVol: new AlmaStep(len, off, sig),
        almaPlus: fast ? new AlmaStep(len, off, sig) : null,
        almaMinus: fast ? new AlmaStep(len, off, sig) : null,
        almaTR: fast ? new AlmaStep(len, off, sig) : null,
        almaDx: new AlmaStep(len, off, sig),
        diPlus: [],
        diMinus: [],
        adxFinal: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.tr, ...s.rmas, ...normalized ? [s.lo, s.hi] : [], s.almaVol, s.almaDx];
      if (fast)
        s.steps.push(s.almaPlus, s.almaMinus, s.almaTR);
      s.series = [s.diPlus, s.diMinus, s.adxFinal, s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume === void 0 || b.volume === null || isNaN(b.volume) ? 1 : b.volume;
      const almaVol = s.almaVol.step(vol);
      const valma = (x, value) => div(x.step(value * vol), almaVol);
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? -(b.low - bars[i - 1].low) : NaN;
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const tr = s.tr.step(b.high, b.low, b.close);
      const sPlus = fast ? valma(s.almaPlus, plusDM) : s.rmas[0].step(plusDM);
      const sMinus = fast ? valma(s.almaMinus, minusDM) : s.rmas[1].step(minusDM);
      const sTR = fast ? valma(s.almaTR, tr) : s.rmas[2].step(tr);
      const diPlus = div(sPlus, sTR) * 100;
      const diMinus = div(sMinus, sTR) * 100;
      s.diPlus[i] = diPlus;
      s.diMinus[i] = diMinus;
      const dx = div(Math.abs(diPlus - diMinus), max(diPlus + diMinus, 1e-10)) * 100;
      const adxRaw = valma(s.almaDx, dx);
      let adxFinal = adxRaw;
      if (normalized) {
        const lo = s.lo.step(adxRaw);
        const hi = s.hi.step(adxRaw);
        adxFinal = div(100 * (adxRaw - lo), max(hi - lo, 1e-10));
      }
      s.adxFinal[i] = adxFinal;
      const time = b.time;
      s.plot0[i] = { time, value: diPlus, color: DI_PLUS_COL };
      s.plot1[i] = { time, value: diMinus, color: DI_MINUS_COL };
      s.plot2[i] = { time, value: adxFinal, color: i > 0 && ge(adxFinal, s.adxFinal[i - 1]) ? ADX_UP : ADX_DOWN };
      s.fillColors[i] = gt(diPlus, diMinus) ? FILL_UP : FILL_DOWN;
    },
    result(s, bars) {
      const n = bars.length;
      const { diPlus, diMinus } = s;
      const markers = [];
      if (cfg.showSignals) {
        const interval = barInterval(bars);
        for (let i = 1; i < n; i++) {
          const j = i + cfg.visualOffset;
          if (j < 0)
            continue;
          const t = barTime(bars, j, interval);
          if (diPlus[i] > diMinus[i] && diPlus[i - 1] <= diMinus[i - 1]) {
            markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, size: "small", forceOverlay: true });
          }
          if (diPlus[i] < diMinus[i] && diPlus[i - 1] >= diMinus[i - 1]) {
            markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small", forceOverlay: true });
          }
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: cfg.th, options: { title: "Threshold Line", color: String(color.new(color.gray, 50)), linestyle: "dashed" } },
          { value: 100, options: { title: "Upper Bound", color: String(color.new(color.red, 80)), linestyle: "dashed" } },
          { value: 0, options: { title: "Lower Bound", color: String(color.new(color.green, 80)), linestyle: "dashed" } }
        ],
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        markers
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
var ADXvALMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ADXvALMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
