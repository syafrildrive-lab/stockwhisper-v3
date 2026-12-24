import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tonyux-ema-scalper.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLength: 20,
  channelLength: 8
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 20, min: 1 },
  { id: "channelLength", type: "int", title: "Channel Length", defval: 8, min: 1 }
];
var plotConfig = [
  { id: "ema", title: "EMA", color: "#2962FF", lineWidth: 1 },
  { id: "highChannel", title: "High Channel", color: "#EF5350", lineWidth: 2 },
  { id: "lowChannel", title: "Low Channel", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "TonyUX EMA Scalper",
  shortTitle: "TUX EMA Scalper",
  overlay: true
};
function study(inputs) {
  const { emaLength, channelLength } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(emaLength, channelLength);
  return {
    init() {
      const ema = taStep.ema(emaLength);
      const high = new WindowExtreme(false, channelLength);
      const low = new WindowExtreme(true, channelLength);
      const s = {
        ema,
        high,
        low,
        emaPlot: [],
        highPlot: [],
        lowPlot: [],
        markers: [],
        steps: [ema, high, low],
        vars: { prevEma: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.emaPlot, s.highPlot, s.lowPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const emaVal = s.ema.step(c);
      const hi = s.high.step(c);
      const lo = s.low.step(c);
      s.emaPlot[i] = { time: b.time, value: i < emaLength ? NaN : emaVal };
      s.highPlot[i] = { time: b.time, value: i < channelLength ? NaN : hi };
      s.lowPlot[i] = { time: b.time, value: i < channelLength ? NaN : lo };
      const prevEma = s.vars.prevEma;
      s.vars.prevEma = emaVal;
      if (i < warmup + 1)
        return;
      const pc = bars[i - 1].close;
      const crossed = pc <= prevEma && c > emaVal || pc >= prevEma && c < emaVal || pc < prevEma && c >= emaVal || pc > prevEma && c <= emaVal;
      if (crossed) {
        if (pc > c) {
          s.markers.push({ time: b.time, position: "aboveBar", shape: "arrowDown", color: "#EF5350", text: "Sell" });
        } else if (pc < c) {
          s.markers.push({ time: b.time, position: "belowBar", shape: "arrowUp", color: "#26A69A", text: "Buy" });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { ema: s.emaPlot.slice(), highChannel: s.highPlot.slice(), lowChannel: s.lowPlot.slice() },
        markers: s.markers.slice()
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
var TonyUXScalper = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TonyUXScalper,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
