import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/candle-color-flip.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Candle Color Flip Alerts",
  shortTitle: "Candle Color Flip Alerts",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, _inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const markers = [];
  const lime = "#00E676";
  const red = "#F23645";
  const bullFlags = [], bearFlags = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : void 0;
    const open1 = p ? p.open : NaN;
    const close1 = p ? p.close : NaN;
    const high1 = p ? p.high : NaN;
    const low1 = p ? p.low : NaN;
    const prevBull = gt(close1, open1);
    const prevBear = lt(close1, open1);
    const noHigherHigh = le(b.high, high1);
    const noLowerLow = ge(b.low, low1);
    const bearFlip = barIsConfirmed(i) && prevBull && noHigherHigh;
    const bullFlip = barIsConfirmed(i) && prevBear && noLowerLow;
    bullFlags.push(bullFlip);
    bearFlags.push(bearFlip);
    if (bullFlip)
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: lime, size: "tiny" });
    if (bearFlip)
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: red, size: "tiny" });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    // alertcondition(bullFlip, "Red to Green Candle Flip") / alertcondition(bearFlip, "Green to Red Candle Flip")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  {
    id: "alert0",
    title: "Red to Green Candle Flip",
    message: "{{ticker}} {{interval}} \u2013 Candle failed to make a lower low after a red bar. Close: {{close}}"
  },
  {
    id: "alert1",
    title: "Green to Red Candle Flip",
    message: "{{ticker}} {{interval}} \u2013 Candle failed to make a higher high after a green bar. Close: {{close}}"
  }
];
var CandleColorFlip = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  CandleColorFlip,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
