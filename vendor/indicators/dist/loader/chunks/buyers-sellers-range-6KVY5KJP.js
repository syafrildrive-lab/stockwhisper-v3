import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buyers-sellers-range.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  ln: 10,
  sw: false
};
var inputConfig = [
  { id: "ln", type: "int", title: "BSP Length", defval: 10, min: 1 },
  {
    id: "sw",
    type: "bool",
    title: "Body / Range",
    defval: false,
    tooltip: "BSP Body / Range where Bullish & Bearish Body = Buying & Selling Pressure - Relevant Wick"
  }
];
var BP_GROW = "#40af40";
var BP_FALL = "#2962ff";
var SP_GROW = "#f23645";
var SP_FALL = "#f57f17";
var plotConfig = [
  { id: "plot0", title: "BP/ATR", color: BP_FALL, lineWidth: 1 },
  { id: "plot1", title: "SP/ATR", color: SP_FALL, lineWidth: 1 }
];
var metadata = {
  title: "Buyers & Sellers / Range",
  shortTitle: "BSP/ATR",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var GausStep = class {
  out = [];
  alpha;
  p;
  constructor() {
    const pi = Math.PI;
    const beta = (1 - Math.cos(2 * pi / 10)) / (Math.pow(2, 0.1) - 1);
    const alpha = -beta + Math.sqrt(Math.pow(beta, 2) + 2 * beta);
    this.alpha = alpha;
    this.p = Array.from({ length: 11 }, (_v, k) => Math.pow(1 - alpha, k));
  }
  step(i, source) {
    const { alpha, p, out } = this;
    const f = (k) => {
      const v2 = i - k >= 0 ? out[i - k] : NaN;
      return isNaN(v2) ? 0 : v2;
    };
    const v = Math.pow(alpha, 10) * source + 10 * (1 - alpha) * f(1) - 45 * p[2] * f(2) + 120 * p[3] * f(3) - 210 * p[4] * f(4) + 252 * p[5] * f(5) - 210 * p[6] * f(6) + 120 * p[7] * f(7) - 45 * p[8] * f(8) + 10 * p[9] * f(9) - p[10] * f(10);
    out[i] = v;
    return v;
  }
  commit() {
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const c1 = String(color.rgb(0, 255, 0, 85));
  const c2 = String(color.rgb(0, 68, 255, 85));
  const c3 = String(color.rgb(255, 0, 0, 85));
  const c4 = String(color.rgb(255, 172, 48, 85));
  const none = "transparent";
  return {
    init() {
      const s = {
        tr: taStep.tr(false),
        bpEma: taStep.ema(cfg.ln),
        spEma: taStep.ema(cfg.ln),
        bpGaus: new GausStep(),
        spGaus: new GausStep(),
        bptr: [],
        sptr: [],
        plots: [[], []],
        fillColors: [[], [], [], []],
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.tr, s.bpEma, s.spEma, s.bpGaus, s.spGaus];
      s.series = [s.bptr, s.sptr, ...s.plots, ...s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const tr = s.tr.step(b.high, b.low, b.close) ?? NaN;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const uw = b.high - Math.max(b.open, b.close);
      const lw = Math.min(b.open, b.close) - b.low;
      const bp = b.close - Math.min(b.low, prevClose) - (cfg.sw ? lw : 0);
      const sp = Math.max(b.high, prevClose) - b.close - (cfg.sw ? uw : 0);
      const bptr = s.bpGaus.step(i, s.bpEma.step(bp / tr) ?? NaN) * 100;
      const sptr = s.spGaus.step(i, s.spEma.step(sp / tr) ?? NaN) * 100;
      s.bptr[i] = bptr;
      s.sptr[i] = sptr;
      const pb = i > 0 ? s.bptr[i - 1] : NaN;
      const ps = i > 0 ? s.sptr[i - 1] : NaN;
      s.plots[0][i] = { time: b.time, value: fin(bptr), color: gt(bptr, pb) ? BP_GROW : BP_FALL };
      s.plots[1][i] = { time: b.time, value: fin(sptr), color: gt(sptr, ps) ? SP_GROW : SP_FALL };
      s.fillColors[0][i] = gt(bptr, sptr) && gt(bptr, pb) ? c1 : none;
      s.fillColors[1][i] = gt(bptr, sptr) && lt(bptr, pb) ? c2 : none;
      s.fillColors[2][i] = lt(bptr, sptr) && gt(sptr, ps) ? c3 : none;
      s.fillColors[3][i] = lt(bptr, sptr) && lt(sptr, ps) ? c4 : none;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice() },
        // hline(50, '50%', color.gray, hline.style_dashed, 1, false)
        hlines: [{ value: 50, options: { title: "50%", color: color.gray, linestyle: "dashed", linewidth: 1 } }],
        fills: s.fillColors.map((colors) => ({ plot1: "plot0", plot2: "plot1", colors: colors.slice() }))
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
var BuyersSellersRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyersSellersRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
