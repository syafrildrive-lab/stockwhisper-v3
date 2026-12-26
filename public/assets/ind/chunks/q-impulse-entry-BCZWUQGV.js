import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/q-impulse-entry.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  impulseWindow: 20,
  atrMultiplier: 1
};
var inputConfig = [
  { id: "impulseWindow", type: "int", title: "Impulse Window", defval: 20 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 1, step: 0.1 }
];
var BUY_COLOR = String(color.new(color.aqua, 0));
var SELL_COLOR = String(color.new(color.orange, 0));
var plotConfig = [
  { id: "plot0", title: "Entry Price", color: BUY_COLOR, lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Elder EMA", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "Impulse High", color: BUY_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Impulse Low", color: SELL_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Q Impulse Entry",
  shortTitle: "Q Impulse Entry",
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
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const atrLength = 10;
  const emaLength = 13;
  const adxThreshold = 20;
  const minBarsBetweenSignals = 30;
  const atrRange = A(ta.sma(ta.atr(bars, atrLength), atrLength)).map((v) => v * cfg.atrMultiplier);
  const smaHigh = A(ta.sma(S(bars.map((b) => b.high)), cfg.impulseWindow));
  const smaLow = A(ta.sma(S(bars.map((b) => b.low)), cfg.impulseWindow));
  const impulseHigh = smaHigh.map((v, i) => v + atrRange[i]);
  const impulseLow = smaLow.map((v, i) => v - atrRange[i]);
  const closeS = S(bars.map((b) => b.close));
  const isCrossUp = A(ta.crossover(closeS, S(impulseHigh)));
  const isCrossDown = A(ta.crossunder(closeS, S(impulseLow)));
  const ema = A(ta.ema(closeS, emaLength));
  const [macdLine, macdSignalLine] = ta.macd(closeS, 12, 26, 9).map(A);
  const adx = A(ta.dmi(bars, 14, 14)[2]);
  let impulseTrend = false;
  let prevTrend = false;
  let barsSinceSignal = 9999;
  let lastSignal = 0;
  let entryPrice = NaN;
  let entryColor;
  const plot0 = [];
  const markers = [];
  const buyFlags = [], sellFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (isCrossUp[i] && barIsConfirmed(i))
      impulseTrend = true;
    else if (isCrossDown[i] && barIsConfirmed(i))
      impulseTrend = false;
    const changed = impulseTrend !== prevTrend;
    prevTrend = impulseTrend;
    const rawBuySignal = changed && impulseTrend;
    const rawSellSignal = changed && !impulseTrend;
    const hist = macdLine[i] - macdSignalLine[i];
    const isImpulseGreen = gt(b.close, ema[i]) && gt(hist, 0);
    const isImpulseRed = lt(b.close, ema[i]) && lt(hist, 0);
    const adxValid = gt(adx[i], adxThreshold);
    barsSinceSignal += 1;
    const buySignal = rawBuySignal && barsSinceSignal >= minBarsBetweenSignals && lastSignal !== 1 && isImpulseGreen && adxValid;
    const sellSignal = rawSellSignal && barsSinceSignal >= minBarsBetweenSignals && lastSignal !== -1 && isImpulseRed && adxValid;
    buyFlags.push(buySignal);
    sellFlags.push(sellSignal);
    if (buySignal) {
      lastSignal = 1;
      barsSinceSignal = 0;
    } else if (sellSignal) {
      lastSignal = -1;
      barsSinceSignal = 0;
    }
    if (buySignal) {
      entryPrice = b.close;
      entryColor = BUY_COLOR;
    } else if (sellSignal) {
      entryPrice = b.close;
      entryColor = SELL_COLOR;
    }
    plot0.push(entryColor ? { time: b.time, value: entryPrice, color: entryColor } : { time: b.time, value: entryPrice });
    if (buySignal) {
      markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: BUY_COLOR, text: "\u21D1", textColor: color.black, size: "normal" });
    }
    if (sellSignal) {
      markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: SELL_COLOR, text: "\u21D3", textColor: color.white, size: "normal" });
    }
  }
  const P = (vals, c) => bars.map((b, i) => ({ time: b.time, value: vals[i], color: c }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0,
      plot1: P(ema, color.gray),
      plot2: P(impulseHigh, BUY_COLOR),
      plot3: P(impulseLow, SELL_COLOR)
    },
    markers,
    // alertcondition(buySignal, "BUY ALERT") / alertcondition(sellSignal, "SELL ALERT")
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "BUY ALERT", message: "BUY: Impulse trend ON" },
  { id: "alert1", title: "SELL ALERT", message: "SELL: Impulse trend OFF" }
];
var QImpulseEntry = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QImpulseEntry,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
