import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/combo-oscillator-macd-stoch-rsi-ema.ts
import { ta, callsite, Series, color } from "oakscriptjs";
var defaultInputs = {
  emaFastLen: 21,
  emaSlowLen: 55,
  macdFastLen: 12,
  macdSlowLen: 26,
  macdSignalLen: 9,
  rsiLen: 14,
  stochLen: 14,
  stochSmoothK: 3,
  stochSmoothD: 3,
  atrLen: 14,
  smoothLen: 3,
  showComponents: false,
  showSignals: true
};
var inputConfig = [
  { id: "emaFastLen", type: "int", title: "EMA Fast", defval: 21, min: 1 },
  { id: "emaSlowLen", type: "int", title: "EMA Slow", defval: 55, min: 1 },
  { id: "macdFastLen", type: "int", title: "MACD Fast", defval: 12, min: 1 },
  { id: "macdSlowLen", type: "int", title: "MACD Slow", defval: 26, min: 1 },
  { id: "macdSignalLen", type: "int", title: "MACD Signal", defval: 9, min: 1 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "stochLen", type: "int", title: "Stochastic Length", defval: 14, min: 1 },
  { id: "stochSmoothK", type: "int", title: "Stoch K Smooth", defval: 3, min: 1 },
  { id: "stochSmoothD", type: "int", title: "Stoch D Smooth", defval: 3, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "smoothLen", type: "int", title: "Combo Smoothing", defval: 3, min: 1 },
  { id: "showComponents", type: "bool", title: "Show component lines", defval: false },
  { id: "showSignals", type: "bool", title: "Show zero-line cross signals", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Combo Oscillator", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "EMA Component", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "MACD Component", color: color.blue, lineWidth: 1 },
  { id: "plot3", title: "RSI Component", color: color.purple, lineWidth: 1 },
  { id: "plot4", title: "Stoch Component", color: color.aqua, lineWidth: 1 }
];
var metadata = {
  title: "Combo Oscillator - MACD + Stoch + RSI + EMA",
  shortTitle: "Combo Oscillator - MACD + Stoch + RSI + EMA",
  overlay: false
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = S(bars.map((b) => b.close));
  const high = S(bars.map((b) => b.high));
  const low = S(bars.map((b) => b.low));
  const clamp = (x) => Math.max(-100, Math.min(100, x));
  const emaFast = A(ta.ema(close, cfg.emaFastLen));
  const emaSlow = A(ta.ema(close, cfg.emaSlowLen));
  const atr = A(ta.atr(bars, cfg.atrLen));
  const [, , macdHistS] = ta.macd(close, cfg.macdFastLen, cfg.macdSlowLen, cfg.macdSignalLen);
  const macdHist = A(macdHistS);
  const rsi = A(ta.rsi(close, cfg.rsiLen));
  const stochRaw = ta.stoch(close, high, low, cfg.stochLen);
  const stochK = A(ta.sma(stochRaw, cfg.stochSmoothK));
  const emaComponent = new Array(n);
  const macdComponent = new Array(n);
  const rsiComponent = new Array(n);
  const stochComponent = new Array(n);
  const comboRaw = new Array(n);
  for (let i = 0; i < n; i++) {
    const atrOk = ne(atr[i], 0);
    emaComponent[i] = clamp((atrOk ? (emaFast[i] - emaSlow[i]) / atr[i] : 0) * 35);
    macdComponent[i] = clamp((atrOk ? macdHist[i] / atr[i] : 0) * 250);
    rsiComponent[i] = (rsi[i] - 50) * 2;
    stochComponent[i] = (stochK[i] - 50) * 2;
    comboRaw[i] = (emaComponent[i] + macdComponent[i] + rsiComponent[i] + stochComponent[i]) / 4;
  }
  const combo = A(ta.ema(S(comboRaw), cfg.smoothLen));
  const t = (i) => bars[i].time;
  const plot0 = bars.map((_b, i) => ({ time: t(i), value: combo[i], color: ge(combo[i], 0) ? color.lime : color.red }));
  const component = (values, c) => bars.map((_b, i) => ({ time: t(i), value: cfg.showComponents ? values[i] : NaN, color: c }));
  const markers = [];
  const bullSite = callsite.crossover();
  const bearSite = callsite.crossunder();
  const bullFlags = [], bearFlags = [];
  for (let i = 0; i < n; i++) {
    const bullCross = bullSite(combo[i], 0);
    const bearCross = bearSite(combo[i], 0);
    bullFlags.push(!!bullCross);
    bearFlags.push(!!bearCross);
    if (cfg.showSignals && bullCross) {
      markers.push({
        time: t(i),
        position: "bottom",
        shape: "labelUp",
        color: color.green,
        text: "\u25B2",
        textColor: color.white,
        size: "tiny"
      });
    }
    if (cfg.showSignals && bearCross) {
      markers.push({
        time: t(i),
        position: "top",
        shape: "labelDown",
        color: color.red,
        text: "\u25BC",
        textColor: color.white,
        size: "tiny"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0,
      plot1: component(emaComponent, color.orange),
      plot2: component(macdComponent, color.blue),
      plot3: component(rsiComponent, color.purple),
      plot4: component(stochComponent, color.aqua)
    },
    hlines: [
      { value: 0, options: { title: "Zero", color: String(color.new(color.gray, 40)), linestyle: "dashed" } },
      { value: 50, options: { title: "+50", color: String(color.new(color.gray, 80)), linestyle: "dashed" } },
      { value: -50, options: { title: "-50", color: String(color.new(color.gray, 80)), linestyle: "dashed" } }
    ],
    markers,
    // alertcondition(bullCross, "Combo Bullish Cross") / alertcondition(bearCross, "Combo Bearish Cross")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Combo Bullish Cross", message: "Combo Oscillator crossed above zero." },
  { id: "alert1", title: "Combo Bearish Cross", message: "Combo Oscillator crossed below zero." }
];
var ComboOscillatorMacdStochRsiEma = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ComboOscillatorMacdStochRsiEma,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
