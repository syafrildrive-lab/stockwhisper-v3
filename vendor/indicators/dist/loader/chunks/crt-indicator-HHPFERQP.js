import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/crt-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showBox: true
};
var inputConfig = [
  { id: "showBox", type: "bool", title: "Show CRT High/Low", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "CRT High", color: color.gray, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "CRT Low", color: color.gray, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "CRT indicator",
  shortTitle: "CRT indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], plot0: [], plot1: [], bullFlags: [], bearFlags: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1, s.bullFlags, s.bearFlags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const p = i > 0 ? bars[i - 1] : { open: NaN, high: NaN, low: NaN, close: NaN };
      const bearishCRT = gt(p.close, p.open) && lt(b.close, b.open) && gt(b.high, p.high) && lt(b.close, p.high) && gt(b.close, p.open) && gt(b.low, p.low);
      const bullishCRT = lt(p.close, p.open) && gt(b.close, b.open) && lt(b.low, p.low) && ge(b.close, p.low) && lt(b.close, p.open);
      s.bullFlags[i] = bullishCRT;
      s.bearFlags[i] = bearishCRT;
      if (bullishCRT) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (bearishCRT) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
      let boxHigh = NaN;
      let boxLow = NaN;
      if (cfg.showBox && (bullishCRT || bearishCRT)) {
        boxHigh = Math.max(b.high, p.high);
        boxLow = Math.min(b.low, p.low);
      }
      s.plot0[i] = { time: b.time, value: boxHigh };
      s.plot1[i] = { time: b.time, value: boxLow };
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        // alertcondition(bullishCRT, 'Bullish CRT Alert') / alertcondition(bearishCRT, 'Bearish CRT Alert')
        alerts: alertStates(alertConditions, bars, [s.bullFlags, s.bearFlags])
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
  { id: "alert0", title: "Bullish CRT Alert", message: "Bullish CRT Pattern Detected" },
  { id: "alert1", title: "Bearish CRT Alert", message: "Bearish CRT Pattern Detected" }
];
var CrtIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CrtIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
