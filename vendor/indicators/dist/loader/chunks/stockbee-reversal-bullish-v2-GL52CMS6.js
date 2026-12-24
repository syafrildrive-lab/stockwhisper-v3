import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stockbee-reversal-bullish-v2.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var PLOT_COL = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Plot", color: PLOT_COL, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Reversal Bullish v2",
  shortTitle: "Reversal Bullish v2",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
function study() {
  return {
    init() {
      const s = {
        avgv20: new WindowSma(20),
        avgc150: new WindowSma(150),
        atr5: taStep.atr(5),
        maxc6: new WindowExtreme(false, 6),
        wrsi2: taStep.rsi(2),
        avgv: [],
        avgc: [],
        atr: [],
        maxc: [],
        rsi: [],
        plot0: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.avgv20, s.avgc150, s.atr5, s.maxc6, s.wrsi2];
      s.series = [s.avgv, s.avgc, s.atr, s.maxc, s.rsi, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.avgv[i] = s.avgv20.step(b.volume ?? NaN);
      s.avgc[i] = s.avgc150.step(b.close);
      s.atr[i] = s.atr5.step(b.high, b.low, b.close);
      s.maxc[i] = s.maxc6.step(b.close);
      s.rsi[i] = s.wrsi2.step(b.close);
      const p = i - 1;
      const c1 = p >= 0 ? bars[p].close : NaN;
      const o1 = p >= 0 ? bars[p].open : NaN;
      const at = (a) => p >= 0 ? a[p] : NaN;
      const cond = ge(c1, 20) && ge(at(s.avgv), 2e5) && gt(c1, at(s.avgc)) && ge(at(s.atr), 1) && lt(c1, o1) && lt(c1, 0.94 * at(s.maxc)) && le(at(s.rsi), 30);
      s.plot0[i] = { time: b.time, value: cond ? 1 : 0, color: PLOT_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var StockbeeReversalBullishV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  StockbeeReversalBullishV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
