import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/three-bar-reversal-continuation.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  coeff: 2,
  detectLevel: 3,
  symbolUp: "\u21E7",
  symbolDown: "\u21E9",
  showCont: true,
  showStrength: true,
  plotColor: color.aqua
};
var inputConfig = [
  { id: "length", type: "int", title: "Period", defval: 10, min: 1, step: 1 },
  { id: "coeff", type: "float", title: "Coefficient", defval: 2, min: 0.1, step: 0.1 },
  { id: "detectLevel", type: "int", title: "Detection Level", defval: 3, min: 1, max: 3, step: 1 },
  { id: "symbolUp", type: "string", title: "Symbol Up", defval: "\u21E7", options: ["\u21E7", "\u2191", "\u25B2", "\u21D1"] },
  { id: "symbolDown", type: "string", title: "Symbol Down", defval: "\u21E9", options: ["\u21E9", "\u2193", "\u25BC", "\u21D3"] },
  { id: "showCont", type: "bool", title: "Show Continuation", defval: true },
  { id: "showStrength", type: "bool", title: "Show Strength Dots", defval: true },
  { id: "plotColor", type: "color", title: "Signal Color", defval: color.aqua }
];
var plotConfig = [];
var metadata = {
  title: "Three-Bar Reversal/Continuation",
  shortTitle: "Three-Bar Reversal/Continuation",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, coeff, detectLevel, symbolUp, symbolDown, showCont, showStrength, plotColor } = cfg;
  const white = color.white;
  const yellow = color.yellow;
  const lime = color.lime;
  const barColor = (b) => gt(b.open, b.close);
  return {
    init() {
      const avgRange = new WindowSma(length);
      const avgVolume = new WindowSma(length);
      const avgRngVol = new WindowSma(length);
      const lowest = new WindowExtreme(true, length);
      const highest = new WindowExtreme(false, length);
      const s = {
        avgRange,
        avgVolume,
        avgRngVol,
        lowest,
        highest,
        strength: [],
        isLowest: [],
        isHighest: [],
        markers: [],
        alertCalls: [],
        steps: [avgRange, avgVolume, avgRngVol, lowest, highest],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.strength, s.isLowest, s.isHighest];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const barRange = b.high - b.low;
      const rngVol = barRange * volume;
      const avgRange = s.avgRange.step(barRange);
      const avgVolume = s.avgVolume.step(volume);
      const avgRngVol = s.avgRngVol.step(rngVol);
      const lowest = s.lowest.step(b.low);
      const highest = s.highest.step(b.high);
      const condRange = gt(barRange, coeff * avgRange) ? 1 : 0;
      const condVol = gt(volume, coeff * avgVolume) ? 1 : 0;
      const condRngVol = gt(rngVol, coeff * avgRngVol) ? 1 : 0;
      const strength = condRange + condVol + condRngVol;
      s.strength[i] = strength;
      if (showStrength && strength >= 1 && strength <= 3) {
        const c = strength === 1 ? white : strength === 2 ? yellow : lime;
        s.markers.push({
          time: t,
          position: "bottom",
          shape: "circle",
          color: "transparent",
          text: ".",
          textColor: c,
          size: "tiny",
          id: `char${strength - 1}`
        });
      }
      const b1 = i >= 1 ? bars[i - 1] : void 0;
      const s1 = i >= 1 ? s.strength[i - 1] : NaN;
      const s2 = i >= 2 ? s.strength[i - 2] : NaN;
      const s3 = i >= 3 ? s.strength[i - 3] : NaN;
      const bc2 = i >= 2 ? barColor(bars[i - 2]) : false;
      const bc3 = i >= 3 ? barColor(bars[i - 3]) : false;
      const range1 = b1 ? b1.high - b1.low : NaN;
      const vol1 = b1 ? b1.volume ?? NaN : NaN;
      const high1 = b1 ? b1.high : NaN;
      const low1 = b1 ? b1.low : NaN;
      const validPattern = !(s3 >= detectLevel && bc3 === bc2) && s2 >= detectLevel && s1 === 0 && (gt(barRange, range1) || gt(volume, vol1));
      const hl2 = (b.high + b.low) / 2;
      let bullCond = gt(b.close, b.open) && gt(b.high, high1) && gt(b.close, hl2) && validPattern;
      let bearCond = lt(b.close, b.open) && lt(b.low, low1) && lt(b.close, hl2) && validPattern;
      const isLowest = eq(lowest, b.low);
      s.isLowest[i] = isLowest;
      const lo1 = i >= 1 ? s.isLowest[i - 1] : false;
      const lo2 = i >= 2 ? s.isLowest[i - 2] : false;
      if (!(isLowest || lo1 || lo2) && !showCont)
        bullCond = false;
      const isHighest = eq(highest, b.high);
      s.isHighest[i] = isHighest;
      const hi1 = i >= 1 ? s.isHighest[i - 1] : false;
      const hi2 = i >= 2 ? s.isHighest[i - 2] : false;
      if (!(isHighest || hi1 || hi2) && !showCont)
        bearCond = false;
      if (bullCond) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: symbolUp,
          textColor: plotColor,
          size: "tiny",
          id: "char3"
        });
      }
      if (bearCond) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: symbolDown,
          textColor: plotColor,
          size: "tiny",
          id: "char4"
        });
      }
      const reqConfirm = gt(volume, avgVolume) && gt(barRange, avgRange);
      const freq = reqConfirm ? "once_per_bar" : "once_per_bar_close";
      if (bullCond)
        s.alertCalls.push({ time: t, message: "Bullish R/C Detected", freq });
      else if (bearCond)
        s.alertCalls.push({ time: t, message: "Bearish R/C Detected", freq });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var hasAlertFunction = true;
var ThreeBarReversalContinuation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  ThreeBarReversalContinuation,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
