import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gold-trend-signal-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaFast: 20,
  emaSlow: 50
};
var inputConfig = [
  { id: "emaFast", type: "int", title: "Fast EMA Period", defval: 20 },
  { id: "emaSlow", type: "int", title: "Slow EMA Period", defval: 50 }
];
var FAST_COL = String(color.new(color.blue, 0));
var SLOW_COL = String(color.new(color.orange, 0));
var plotConfig = [
  { id: "plot0", title: "Fast EMA (20)", color: FAST_COL, lineWidth: 2 },
  { id: "plot1", title: "Slow EMA (50)", color: SLOW_COL, lineWidth: 3 }
];
var metadata = {
  title: "Gold Trend Signal",
  shortTitle: "GOLD-SIG",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upBg = String(color.new(color.green, 90));
  const downBg = String(color.new(color.red, 90));
  return {
    init() {
      const fast = taStep.ema(cfg.emaFast);
      const slow = taStep.ema(cfg.emaSlow);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        over,
        under,
        plot0: [],
        plot1: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [fast, slow, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.plot0, s.plot1, s.bgColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const close = bars[i].close;
      const ema20 = s.fast.step(close) ?? NaN;
      const ema50 = s.slow.step(close) ?? NaN;
      const longSignal = !!s.over.step(ema20, ema50);
      const shortSignal = !!s.under.step(ema20, ema50);
      if (longSignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "LONG",
          textColor: color.white,
          size: "large"
        });
      }
      if (shortSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SHORT",
          textColor: color.white,
          size: "large"
        });
      }
      s.bgColors[i] = { time: t, color: gt(ema20, ema50) ? upBg : downBg };
      s.plot0[i] = { time: t, value: ema20, color: FAST_COL };
      s.plot1[i] = { time: t, value: ema50, color: SLOW_COL };
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      if (longSignal)
        s.times[0].push(t);
      if (shortSignal)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(long_signal, "Gold Long Signal") / alertcondition(short_signal, "Gold Short Signal")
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
var alertConditions = [
  { id: "alert0", title: "Gold Long Signal", message: "Gold Long Entry Triggered!" },
  { id: "alert1", title: "Gold Short Signal", message: "Gold Short Entry Triggered!" }
];
var GoldTrendSignalIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  GoldTrendSignalIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
