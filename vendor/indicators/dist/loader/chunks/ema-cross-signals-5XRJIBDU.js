import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-cross-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "EMA Cross Signals",
  shortTitle: "EMA Cross Signals",
  overlay: true
};
function study(_inputs) {
  return {
    init() {
      const fast = taStep.ema(20);
      const slow = taStep.ema(50);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        over,
        under,
        fastData: [],
        slowData: [],
        markers: [],
        steps: [fast, slow, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.fastData, s.slowData];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const close = bars[i].close;
      const fast = s.fast.step(close) ?? NaN;
      const slow = s.slow.step(close) ?? NaN;
      const buy = s.over.step(fast, slow);
      const sell = s.under.step(fast, slow);
      if (buy) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.lime, text: "BUY", textColor: "#2962FF" });
      }
      if (sell) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, text: "SELL", textColor: "#2962FF" });
      }
      s.fastData[i] = { time: t, value: fast, color: color.green };
      s.slowData[i] = { time: t, value: slow, color: color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.fastData.slice(), plot1: s.slowData.slice() },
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
var EmaCrossSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EmaCrossSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
