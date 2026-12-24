import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rcyc-bullish-bearish-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 9,
  signal: 3,
  midline: 50,
  initialStateInput: "Auto"
};
var inputConfig = [
  { id: "length", type: "int", title: "KDJ Length", defval: 9, min: 1 },
  { id: "signal", type: "int", title: "Signal Smoothing", defval: 3, min: 1 },
  { id: "midline", type: "float", title: "Midline Level", defval: 50, step: 0.1 },
  { id: "initialStateInput", type: "string", title: "Initial State", defval: "Auto", options: ["Bullish", "Bearish", "Neutral", "Auto"] }
];
var plotConfig = [];
var plotCandleConfig = [{ id: "candles", title: "Candles" }];
var metadata = {
  title: "RCYC - Bullish Bearish Indicator",
  shortTitle: "RCYC - Bullish Bearish Indicator",
  overlay: true
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hi = new WindowExtreme(false, cfg.length);
      const lo = new WindowExtreme(true, cfg.length);
      const pK = taStep.rma(cfg.signal);
      const pD = taStep.rma(cfg.signal);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        hi,
        lo,
        pK,
        pD,
        over,
        under,
        candles: [],
        flags: [[], []],
        times: [[], []],
        steps: [hi, lo, pK, pD, over, under],
        vars: { colorState: NaN },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hi = s.hi.step(b.high);
      const lo = s.lo.step(b.low);
      const range = hi - lo;
      const k = ne(range, 0) ? 100 * ((b.close - lo) / range) : 50;
      const pK = s.pK.step(k);
      const pD = s.pD.step(pK);
      const j = 3 * pK - 2 * pD;
      const up = !!s.over.step(j, cfg.midline);
      const down = !!s.under.step(j, cfg.midline);
      const v = s.vars;
      if (i === 0) {
        v.colorState = cfg.initialStateInput === "Bullish" ? 1 : cfg.initialStateInput === "Bearish" ? 2 : 0;
      }
      if (cfg.initialStateInput === "Auto" && v.colorState === 0 && !isNaN(j)) {
        v.colorState = ge(j, cfg.midline) ? 1 : 2;
      }
      if (up)
        v.colorState = 1;
      else if (down)
        v.colorState = 2;
      const colorState = v.colorState;
      const col = colorState === 1 ? up ? color.red : color.navy : colorState === 2 ? down ? color.yellow : color.aqua : color.gray;
      s.candles[i] = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: col, wickColor: col, borderColor: col };
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(b.time);
      if (down)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candles: s.candles.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Red Candle Alert", message: "Red Candle Signal: J Value has crossed above the selected midline." },
  { id: "alert1", title: "Yellow Candle Alert", message: "Yellow Candle Signal: J Value has crossed below the selected midline." }
];
var RcycBullishBearishIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig, alertConditions };
export {
  RcycBullishBearishIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
