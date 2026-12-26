import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scalping-line.ts
var defaultInputs = {
  src: "close",
  percent: 1,
  mainPeriod: 100,
  signalPeriod: 7
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "percent", type: "float", title: "Percent", defval: 1, min: 0, step: 0.1 },
  { id: "mainPeriod", type: "int", title: "Main Period", defval: 100, min: 1 },
  { id: "signalPeriod", type: "int", title: "Signal Period", defval: 7, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Scalp Line", color: "#800000", lineWidth: 2 },
  { id: "plot1", title: "Zero", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Scalping Line",
  shortTitle: "SLI",
  overlay: false
};
function study(inputs) {
  const { src, percent, mainPeriod, signalPeriod } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const halfUp = Math.ceil(mainPeriod / 2);
  const halfDown = Math.floor(mainPeriod / 2) + 1;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sma1 = new WindowSma(halfUp);
      const sma2 = new WindowSma(halfDown);
      const signal = new WindowSma(signalPeriod);
      const s = {
        sma1,
        sma2,
        signal,
        scalpArr: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [sma1, sma2, signal],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.scalpArr, s.plot0, s.plot1, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ma = s.sma2.step(s.sma1.step(value(b)));
      const c = b.close ?? NaN;
      let ss;
      if (ma == null || isNaN(ma)) {
        ss = c;
      } else {
        const band = ma * percent / 100;
        if (ma > c + band)
          ss = ma;
        else if (ma < c - band)
          ss = ma;
        else
          ss = c;
      }
      const sig = s.signal.step(b.close);
      const v = sig != null && !isNaN(sig) && !isNaN(ss) ? sig - ss : NaN;
      s.scalpArr[i] = v;
      s.plot0[i] = { time: b.time, value: v };
      s.plot1[i] = { time: b.time, value: 0 };
      s.fillColors[i] = isNaN(v) ? "transparent" : v >= 0 ? "rgba(0,128,0,0.2)" : "rgba(255,0,0,0.2)";
      const pv = i > 0 ? s.scalpArr[i - 1] ?? NaN : NaN;
      const flags = [v > 0 && pv <= 0, v < 0 && pv >= 0];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: "rgba(0,128,0,0.2)" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "BUY ALARM!", message: "SLI BUY Signal!" },
  { id: "alert1", title: "SELL ALARM!", message: "SLI SELL Signal!" }
];
var ScalpingLine = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ScalpingLine,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
