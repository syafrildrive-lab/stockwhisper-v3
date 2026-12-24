import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-trailing-colored.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 5,
  mult: 3.5
};
var inputConfig = [
  { id: "length", type: "int", title: "ATR Length", defval: 5, min: 1 },
  { id: "mult", type: "float", title: "Multiplier", defval: 3.5, min: 0.1, step: 0.1 }
];
var V1 = (hex) => String(color.new(hex, 35));
var RED = V1("#FF0000");
var GREEN = V1("#008000");
var BLUE = V1("#0000FF");
var plotConfig = [
  { id: "plot0", title: "ATR Trailing Stop", color: V1("#3BB3E4"), lineWidth: 1 }
];
var metadata = {
  title: "Average True Range Trailing Stops Colored",
  shortTitle: "ATRTSC",
  overlay: true
};
function study(inputs) {
  const { length, mult } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(length);
      const s = { atr, plot0: [], steps: [atr], vars: { prevStopRaw: NaN, prevPos: 0 }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const nLoss = mult * s.atr.step(b.high, b.low, b.close);
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const prevStop = i > 0 && !isNaN(v.prevStopRaw) ? v.prevStopRaw : 0;
      let stop;
      if (close > prevStop && prevClose > prevStop)
        stop = Math.max(prevStop, close - nLoss);
      else if (close < prevStop && prevClose < prevStop)
        stop = Math.min(prevStop, close + nLoss);
      else
        stop = close > prevStop ? close - nLoss : close + nLoss;
      v.prevStopRaw = stop;
      let pos;
      if (prevClose < prevStop && close > prevStop)
        pos = 1;
      else if (prevClose > prevStop && close < prevStop)
        pos = -1;
      else
        pos = i > 0 ? v.prevPos : 0;
      v.prevPos = pos;
      if (isNaN(stop)) {
        s.plot0[i] = { time: b.time, value: NaN };
      } else {
        const c = pos === -1 ? RED : pos === 1 ? GREEN : BLUE;
        s.plot0[i] = { time: b.time, value: stop, color: c };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var ATRTrailingColored = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ATRTrailingColored,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
