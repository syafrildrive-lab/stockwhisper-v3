import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/renko-flip-alert.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Renko Flip Alert",
  shortTitle: "Renko Flip Alert",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, _inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const blue = String(color.blue);
  const red = String(color.red);
  const markers = [];
  const bullFlags = [], bearFlags = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const isBull = gt(b.close, b.open);
    const isBear = lt(b.close, b.open);
    const p = i > 0 ? bars[i - 1] : void 0;
    const wasBull = p !== void 0 && gt(p.close, p.open);
    const wasBear = p !== void 0 && lt(p.close, p.open);
    const bullFlip = barIsConfirmed(i) && isBull && wasBear;
    const bearFlip = barIsConfirmed(i) && isBear && wasBull;
    bullFlags.push(bullFlip);
    bearFlags.push(bearFlip);
    if (bullFlip) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: blue, size: "small" });
    }
    if (bearFlip) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: red, size: "small" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    // alertcondition(bullFlip, "Bullish Renko Flip") / alertcondition(bearFlip, "Bearish Renko Flip")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Renko Flip", message: "Bullish Renko flip on {{ticker}} @ {{close}}" },
  { id: "alert1", title: "Bearish Renko Flip", message: "Bearish Renko flip on {{ticker}} @ {{close}}" }
];
var RenkoFlipAlert = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RenkoFlipAlert,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
