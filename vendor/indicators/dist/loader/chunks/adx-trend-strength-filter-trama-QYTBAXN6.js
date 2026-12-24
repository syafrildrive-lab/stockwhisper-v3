import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-trend-strength-filter-trama.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  tramaLength: 99,
  tramaSrc: "close",
  rsiLength: 7,
  rsiSmaLength: 50,
  rsiEmaLength: 35,
  adxLength: 14,
  adxThreshold: 30,
  showSma: true,
  smaLength: 200
};
var inputConfig = [
  { id: "tramaLength", type: "int", title: "TRAMA Length", defval: 99 },
  { id: "tramaSrc", type: "source", title: "TRAMA Source", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 7 },
  { id: "rsiSmaLength", type: "int", title: "RSI SMA Length", defval: 50 },
  { id: "rsiEmaLength", type: "int", title: "RSI EMA Length", defval: 35 },
  { id: "adxLength", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxThreshold", type: "float", title: "ADX Threshold", defval: 30 },
  { id: "showSma", type: "bool", title: "Show SMA", defval: true },
  { id: "smaLength", type: "int", title: "SMA Length", defval: 200 }
];
var TRAMA_COL = String(color.new(color.orange, 33));
var SMA_COL = color.white;
var FILL_COL = String(color.new(color.orange, 80));
var plotConfig = [
  { id: "plot0", title: "TRAMA", color: TRAMA_COL, lineWidth: 1 },
  { id: "plot1", title: "SMA", color: SMA_COL, lineWidth: 2 }
];
var metadata = {
  title: "ADX Trend Strength Filter + TRAMA [DotGain]",
  shortTitle: "ADX TSF",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne0 = (a) => !isNaN(a) && Math.abs(a) > EPS;
var pmin = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.tramaSrc);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.tramaSrc) ? null : "source of another study",
    init() {
      const s = {
        hh: new WindowExtreme(false, cfg.tramaLength),
        ll: new WindowExtreme(true, cfg.tramaLength),
        tc: new WindowSma(cfg.tramaLength),
        rsi: taStep.rsi(cfg.rsiLength),
        rsiSma: new WindowSma(cfg.rsiSmaLength),
        rsiEma: taStep.ema(cfg.rsiEmaLength),
        tr: taStep.tr(true),
        trur: taStep.rma(cfg.adxLength),
        plusRma: taStep.rma(cfg.adxLength),
        minusRma: taStep.rma(cfg.adxLength),
        adx: taStep.rma(cfg.adxLength),
        sma: new WindowSma(cfg.smaLength),
        hhArr: [],
        llArr: [],
        ama: [],
        plot0: [],
        plot1: [],
        barColors: [],
        steps: [],
        vars: { signalState: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.hh, s.ll, s.tc, s.rsi, s.rsiSma, s.rsiEma, s.tr, s.trur, s.plusRma, s.minusRma, s.adx, s.sma];
      s.series = [s.hhArr, s.llArr, s.ama, s.plot0, s.plot1, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      s.hhArr[i] = hh;
      s.llArr[i] = ll;
      const hhChange = i > 0 ? hh - s.hhArr[i - 1] : NaN;
      const llChange = i > 0 ? ll - s.llArr[i - 1] : NaN;
      const hhf = pmax(Math.sign(hhChange), 0);
      const llf = pmax(Math.sign(-llChange), 0);
      const flag = ne0(hhf) || ne0(llf) ? 1 : 0;
      const tcSma = s.tc.step(flag);
      const src = value(b);
      const prev = i > 0 ? s.ama[i - 1] : NaN;
      const v = prev + Math.pow(tcSma, 2) * (src - prev);
      const ama = Number.isFinite(v) ? v : src;
      s.ama[i] = ama;
      const rsi = s.rsi.step(c);
      const rsiSma = s.rsiSma.step(rsi);
      const rsiEma = s.rsiEma.step(rsi);
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? bars[i - 1].low - b.low : NaN;
      const plusDM = gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = gt(down, up) && gt(down, 0) ? down : 0;
      const trur = s.trur.step(s.tr.step(b.high, b.low, c));
      const plusRma = s.plusRma.step(plusDM);
      const minusRma = s.minusRma.step(minusDM);
      const plusDI = 100 * plusRma / trur;
      const minusDI = 100 * minusRma / trur;
      const dx = 100 * Math.abs(plusDI - minusDI) / (plusDI + minusDI);
      const adx = s.adx.step(dx);
      const sma = s.sma.step(c);
      let signalState = s.vars.signalState;
      const adxCondition = gt(adx, cfg.adxThreshold);
      const priceBetween = gt(c, pmin(ama, sma)) && lt(c, pmax(ama, sma));
      const bull = gt(c, ama) && gt(rsiEma, rsiSma) && adxCondition;
      const bear = lt(c, ama) && lt(rsiEma, rsiSma) && adxCondition;
      if (priceBetween)
        signalState = 0;
      else if (signalState === 1) {
        if (bull)
          signalState = 1;
        else if (bear)
          signalState = -1;
      } else if (signalState === -1) {
        if (bear)
          signalState = -1;
        else if (bull)
          signalState = 1;
      } else if (bull)
        signalState = 1;
      else if (bear)
        signalState = -1;
      s.vars.signalState = signalState;
      s.barColors[i] = { time: b.time, color: signalState === 1 ? color.green : signalState === -1 ? color.red : color.orange };
      s.plot0[i] = { time: b.time, value: fin(ama), color: TRAMA_COL };
      s.plot1[i] = { time: b.time, value: cfg.showSma ? fin(sma) : NaN, color: SMA_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(plotTrama, plotSma, color = color.new(color.orange, 80))
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: FILL_COL } }],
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
var AdxTrendStrengthFilterTrama = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdxTrendStrengthFilterTrama,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
