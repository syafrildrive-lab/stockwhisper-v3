import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/atr-trailing-stoploss.ts
import {
  ta,
  Series,
  callsite
} from "oakscriptjs";
var defaultInputs = {
  Atr: 5,
  Hhv: 10,
  Mult: 2.5,
  Barcolor: true
};
var inputConfig = [
  { id: "Atr", type: "int", title: "Atr Period", defval: 5, min: 1, max: 500 },
  { id: "Hhv", type: "int", title: "HHV Period", defval: 10, min: 1, max: 500 },
  { id: "Mult", type: "float", title: "Multiplier", defval: 2.5, min: 0.1 },
  { id: "Barcolor", type: "bool", title: "Barcolor", defval: true }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLACK = "#363A45";
var plotConfig = [
  { id: "plot0", title: "ATR Trailing Stoploss", color: "#2962ff", lineWidth: 3, palette: [RED, BLACK, GREEN] }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Buy ATR Trailing Stoploss" },
  { id: "alert1", title: "Sell Signal", message: "Sell ATR Trailing Stoploss" }
];
var metadata = {
  title: "ATR Trailing Stoploss",
  shortTitle: "ATR Trailing Stoploss",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const atr = A(ta.atr(bars, cfg.Atr));
  const base = Series.fromArray(bars, bars.map((b, i) => b.high - cfg.Mult * atr[i]));
  const prev = A(ta.highest(base, cfg.Hhv));
  const ts = bars.map((b, i) => i + 1 < 16 ? b.close : prev[i]);
  const colours = bars.map((b, i) => gt(b.close, ts[i]) ? GREEN : lt(b.close, ts[i]) ? RED : BLACK);
  const over = callsite.crossover();
  const under = callsite.crossunder();
  const buy = bars.map((b, i) => over(b.close, ts[i]));
  const sell = bars.map((b, i) => under(b.close, ts[i]));
  const plot0 = bars.map((b, i) => ({ time: b.time, value: Number.isFinite(ts[i]) ? ts[i] : NaN, color: colours[i] }));
  const barColors = [];
  if (cfg.Barcolor) {
    for (let i = 0; i < n; i++)
      barColors.push({ id: "barcolor0", time: bars[i].time, color: colours[i] });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    barColors,
    alerts: alertStates(alertConditions, bars, [buy, sell])
  };
}
var AtrTrailingStoploss = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  alertConditions
};
export {
  AtrTrailingStoploss,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
