import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-ma-crossover.ts
var defaultInputs = {
  lenVwma: 20,
  lenSma: 50,
  src: "close"
};
var inputConfig = [
  { id: "lenVwma", type: "int", title: "VWMA Length", defval: 20, group: "Volume-Weighted Moving Average Settings" },
  { id: "lenSma", type: "int", title: "SMA Length", defval: 50, group: "Simple Moving Average Settings" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "General Settings" }
];
var LONG_COL = "#00F1FF";
var SHORT_COL = "#FF019A";
var plotConfig = [
  { id: "plot0", title: "VWMA", color: SHORT_COL, lineWidth: 2 }
];
var metadata = {
  title: "Volume-Weighted MA Crossover [AlphaAlgos]",
  shortTitle: "Volume-Weighted MA Crossover [AlphaAlgos]",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const vwma = new WindowVwma(cfg.lenVwma);
      const sma = new WindowSma(cfg.lenSma);
      const s = {
        vwma,
        sma,
        plot0: [],
        flags: [[], []],
        times: [[], []],
        steps: [vwma, sma],
        vars: { signal: "", pv: NaN, ps: NaN },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const x = value(b);
      const v = s.vwma.step(x, b.volume ?? NaN);
      const sm = s.sma.step(x);
      const st = s.vars;
      const longCondition = v > sm && st.pv <= st.ps;
      const shortCondition = v < sm && st.pv >= st.ps;
      s.flags[0][i] = longCondition;
      s.flags[1][i] = shortCondition;
      if (longCondition)
        s.times[0].push(b.time);
      if (shortCondition)
        s.times[1].push(b.time);
      if (!isNaN(v) && !isNaN(sm)) {
        st.pv = v;
        st.ps = sm;
      }
      if (longCondition)
        st.signal = LONG_COL;
      if (shortCondition)
        st.signal = SHORT_COL;
      s.plot0[i] = { time: b.time, value: v, color: st.signal === LONG_COL ? LONG_COL : SHORT_COL };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        // alertcondition(long_condition, 'VWMA Crossover Long') / alertcondition(short_condition, 'VWMA Crossover Short')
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
  { id: "alert0", title: "VWMA Crossover Long", message: "VWMA Crossover Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "VWMA Crossover Short", message: "VWMA Crossover Short {{exchange}}:{{ticker}}" }
];
var VolumeWeightedMaCrossover = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWeightedMaCrossover,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
