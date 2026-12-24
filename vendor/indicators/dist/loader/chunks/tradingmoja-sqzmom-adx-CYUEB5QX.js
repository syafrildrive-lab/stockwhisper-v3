import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tradingmoja-sqzmom-adx.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  sqzLengthBB: 20,
  sqzMultBB: 2,
  sqzLengthKC: 20,
  sqzMultKC: 1.5,
  sqzUseTR: true,
  adxLen: 14,
  adxTh: 20,
  showDi: false,
  scaleLookback: 200,
  scaleTarget: 45
};
var inputConfig = [
  { id: "sqzLengthBB", type: "int", title: "BB Length", defval: 20 },
  { id: "sqzMultBB", type: "float", title: "BB MultFactor", defval: 2 },
  { id: "sqzLengthKC", type: "int", title: "KC Length", defval: 20 },
  { id: "sqzMultKC", type: "float", title: "KC MultFactor", defval: 1.5 },
  { id: "sqzUseTR", type: "bool", title: "Use TrueRange (KC)", defval: true },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxTh", type: "int", title: "ADX Threshold", defval: 20 },
  { id: "showDi", type: "bool", title: "Mostrar lineas DI+ / DI-", defval: false },
  { id: "scaleLookback", type: "int", title: "Periodo Auto-Escala", defval: 200 },
  { id: "scaleTarget", type: "int", title: "Altura Objetivo Squeeze", defval: 45 }
];
var C_LIME = color.rgb(0, 255, 0);
var C_GREEN = color.rgb(0, 128, 0);
var C_RED = color.rgb(255, 0, 0);
var C_MAROON = color.rgb(128, 0, 0);
var DI_PLUS_COLOR = String(color.new(C_LIME, 30));
var DI_MINUS_COLOR = String(color.new(C_RED, 30));
var plotConfig = [
  { id: "plot0", title: "Squeeze Momentum", color: C_LIME, lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "Squeeze Dots", color: color.blue, lineWidth: 2, style: "cross" },
  { id: "plot2", title: "ADX", color: color.white, lineWidth: 2 },
  { id: "plot3", title: "DI+", color: DI_PLUS_COLOR, lineWidth: 1 },
  { id: "plot4", title: "DI-", color: DI_MINUS_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "TradingMoja / SQZMOM ADX ",
  shortTitle: "TradingMoja",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v) => Number.isFinite(v) ? v : 0;
var LinregStep = class {
  values = [];
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    const len = Math.trunc(length);
    if (len <= 0)
      throw new Error(`linreg: length must be greater than 0, got ${len}`);
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const h = this.values;
    if (h.length < len - 1)
      return NaN;
    const from = h.length - len + 1;
    if (isNaN(value))
      return NaN;
    for (let j = from; j < h.length; j++)
      if (isNaN(h[j]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = j === len - 1 ? value : h[from + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1 - 0);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        basis: cfg.sqzLengthBB === cfg.sqzLengthKC ? null : new WindowSma(cfg.sqzLengthBB),
        sd: new WindowStdev(cfg.sqzLengthBB),
        ma: new WindowSma(cfg.sqzLengthKC),
        tr: taStep.tr(),
        rangeMa: new WindowSma(cfg.sqzLengthKC),
        hh: new WindowExtreme(false, cfg.sqzLengthKC),
        ll: new WindowExtreme(true, cfg.sqzLengthKC),
        linreg: new LinregStep(cfg.sqzLengthKC),
        maxRecent: new WindowExtreme(false, cfg.scaleLookback),
        dmi: taStep.dmi(cfg.adxLen, cfg.adxLen),
        plots: Array.from({ length: 5 }, () => []),
        steps: [],
        vars: { prevVal: NaN },
        lists: [],
        series: []
      };
      s.steps = [...s.basis ? [s.basis] : [], s.sd, s.ma, s.tr, s.rangeMa, s.hh, s.ll, s.linreg, s.maxRecent, s.dmi];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const ma = s.ma.step(close);
      const basis = s.basis ? s.basis.step(close) : ma;
      const sd = s.sd.step(close);
      const trv = s.tr.step(b.high, b.low, b.close);
      const rangeVal = cfg.sqzUseTR ? trv : b.high - b.low;
      const rangeMa = s.rangeMa.step(rangeVal);
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const smaKC = ma;
      const x = close - ((hh + ll) / 2 + smaKC) / 2;
      const v = s.linreg.step(x);
      const m = s.maxRecent.step(Math.abs(v));
      const [diPlus, diMinus, adx] = s.dmi.step(b.high, b.low, b.close);
      const dev = cfg.sqzMultKC * sd;
      const upperBB = basis + dev;
      const lowerBB = basis - dev;
      const upperKC = ma + rangeMa * cfg.sqzMultKC;
      const lowerKC = ma - rangeMa * cfg.sqzMultKC;
      const sqzOn = gt(lowerBB, lowerKC) && lt(upperBB, upperKC);
      const sqzOff = lt(lowerBB, lowerKC) && gt(upperBB, upperKC);
      const noSqz = !sqzOn && !sqzOff;
      const prev = nz(s.vars.prevVal);
      s.vars.prevVal = v;
      const bcolor = gt(v, 0) ? gt(v, prev) ? C_LIME : C_GREEN : lt(v, prev) ? C_RED : C_MAROON;
      const scolor = noSqz ? color.blue : sqzOn ? color.black : color.gray;
      const scaler = Number.isFinite(m) && Math.abs(m) > EPS ? cfg.scaleTarget / m : 1;
      const plotted = v * scaler;
      s.plots[0][i] = { time: t, value: Number.isFinite(plotted) ? plotted : NaN, color: bcolor };
      s.plots[1][i] = { time: t, value: 0, color: scolor };
      s.plots[2][i] = { time: t, value: adx, color: color.white };
      s.plots[3][i] = { time: t, value: cfg.showDi ? diPlus : NaN, color: DI_PLUS_COLOR };
      s.plots[4][i] = { time: t, value: cfg.showDi ? diMinus : NaN, color: DI_MINUS_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        hlines: [
          { value: cfg.adxTh, options: { title: "ADX Threshold", color: String(color.new(color.white, 70)), linestyle: "dashed" } }
        ]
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
var TradingmojaSqzmomAdx = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TradingmojaSqzmomAdx,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
