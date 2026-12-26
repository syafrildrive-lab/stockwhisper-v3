import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-swing-signal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 7,
  rsiOB: 80,
  rsiOS: 20,
  rsiLen: 7,
  src: "close"
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback:", defval: 7 },
  { id: "rsiOB", type: "int", title: "RSI Overbought Level:", defval: 80 },
  { id: "rsiOS", type: "int", title: "RSI Oversold Level:", defval: 20 },
  { id: "rsiLen", type: "int", title: "RSI Length:", defval: 7 },
  { id: "src", type: "source", title: "RSI Source:", defval: "close" }
];
var RSI_COLOR = "#4985e7";
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COLOR, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_ob", price: 80, title: "RSI Overbought", color: color.red, linestyle: "solid" },
  { id: "hline_os", price: 20, title: "RSI Oversold", color: color.green, linestyle: "solid" },
  { id: "hline_mid", price: 50, title: "Midpoint", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "RSI Swing Signal",
  shortTitle: "RSI+",
  overlay: false
};
var alertConditions = [
  { id: "alert0", title: "RSI SIGNAL", message: "RSI Exhaustion signal for {{ticker}}" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const num = (v) => v == null ? NaN : v;
  const lime = String(color.lime);
  const red = String(color.red);
  let all = [];
  const O = (k) => k >= 0 ? all[k].open : NaN;
  const H = (k) => k >= 0 ? all[k].high : NaN;
  const L = (k) => k >= 0 ? all[k].low : NaN;
  const C = (k) => k >= 0 ? all[k].close : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLen);
      const swingHigh = new WindowExtreme(false, cfg.lookback);
      const swingLow = new WindowExtreme(true, cfg.lookback);
      const s = {
        rsi,
        swingHigh,
        swingLow,
        rsisell: [],
        rsibuy: [],
        plot0: [],
        bgColors: [],
        signal: [],
        times: [],
        steps: [rsi, swingHigh, swingLow],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.rsisell, s.rsibuy, s.plot0, s.signal];
      s.lists = [s.bgColors, s.times];
      return s;
    },
    bar(s, i, bars) {
      all = bars;
      const b = bars[i];
      const rsi = num(s.rsi.step(value(b)));
      const swingHigh = num(s.swingHigh.step(b.high));
      const swingLow = num(s.swingLow.step(b.low));
      const rsisell = gt(rsi, cfg.rsiOB);
      const rsibuy = lt(rsi, cfg.rsiOS);
      s.rsisell[i] = rsisell;
      s.rsibuy[i] = rsibuy;
      const t = b.time;
      const buyRsi = rsibuy || i > 0 && s.rsibuy[i - 1];
      const sellRsi = rsisell || i > 0 && s.rsisell[i - 1];
      const buysignal1 = buyRsi && lt(C(i - 1), O(i - 1)) && gt(C(i), O(i - 1)) && gt(L(i), L(i - 1)) && lt(L(i - 1), L(i - 2)) && eq(L(i - 1), swingLow) && le(O(i), C(i - 1));
      const buysignal2 = buyRsi && lt(C(i - 1), O(i - 1)) && gt(C(i), O(i - 1)) && lt(L(i), L(i - 1)) && eq(L(i), swingLow) && le(O(i), C(i - 1));
      const sellsignal2 = sellRsi && gt(C(i - 1), O(i - 1)) && lt(C(i), O(i - 1)) && gt(H(i), H(i - 1)) && eq(H(i), swingHigh) && ge(O(i), C(i - 1));
      const sellsignal1 = sellRsi && gt(C(i - 1), O(i - 1)) && lt(C(i), O(i - 1)) && lt(H(i), H(i - 1)) && gt(H(i - 1), H(i - 2)) && eq(H(i - 1), swingHigh) && ge(O(i), C(i - 1));
      if (buysignal1)
        s.bgColors.push({ id: "bgcolor0", time: t, color: lime });
      else if (sellsignal1)
        s.bgColors.push({ id: "bgcolor0", time: t, color: red });
      if (buysignal2)
        s.bgColors.push({ id: "bgcolor1", time: t, color: lime });
      else if (sellsignal2)
        s.bgColors.push({ id: "bgcolor1", time: t, color: red });
      s.plot0[i] = { time: t, value: rsi, color: rsisell ? red : rsibuy ? lime : RSI_COLOR };
      const sig = sellsignal1 || sellsignal2 || buysignal1 || buysignal2;
      s.signal[i] = sig;
      if (sig)
        s.times.push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { id: "hline_ob", value: cfg.rsiOB, options: { title: "RSI Overbought", color: color.red, linestyle: "solid" } },
          { id: "hline_os", value: cfg.rsiOS, options: { title: "RSI Oversold", color: color.green, linestyle: "solid" } },
          { id: "hline_mid", value: 50, options: { title: "Midpoint", color: color.gray, linestyle: "dashed" } }
        ],
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.signal[n - 1]])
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
var RSISwingSignal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, alertConditions };
export {
  RSISwingSignal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
