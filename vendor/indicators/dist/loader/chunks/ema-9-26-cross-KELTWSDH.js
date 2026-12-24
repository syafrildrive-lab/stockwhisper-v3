import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-9-26-cross.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "EMA 9", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "EMA 26", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "EMA 9 / 26 Cross",
  shortTitle: "EMA 9 / 26 Cross",
  overlay: true
};
function study() {
  return {
    init() {
      const fast = taStep.ema(9);
      const slow = taStep.ema(26);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        over,
        under,
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const fast = s.fast.step(b.close) ?? NaN;
      const slow = s.slow.step(b.close) ?? NaN;
      const bull = s.over.step(fast, slow);
      const bear = s.under.step(fast, slow);
      if (bull && !isNaN(fast)) {
        s.markers.push({ id: "shape0", time: b.time, position: "atPriceMiddle", price: fast, shape: "xcross", color: color.blue, size: "normal" });
      }
      if (bear && !isNaN(fast)) {
        s.markers.push({ id: "shape1", time: b.time, position: "atPriceMiddle", price: fast, shape: "xcross", color: color.blue, size: "normal" });
      }
      s.plot0[i] = { time: b.time, value: fast };
      s.plot1[i] = { time: b.time, value: slow };
      [Boolean(bull), Boolean(bear)].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        // alertcondition(bullCross, "Bullish Cross") / alertcondition(bearCross, "Bearish Cross")
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Cross", message: "EMA 9 crossed above EMA 26" },
  { id: "alert1", title: "Bearish Cross", message: "EMA 9 crossed below EMA 26" }
];
var Ema926Cross = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Ema926Cross,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
