import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ta-adaptive-trend.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  {
    id: "alert0",
    title: "Bullish EMA cross",
    message: "TA Adaptive Trend: fast EMA crossed above slow EMA on {{ticker}} ({{interval}})"
  },
  {
    id: "alert1",
    title: "Bearish EMA cross",
    message: "TA Adaptive Trend: fast EMA crossed below slow EMA on {{ticker}} ({{interval}})"
  }
];
var defaultInputs = {
  fastLen: 21,
  slowLen: 55,
  showFlips: true
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast EMA", defval: 21, min: 2 },
  { id: "slowLen", type: "int", title: "Slow EMA", defval: 55, min: 2 },
  { id: "showFlips", type: "bool", title: "Show crossover markers", defval: true }
];
var FAST_COLOR = String(color.new(color.teal, 0));
var SLOW_COLOR = String(color.new(color.orange, 0));
var ZONE_UP = String(color.new("#98FF98", 80));
var ZONE_DOWN = String(color.new(color.orange, 85));
var ZONE_FLAT = String(color.new(color.gray, 90));
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: FAST_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: SLOW_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "TA Adaptive Trend Lite",
  shortTitle: "TA Adaptive Trend Lite",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fast = taStep.ema(cfg.fastLen);
      const slow = taStep.ema(cfg.slowLen);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        over,
        under,
        plot0: [],
        plot1: [],
        zoneColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.zoneColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const c = bars[i].close;
      const fastMA = s.fast.step(c);
      const slowMA = s.slow.step(c);
      const bull = s.over.step(fastMA, slowMA);
      const bear = s.under.step(fastMA, slowMA);
      s.plot0[i] = { time, value: fastMA, color: FAST_COLOR };
      s.plot1[i] = { time, value: slowMA, color: SLOW_COLOR };
      s.zoneColors[i] = gt(fastMA, slowMA) ? ZONE_UP : lt(fastMA, slowMA) ? ZONE_DOWN : ZONE_FLAT;
      if (cfg.showFlips && bull) {
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: color.teal, size: "tiny" });
      }
      if (cfg.showFlips && bear) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      }
      [bull, bear].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(pFast, pSlow, color = zoneColor, title = "Trend Zone")
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.zoneColors.slice(), options: { title: "Trend Zone" } }],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var TaAdaptiveTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TaAdaptiveTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
