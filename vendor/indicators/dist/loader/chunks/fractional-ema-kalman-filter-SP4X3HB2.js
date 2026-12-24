import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fractional-ema-kalman-filter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showPul: false,
  source: "close",
  factor: 0.5,
  factor2: 0.5,
  rRatioB: 50,
  qRatioB: 2e-3,
  rGateMultB: 1,
  rRatioS: 50,
  qRatioS: 5e-3,
  rGateMultS: 1
};
var inputConfig = [
  { id: "showPul", type: "bool", title: "Show EMA", defval: false },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "factor", type: "float", title: "factor", defval: 0.5, min: 0.1, step: 0.1 },
  { id: "factor2", type: "float", title: "factor2", defval: 0.5, min: 0.1, step: 0.1 },
  { id: "rRatioB", type: "int", title: "R base", defval: 50, step: 5 },
  { id: "qRatioB", type: "float", title: "q multiplier base", defval: 2e-3, step: 1e-3 },
  { id: "rGateMultB", type: "float", title: "R Gate Multiplier base", defval: 1, step: 0.1 },
  { id: "rRatioS", type: "int", title: "R fast", defval: 50, step: 5 },
  { id: "qRatioS", type: "float", title: "q multiplier fast", defval: 5e-3, step: 1e-3 },
  { id: "rGateMultS", type: "float", title: "R Gate Multiplier fast", defval: 1, step: 0.1 }
];
var EMA_COL = String(color.new(color.purple, 70));
var BASE_COL = String(color.rgb(230, 65, 195));
var FAST_COL = String(color.rgb(80, 100, 240));
var plotConfig = [
  { id: "plot0", title: "Pumori", color: EMA_COL, lineWidth: 1 },
  { id: "plot1", title: "Pumori (offset -1)", color: EMA_COL, lineWidth: 1 },
  { id: "plot2", title: "Kalman Base", color: BASE_COL, lineWidth: 2 },
  { id: "plot3", title: "Kalman Fast", color: FAST_COL, lineWidth: 2 }
];
var metadata = {
  title: "Kalman D7",
  shortTitle: "Kalman D7",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var nz = (x, y = 0) => isNaN(x) ? y : x;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var copyFilter = (f) => ({ ...f, rmaR: f.rmaR.clone(), rmaQ: f.rmaQ.clone() });
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const qlen = 5;
  const value = barSource(cfg.source);
  const up = String(color.new(color.aqua, 80));
  const down = String(color.new(color.red, 80));
  const filter = (rRatio) => ({ pState: NaN, pCov: 1, rmaR: new RmaStepper(rRatio), rmaQ: new RmaStepper(qlen) });
  const pineEma = (out, i, x, length) => {
    const alpha = 2 / (length + 1);
    out[i] = alpha * x + (1 - alpha) * nz(i > 0 ? out[i - 1] : NaN);
    return out[i];
  };
  const kalman = (f, state, i, ema2, atr, qRatio, gateMult) => {
    const residual = ema2 - nz(i > 0 ? state[i - 1] : NaN, ema2);
    const volBase = max(atr, 1e-6);
    const resVar = Math.pow(residual, 2) / Math.pow(volBase, 2);
    const rRaw = nz(f.rmaR.step(resVar), 1);
    const qRaw = nz(f.rmaQ.step(resVar), 0.1);
    const qProcess = min(max(nz(qRaw, 0.1), 1e-3), 10) * qRatio;
    const rDynamicFloor = resVar * gateMult;
    const rAdaptive = max(nz(rRaw, 1), rDynamicFloor);
    const currentPCov = f.pCov + qProcess;
    const kGain = currentPCov / (currentPCov + rAdaptive + 1e-10);
    let nextState = nz(f.pState, ema2);
    let nextCov = currentPCov;
    if (!isNaN(kGain)) {
      nextState = nextState + kGain * (ema2 - nextState);
      nextCov = (1 - kGain) * currentPCov;
    }
    f.pState = nextState;
    f.pCov = nextCov;
    state[i] = nextState;
    return nextState;
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(14),
        ema1: [],
        ema2: [],
        stateB: [],
        stateS: [],
        smoothb: [],
        smooths: [],
        plots: [[], [], [], []],
        fillColors: [],
        steps: [],
        vars: { base: filter(cfg.rRatioB), fast: filter(cfg.rRatioS) },
        lists: [],
        series: []
      };
      s.steps = [s.atr];
      s.series = [s.ema1, s.ema2, s.stateB, s.stateS, s.smoothb, s.smooths, ...s.plots, s.fillColors];
      return s;
    },
    copyVars: (v) => ({ base: copyFilter(v.base), fast: copyFilter(v.fast) }),
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const ema1 = pineEma(s.ema1, i, value(b), cfg.factor);
      const ema2 = pineEma(s.ema2, i, ema1, cfg.factor2);
      const atr = s.atr.step(b.high, b.low, b.close);
      const stateB = kalman(s.vars.base, s.stateB, i, ema2, atr, cfg.qRatioB, cfg.rGateMultB);
      const stateS = kalman(s.vars.fast, s.stateS, i, ema2, atr, cfg.qRatioS, cfg.rGateMultS);
      const smoothb = pineEma(s.smoothb, i, stateB, 3);
      const smooths = pineEma(s.smooths, i, stateS, 5);
      const emaPlot = cfg.showPul ? ema2 : NaN;
      s.plots[0][i] = { time: t, value: emaPlot, color: EMA_COL };
      if (i > 0)
        s.plots[1][i - 1] = { time: bars[i - 1].time, value: emaPlot, color: EMA_COL };
      s.plots[2][i] = { time: t, value: smoothb, color: BASE_COL };
      s.plots[3][i] = { time: t, value: smooths, color: FAST_COL };
      s.fillColors[i] = gt(smooths, smoothb) ? up : down;
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const fills = [
        { plot1: "plot0", plot2: "plot1", options: { title: "Lag Shading", color: String(color.new("#69359C", 70)) } },
        { plot1: "plot2", plot2: "plot3", options: { title: "Kalman fill" }, colors: s.fillColors.slice() }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(0, Math.max(0, n - 1)), plot2: p[2].slice(), plot3: p[3].slice() },
        fills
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
var RmaStepper = class _RmaStepper {
  constructor(length) {
    this.length = length;
    this.alpha = 1 / length;
  }
  alpha;
  seed = [];
  value = NaN;
  started = false;
  step(x) {
    if (!this.started) {
      if (!isNaN(x))
        this.seed.push(x);
      if (this.seed.length === this.length) {
        this.started = true;
        this.value = this.seed.reduce((a, b) => a + b, 0) / this.length;
        return this.value;
      }
      return NaN;
    }
    if (isNaN(x))
      return NaN;
    this.value = this.alpha * x + (1 - this.alpha) * this.value;
    return this.value;
  }
  clone() {
    const c = new _RmaStepper(this.length);
    c.seed = this.started ? this.seed : this.seed.slice();
    c.value = this.value;
    c.started = this.started;
    return c;
  }
};
var FractionalEmaKalmanFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FractionalEmaKalmanFilter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
