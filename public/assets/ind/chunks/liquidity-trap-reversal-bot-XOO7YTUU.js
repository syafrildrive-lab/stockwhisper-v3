import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/liquidity-trap-reversal-bot.ts
import { ta, Series, callsite, color } from "oakscriptjs";
var defaultInputs = {
  pivLen: 15
};
var inputConfig = [
  { id: "pivLen", type: "int", title: "Pivot Lookback", defval: 15 }
];
var RED_60 = String(color.new(color.red, 60));
var LIME_60 = String(color.new(color.lime, 60));
var MAROON = String(color.new(color.maroon, 0));
var GREEN = String(color.new(color.green, 0));
var GRAY_50 = String(color.new(color.gray, 50));
var plotConfig = [
  { id: "plot0", title: "High 111%", color: RED_60, lineWidth: 1, style: "stepline" },
  { id: "plot1", title: "High 113%", color: RED_60, lineWidth: 1, style: "stepline" },
  { id: "plot2", title: "High 127.2%", color: MAROON, lineWidth: 2, style: "stepline" },
  { id: "plot3", title: "Low 111%", color: LIME_60, lineWidth: 1, style: "stepline" },
  { id: "plot4", title: "Low 113%", color: LIME_60, lineWidth: 1, style: "stepline" },
  { id: "plot5", title: "Low 127.2%", color: GREEN, lineWidth: 2, style: "stepline" },
  { id: "plot6", title: "Pivot High 100%", color: GRAY_50, lineWidth: 1, style: "stepline" },
  { id: "plot7", title: "Pivot Low 100%", color: GRAY_50, lineWidth: 1, style: "stepline" }
];
var metadata = {
  title: "111% Liquidity Trap & Reversal [Quant]",
  shortTitle: "111% Liquidity Trap & Reversal [Quant]",
  overlay: true
};
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > 1e-10);
var le = (a, b) => ge(b, a);
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const len = cfg.pivLen;
  const ph = A(ta.pivothigh(S(bars.map((b) => b.high)), len, len));
  const pl = A(ta.pivotlow(S(bars.map((b) => b.low)), len, len));
  const shortCross = callsite.crossunder();
  const longCross = callsite.crossover();
  const breakoutCross = callsite.crossover();
  const breakdownCross = callsite.crossunder();
  const keys = ["plot0", "plot1", "plot2", "plot3", "plot4", "plot5", "plot6", "plot7"];
  const colors = [RED_60, RED_60, MAROON, LIME_60, LIME_60, GREEN, GRAY_50, GRAY_50];
  const plots = {};
  keys.forEach((k) => {
    plots[k] = [];
  });
  const markers = [];
  let lastPh = NaN;
  let lastPl = NaN;
  let swingRange = NaN;
  let shortArmed = false;
  let longArmed = false;
  const flags = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (!Number.isNaN(ph[i])) {
      lastPh = ph[i];
      if (!Number.isNaN(lastPl))
        swingRange = Math.abs(lastPh - lastPl);
    }
    if (!Number.isNaN(pl[i])) {
      lastPl = pl[i];
      if (!Number.isNaN(lastPh))
        swingRange = Math.abs(lastPh - lastPl);
    }
    const extH111 = lastPh + swingRange * 0.11;
    const extH113 = lastPh + swingRange * 0.13;
    const extH127 = lastPh + swingRange * 0.272;
    const extL111 = lastPl - swingRange * 0.11;
    const extL113 = lastPl - swingRange * 0.13;
    const extL127 = lastPl - swingRange * 0.272;
    const hasSwing = !Number.isNaN(swingRange);
    const values = [extH111, extH113, extH127, extL111, extL113, extL127, lastPh, lastPl];
    keys.forEach((k, j) => {
      plots[k].push({ time: b.time, value: hasSwing ? values[j] : NaN, color: colors[j] });
    });
    if (ge(b.high, extH111))
      shortArmed = true;
    if (!Number.isNaN(ph[i]))
      shortArmed = false;
    const shortSignal = shortArmed && shortCross(b.close, lastPh);
    if (shortSignal)
      shortArmed = false;
    if (le(b.low, extL111))
      longArmed = true;
    if (!Number.isNaN(pl[i]))
      longArmed = false;
    const longSignal = longArmed && longCross(b.close, lastPl);
    if (longSignal)
      longArmed = false;
    const breakout = hasSwing && breakoutCross(b.close, lastPh);
    const breakdown = hasSwing && breakdownCross(b.close, lastPl);
    flags[0].push(longSignal);
    flags[1].push(shortSignal);
    flags[2].push(breakout);
    flags[3].push(breakdown);
    if (longSignal) {
      markers.push({
        time: b.time,
        position: "belowBar",
        shape: "arrowUp",
        color: String(color.new(color.lime, 0)),
        text: "REVERSAL",
        textColor: color.blue,
        size: "normal"
      });
    }
    if (shortSignal) {
      markers.push({
        time: b.time,
        position: "aboveBar",
        shape: "arrowDown",
        color: String(color.new(color.red, 0)),
        text: "REVERSAL",
        textColor: color.blue,
        size: "normal"
      });
    }
    if (breakout) {
      markers.push({
        time: b.time,
        position: "belowBar",
        shape: "arrowUp",
        color: String(color.new(color.aqua, 0)),
        text: "BO",
        textColor: color.blue,
        size: "small"
      });
    }
    if (breakdown) {
      markers.push({
        time: b.time,
        position: "aboveBar",
        shape: "arrowDown",
        color: String(color.new(color.orange, 0)),
        text: "BD",
        textColor: color.blue,
        size: "small"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: [
      { plot1: "plot0", plot2: "plot1", options: { color: String(color.new(color.red, 85)), title: "Short Trap Zone" } },
      { plot1: "plot3", plot2: "plot4", options: { color: String(color.new(color.lime, 85)), title: "Long Trap Zone" } }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "111% Liquidity Long", message: "Liquidity swept at the 111% Low Extension. Bullish Reversal triggered." },
  { id: "alert1", title: "111% Liquidity Short", message: "Liquidity swept at the 111% High Extension. Bearish Reversal triggered." },
  { id: "alert2", title: "Pivot High Breakout", message: "Close crossed ABOVE the Pivot High. Bullish Breakout confirmed." },
  { id: "alert3", title: "Pivot Low Breakdown", message: "Close crossed BELOW the Pivot Low. Bearish Breakdown confirmed." }
];
var LiquidityTrapReversalBot = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LiquidityTrapReversalBot,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
