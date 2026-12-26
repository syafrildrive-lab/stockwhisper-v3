import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pullback-candles-guaranteed-winners.ts
import {
  taStep
} from "oakscriptjs";
var defaultInputs = {
  emaLength: 50,
  useEmaFilter: false
};
var G_EMA = "EMA Filter";
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 50, group: G_EMA, tooltip: "Length of the EMA filter" },
  { id: "useEmaFilter", type: "bool", title: "Use EMA Filter?", defval: false, group: G_EMA, tooltip: "Turns on/off the EMA filter" }
];
var plotConfig = [];
var GREEN = "#4CAF50";
var TEXT = "#2962FF";
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Shapes", style: "xcross", location: "belowbar", color: GREEN, text: "PB", textcolor: TEXT, size: "tiny" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var alertConditions = [
  { id: "alert0", title: "Pullback Candle ", message: "Pullback Candle  detected for {{ticker}}" }
];
var metadata = {
  title: "Pullback Candle  ",
  shortTitle: "Pullback Candle  ",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const { emaLength, useEmaFilter } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(emaLength);
      const lowest = new WindowExtreme(true, 6);
      const s = {
        ema,
        lowest,
        markers: [],
        barColors: [],
        flags: [],
        times: [],
        steps: [ema, lowest],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, s.times];
      s.series = [s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const e = s.ema.step(b.close);
      const ll = s.lowest.step(b.low) ?? NaN;
      const swingLow = eq(b.low, ll) || i >= 1 && eq(bars[i - 1].low, ll);
      const emaFilterLong = !useEmaFilter || gt(b.close, e ?? NaN);
      const pullBack = i >= 3 && lt(bars[i - 2].close, bars[i - 3].close) && lt(bars[i - 1].close, bars[i - 2].close) && gt(b.close, bars[i - 1].close) && emaFilterLong && swingLow;
      s.flags[i] = pullBack;
      if (pullBack) {
        const time = b.time;
        s.markers.push({ id: "shape0", time, position: "belowBar", shape: "xcross", color: GREEN, text: "PB", textColor: TEXT, size: "tiny" });
        s.barColors.push({ id: "barcolor0", time, color: GREEN });
        s.times.push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
var PullbackCandlesGuaranteedWinners = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  barColorConfig,
  alertConditions
};
export {
  PullbackCandlesGuaranteedWinners,
  alertConditions,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
