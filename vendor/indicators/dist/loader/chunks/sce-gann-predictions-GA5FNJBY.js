// src/community/sce-gann-predictions.ts
import { ta, Series, color, array, callsite } from "oakscriptjs";
var defaultInputs = {
  tfInput: "2",
  showGann: true,
  Gn: 15,
  GrMin: 0.05,
  GrMax: 0.2,
  GrStep: 0.01
};
var inputConfig = [
  { id: "tfInput", type: "timeframe", title: "Select the TimeFrame to analyze", defval: "2", group: "timeframe" },
  { id: "showGann", type: "bool", title: "Show the GANN Wave?", defval: true, group: "plotting" },
  { id: "Gn", type: "int", title: "Select a lookback period for the GANN Wave", defval: 15, group: "plotting" },
  { id: "GrMin", type: "float", title: "Min ratio for the GANN Wave", defval: 0.05, group: "optimization" },
  { id: "GrMax", type: "float", title: "Max ratio for the GANN Wave", defval: 0.2, group: "optimization" },
  { id: "GrStep", type: "float", title: "Step for the GANN Wave ratio", defval: 0.01, group: "optimization" }
];
var plotConfig = [
  { id: "plot0", title: "GANN", color: color.teal, lineWidth: 2 }
];
var metadata = {
  title: "SCE GANN Predictions",
  shortTitle: "SCE GANN Predictions",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const { Gn: n, GrMin, GrMax, GrStep } = cfg;
  const len = bars.length;
  const close = (t) => t >= 0 ? bars[t].close : NaN;
  const velocity = (t) => {
    const prices = new Array(n);
    for (let i = 0; i <= n - 1; i++)
      prices[i] = t - i >= 0 ? bars[t - i].close - bars[t - i].open : NaN;
    return array.sum(prices) / n;
  };
  const deltaDays = n + n * 2 - n;
  const gann = (t, gr, v) => close(t - n) + gr * deltaDays * v;
  const loopSma = callsite.sma();
  let optimalGr = NaN;
  let minSSE = NaN;
  const GANN = new Array(len);
  for (let t = 0; t < len; t++) {
    const v = velocity(t);
    let i = GrMin;
    while (lt(i, GrMax)) {
      const x = gann(t, i, v);
      const epSma2 = loopSma(t, x, n);
      let sse = 0;
      for (let j = 0; j <= n - 1; j++)
        sse = sse + Math.pow(close(t - j) - epSma2, 2);
      if (isNaN(minSSE) || lt(sse, minSSE)) {
        minSSE = sse;
        optimalGr = i;
      }
      i = i + GrStep;
      if (!(GrStep > 0) && lt(i, GrMax))
        throw new Error("Loop takes too long to execute: Gr_step must be greater than 0");
    }
    GANN[t] = gann(t, optimalGr, v);
  }
  const epSma = cfg.showGann ? ta.sma(Series.fromArray(bars, GANN), n).toArray().map((x) => x ?? NaN) : new Array(len).fill(NaN);
  const plot0 = bars.map((b, t) => {
    const e = epSma[t];
    const c = gt(b.close, e) ? color.teal : lt(b.close, e) ? color.red : void 0;
    const value = Number.isFinite(e) ? e : NaN;
    return c === void 0 ? { time: b.time, value } : { time: b.time, value, color: c };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 }
  };
}
var SceGannPredictions = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SceGannPredictions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
