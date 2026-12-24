import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buy-low-sell-high-composite-upgraded-v6.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  useRSI: true,
  useEW: true,
  useCMO: true,
  useMACD: true,
  useMFI: true,
  useADX: true,
  useTEMA: false,
  rsiLength: 14,
  cmoLength: 14,
  macdFast: 12,
  macdSlow: 26,
  macdSignalLen: 9,
  mfiLength: 14,
  adxLen: 14,
  diLen: 14,
  smoothingLength: 4,
  slopeSmoothingLen: 3,
  slopeThreshold: 0.02
};
var inputConfig = [
  { id: "useRSI", type: "bool", title: "Use RSI", defval: true },
  { id: "useEW", type: "bool", title: "Use EW", defval: true },
  { id: "useCMO", type: "bool", title: "Use CMO", defval: true },
  { id: "useMACD", type: "bool", title: "Use MACD", defval: true },
  { id: "useMFI", type: "bool", title: "Use MFI", defval: true },
  { id: "useADX", type: "bool", title: "Use ADX", defval: true },
  { id: "useTEMA", type: "bool", title: "Use TEMA", defval: false },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "cmoLength", type: "int", title: "CMO Length", defval: 14, min: 1 },
  { id: "macdFast", type: "int", title: "MACD Fast Length", defval: 12, min: 1 },
  { id: "macdSlow", type: "int", title: "MACD Slow Length", defval: 26, min: 1 },
  { id: "macdSignalLen", type: "int", title: "MACD Signal Length", defval: 9, min: 1 },
  { id: "mfiLength", type: "int", title: "MFI Length", defval: 14, min: 1 },
  { id: "adxLen", type: "int", title: "ADX Smoothing Length", defval: 14, min: 1 },
  { id: "diLen", type: "int", title: "Directional Index Length", defval: 14, min: 1 },
  { id: "smoothingLength", type: "int", title: "Composite Smoothing Length", defval: 4, min: 1 },
  { id: "slopeSmoothingLen", type: "int", title: "Slope Smoothing Length", defval: 3, min: 1 },
  { id: "slopeThreshold", type: "float", title: "Slope Threshold", defval: 0.02, min: 1e-3, step: 1e-3 }
];
var plotConfig = [
  { id: "plot0", title: "Composite Inner", color: String(color.new(color.lime, 60)), lineWidth: 2, style: "area" },
  { id: "plot1", title: "Composite Outer", color: color.gray, lineWidth: 3 }
];
var metadata = {
  title: "Buy Low Sell High Composite Upgraded V6 [kristian6ncqq]",
  shortTitle: "BLSH",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function normalize(value, minValue, maxValue) {
  const delta = eq(maxValue - minValue, 0) ? 1e-4 : maxValue - minValue;
  return -1 + (value - minValue) / delta * 2;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const innerRed = String(color.new(color.red, 60));
  const innerLime = String(color.new(color.lime, 60));
  return {
    init() {
      const atr = taStep.atr(9);
      const rsi = taStep.rsi(cfg.rsiLength);
      const e5 = taStep.ema(5);
      const e35 = taStep.ema(35);
      const cmoUp = taStep.sum();
      const cmoDown = taStep.sum();
      const fast = taStep.ema(cfg.macdFast);
      const slow = taStep.ema(cfg.macdSlow);
      const signal = taStep.sma();
      const mfi = taStep.mfi(cfg.mfiLength);
      const tr = taStep.tr(false);
      const trRma = taStep.rma(cfg.diLen);
      const plusRma = taStep.rma(cfg.diLen);
      const minusRma = taStep.rma(cfg.diLen);
      const adxRma = taStep.rma(cfg.adxLen);
      const ema1 = taStep.ema(cfg.smoothingLength);
      const ema2 = taStep.ema(cfg.smoothingLength);
      const ema3 = taStep.ema(cfg.smoothingLength);
      const slopeEma = taStep.ema(cfg.slopeSmoothingLen);
      const s = {
        atr,
        rsi,
        e5,
        e35,
        cmoUp,
        cmoDown,
        fast,
        slow,
        signal,
        mfi,
        tr,
        trRma,
        plusRma,
        minusRma,
        adxRma,
        ema1,
        ema2,
        ema3,
        slopeEma,
        smoothed: [],
        inner: [],
        outer: [],
        steps: [
          atr,
          ...cfg.useRSI ? [rsi] : [],
          ...cfg.useEW ? [e5, e35] : [],
          ...cfg.useCMO ? [cmoUp, cmoDown] : [],
          ...cfg.useMACD ? [fast, slow, signal] : [],
          ...cfg.useMFI ? [mfi] : [],
          ...cfg.useADX ? [tr, trRma, plusRma, minusRma, adxRma] : [],
          ema1,
          ...cfg.useTEMA ? [ema2, ema3] : [],
          slopeEma
        ],
        vars: { lastPlus: NaN, lastMinus: NaN },
        lists: [],
        series: []
      };
      s.series = [s.smoothed, s.inner, s.outer];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const prev = i > 0 ? bars[i - 1] : null;
      const atr = s.atr.step(b.high, b.low, b.close);
      const priceRange = 2 * atr;
      let rsiN = 0;
      if (cfg.useRSI)
        rsiN = normalize(s.rsi.step(close), 25, 75);
      let ewN = 0;
      if (cfg.useEW)
        ewN = normalize(s.e5.step(close) - s.e35.step(close), -priceRange, priceRange);
      let cmoN = 0;
      if (cfg.useCMO) {
        const mom = prev ? close - prev.close : NaN;
        const sm1 = s.cmoUp.step(mom >= 0 ? mom : 0, cfg.cmoLength);
        const sm2 = s.cmoDown.step(mom >= 0 ? 0 : -mom, cfg.cmoLength);
        cmoN = normalize(100 * (sm1 - sm2) / (sm1 + sm2), -50, 50);
      }
      let macdN = 0;
      if (cfg.useMACD) {
        const macd = s.fast.step(close) - s.slow.step(close);
        const signal = s.signal.step(macd, cfg.macdSignalLen);
        macdN = normalize(macd - signal, -priceRange, priceRange);
      }
      let mfiN = 0;
      if (cfg.useMFI)
        mfiN = normalize(s.mfi.step((b.high + b.low + b.close) / 3, b.volume ?? NaN), 25, 75);
      let adxN = 0;
      if (cfg.useADX) {
        const v = s.vars;
        const up = prev ? b.high - prev.high : NaN;
        const down = prev ? -(b.low - prev.low) : NaN;
        const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
        const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
        const truerange = s.trRma.step(s.tr.step(b.high, b.low, b.close));
        const plusRma = s.plusRma.step(plusDM);
        const minusRma = s.minusRma.step(minusDM);
        let plus = 100 * plusRma / truerange;
        let minus = 100 * minusRma / truerange;
        if (Number.isNaN(plus))
          plus = v.lastPlus;
        else
          v.lastPlus = plus;
        if (Number.isNaN(minus))
          minus = v.lastMinus;
        else
          v.lastMinus = minus;
        const sum = plus + minus;
        const ratio = Math.abs(plus - minus) / (eq(sum, 0) ? 1 : sum);
        const adx = 100 * s.adxRma.step(ratio);
        adxN = normalize(gt(plus, minus) ? adx : -adx, -50, 50);
      }
      const compositeNormalized = normalize(ewN + rsiN + macdN + mfiN + cmoN + adxN, -4, 4);
      let smoothed;
      if (cfg.useTEMA) {
        const step1 = s.ema1.step(compositeNormalized);
        const step2 = s.ema2.step(step1);
        const step3 = s.ema3.step(step2);
        smoothed = step1 * 3 - step2 * 3 + step3;
      } else {
        smoothed = s.ema1.step(compositeNormalized);
      }
      s.smoothed[i] = smoothed;
      const slope = i > 0 ? smoothed - s.smoothed[i - 1] : NaN;
      const slopeSmoothed = s.slopeEma.step(slope);
      const t = b.time;
      const val = Number.isFinite(smoothed) ? smoothed : NaN;
      s.inner[i] = { time: t, value: val, color: le(smoothed, 0) ? innerRed : innerLime };
      const isUptrend = gt(slopeSmoothed, cfg.slopeThreshold);
      const isDowntrend = gt(-cfg.slopeThreshold, slopeSmoothed);
      s.outer[i] = { time: t, value: val, color: isUptrend ? color.lime : isDowntrend ? color.red : color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.inner.slice(), plot1: s.outer.slice() }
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
var BuyLowSellHighCompositeUpgradedV6 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyLowSellHighCompositeUpgradedV6,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
