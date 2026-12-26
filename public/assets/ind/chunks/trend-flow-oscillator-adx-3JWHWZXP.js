import {
  WindowSma,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-flow-oscillator-adx.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  mfiLen: 14,
  cmfLen: 20,
  src: "hlc3",
  smoothLen: 2,
  adxLen: 14,
  diLen: 14
};
var inputConfig = [
  { id: "mfiLen", type: "int", title: "MFI Length", defval: 14, min: 1 },
  { id: "cmfLen", type: "int", title: "CMF Length", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "smoothLen", type: "int", title: "TFO Smoothing", defval: 2, min: 1, max: 10 },
  { id: "adxLen", type: "int", title: "ADX Smoothing", defval: 14 },
  { id: "diLen", type: "int", title: "DI Length", defval: 14 }
];
var COL_UP_RISING = String(color.new("#46abe1", 20));
var COL_UP_FALLING = String(color.new("#1040df", 20));
var COL_DOWN_FALLING = String(color.new(color.red, 20));
var COL_DOWN_RISING = String(color.new(color.maroon, 20));
var BG_EXTREME = String(color.new(color.gray, 95));
var BAND_COL = String(color.new(color.gray, 70));
var plotConfig = [
  { id: "plot0", title: "TFO", color: COL_UP_RISING, lineWidth: 2 },
  { id: "plot1", title: "ADX (scaled)", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "CMF", color: String(color.new(color.blue, 70)), lineWidth: 1, display: "none" },
  { id: "plot3", title: "MFI Scaled", color: String(color.new(color.orange, 70)), lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: color.gray, linestyle: "dashed" },
  { id: "hline_upper", price: 0.7, title: "Upper", color: BAND_COL, linestyle: "dashed" },
  { id: "hline_lower", price: -0.7, title: "Lower", color: BAND_COL, linestyle: "dashed" }
];
var metadata = {
  title: "Trend Flow Oscillator (CMF + MFI) + ADX",
  shortTitle: "TFO+ADX",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        mfi: taStep.mfi(cfg.mfiLen),
        sumAd: new WindowSum(cfg.cmfLen),
        sumVol: new WindowSum(cfg.cmfLen),
        tfoSma: new WindowSma(cfg.smoothLen),
        tr: taStep.tr(false),
        trRma: taStep.rma(cfg.diLen),
        plusRma: taStep.rma(cfg.diLen),
        minusRma: taStep.rma(cfg.diLen),
        adxRma: taStep.rma(cfg.adxLen),
        tfo: [],
        plots: [[], [], [], []],
        bgColors: [],
        vars: { plus: NaN, minus: NaN },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [
        s.mfi,
        s.sumAd,
        s.sumVol,
        ...cfg.smoothLen > 1 ? [s.tfoSma] : [],
        s.tr,
        s.trRma,
        s.plusRma,
        s.minusRma,
        s.adxRma
      ];
      s.lists = [s.bgColors];
      s.series = [s.tfo, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const vol = b.volume ?? NaN;
      const mfi = ((s.mfi.step(value(b), vol) ?? NaN) - 50) / 50;
      const ad = eq(b.high, b.low) ? 0 : (2 * b.close - b.high - b.low) / (b.high - b.low) * vol;
      const sumAd = s.sumAd.step(ad);
      const sumVol = s.sumVol.step(vol);
      const cmf = sumAd / sumVol;
      const tfoRaw = cmf + mfi;
      const tfo = cfg.smoothLen > 1 ? s.tfoSma.step(tfoRaw) : tfoRaw;
      s.tfo[i] = tfo;
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? -(b.low - bars[i - 1].low) : NaN;
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const trRma = s.trRma.step(s.tr.step(b.high, b.low, b.close) ?? NaN) ?? NaN;
      const plusRaw = 100 * (s.plusRma.step(plusDM) ?? NaN) / trRma;
      const minusRaw = 100 * (s.minusRma.step(minusDM) ?? NaN) / trRma;
      if (!isNaN(plusRaw))
        v.plus = plusRaw;
      if (!isNaN(minusRaw))
        v.minus = minusRaw;
      const plus = v.plus;
      const minus = v.minus;
      const sumDM = plus + minus;
      const dx = Math.abs(plus - minus) / (eq(sumDM, 0) ? 1 : sumDM);
      const adxRaw = 100 * (s.adxRma.step(dx) ?? NaN);
      const adxNorm = (adxRaw - 25) / 25;
      const prev = i > 0 ? s.tfo[i - 1] : NaN;
      const c = ge(tfo, 0) ? gt(tfo, prev) ? COL_UP_RISING : COL_UP_FALLING : lt(tfo, prev) ? COL_DOWN_FALLING : COL_DOWN_RISING;
      s.plots[0][i] = { time, value: fin(tfo), color: c };
      s.plots[1][i] = { time, value: fin(adxNorm), color: color.yellow };
      s.plots[2][i] = { time, value: fin(cmf) };
      s.plots[3][i] = { time, value: fin(mfi) };
      if (gt(Math.abs(tfo), 1))
        s.bgColors.push({ time, color: BG_EXTREME });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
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
var TrendFlowOscillatorAdx = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  TrendFlowOscillatorAdx,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
