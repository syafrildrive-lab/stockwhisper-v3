import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/rsi-ma-cross-divergence-signal.ts
import { ta, Series, color, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  maLength: 9,
  maType: "SMA",
  src: "close",
  lookback: 5,
  confirmClose: true
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 2 },
  { id: "maLength", type: "int", title: "RSI MA Length", defval: 9, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA"] },
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "lookback", type: "int", title: "Divergence Lookback (L=R)", defval: 5, min: 2 },
  { id: "confirmClose", type: "bool", title: "Only signal on bar close", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "RSI MA Cross + Divergence Signal (fixed)",
  shortTitle: "RSI MA Cross + Divergence Signal (fixed)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lb = cfg.lookback;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const rsiS = ta.rsi(getSourceSeries(bars, cfg.src), cfg.rsiLength);
  const maS = cfg.maType === "EMA" ? ta.ema(rsiS, cfg.maLength) : cfg.maType === "WMA" ? ta.wma(rsiS, cfg.maLength) : ta.sma(rsiS, cfg.maLength);
  const rsi = A(rsiS);
  const crossUp = A(ta.crossover(rsiS, maS));
  const crossDown = A(ta.crossunder(rsiS, maS));
  const lowS = new Series(bars, (b) => b.low);
  const highS = new Series(bars, (b) => b.high);
  const pl = A(ta.pivotlow(lowS, lb, lb));
  const ph = A(ta.pivothigh(highS, lb, lb));
  const rl = A(ta.pivotlow(rsiS, lb, lb));
  const rh = A(ta.pivothigh(rsiS, lb, lb));
  const lime = String(color.new(color.lime, 0));
  const red = String(color.new(color.red, 0));
  const markers = [];
  const longFlags = new Array(n);
  const shortFlags = new Array(n);
  let pLowPrice = NaN;
  let pHighPrice = NaN;
  let pLowRSI = NaN;
  let pHighRSI = NaN;
  for (let i = 0; i < n; i++) {
    const back = i - lb;
    if (!isNaN(pl[i]))
      pLowPrice = back >= 0 ? bars[back].low : NaN;
    if (!isNaN(ph[i]))
      pHighPrice = back >= 0 ? bars[back].high : NaN;
    if (!isNaN(rl[i]))
      pLowRSI = back >= 0 ? rsi[back] : NaN;
    if (!isNaN(rh[i]))
      pHighRSI = back >= 0 ? rsi[back] : NaN;
    const b = bars[i];
    const bullDiv = !isNaN(pLowPrice) && !isNaN(pLowRSI) && lt(b.low, pLowPrice) && gt(rsi[i], pLowRSI);
    const bearDiv = !isNaN(pHighPrice) && !isNaN(pHighRSI) && gt(b.high, pHighPrice) && lt(rsi[i], pHighRSI);
    const confirmed = !cfg.confirmClose || barIsConfirmed(i);
    const longSignal = crossUp[i] === 1 && bullDiv && confirmed;
    const shortSignal = crossDown[i] === 1 && bearDiv && confirmed;
    longFlags[i] = longSignal;
    shortFlags[i] = shortSignal;
    if (longSignal) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: lime, size: "tiny", text: "\u25B2 Long", textColor: "#2962FF" });
    }
    if (shortSignal) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: red, size: "tiny", text: "\u25BC Short", textColor: "#2962FF" });
    }
    if (longSignal) {
      markers.push({ time: b.time, position: "bottom", shape: "circle", color: "transparent", text: "L", textColor: color.lime, size: "tiny" });
    }
    if (shortSignal) {
      markers.push({ time: b.time, position: "top", shape: "circle", color: "transparent", text: "S", textColor: color.red, size: "tiny" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish RSI Cross + Divergence", message: "Bullish divergence + RSI crossed above MA" },
  { id: "alert1", title: "Bearish RSI Cross + Divergence", message: "Bearish divergence + RSI crossed below MA" }
];
var RsiMaCrossDivergenceSignal = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RsiMaCrossDivergenceSignal,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
