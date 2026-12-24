import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gann-high-low.ts
var defaultInputs = {
  highLength: 13,
  lowLength: 21
};
var inputConfig = [
  { id: "highLength", type: "int", title: "High Length", defval: 13, min: 1 },
  { id: "lowLength", type: "int", title: "Low Length", defval: 21, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "GannHL", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Gann High Low",
  shortTitle: "GannHL",
  overlay: true
};
var MAROON = "#880E4F";
var BLUE = "#2962FF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { highLength, lowLength } = { ...defaultInputs, ...inputs };
  const nz = (v) => v == null || isNaN(v) ? 0 : v;
  return {
    init() {
      const smaHigh = new WindowSma(highLength);
      const smaLow = new WindowSma(lowLength);
      const s = {
        smaHigh,
        smaLow,
        smaHighArr: [],
        smaLowArr: [],
        hiLo: [],
        plot: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [smaHigh, smaLow],
        vars: { hlv: NaN },
        lists: [],
        series: []
      };
      s.lists = [...s.times];
      s.series = [s.smaHighArr, s.smaLowArr, s.hiLo, s.plot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const smaHigh = s.smaHigh.step(b.high);
      const smaLow = s.smaLow.step(b.low);
      s.smaHighArr[i] = smaHigh;
      s.smaLowArr[i] = smaLow;
      const pH = i > 0 ? nz(s.smaHighArr[i - 1]) : NaN;
      const pL = i > 0 ? nz(s.smaLowArr[i - 1]) : NaN;
      const hld = gt(close, pH) ? 1 : lt(close, pL) ? -1 : 0;
      if (hld !== 0)
        s.vars.hlv = hld;
      const hlv = s.vars.hlv;
      const hiLo = (hlv === -1 ? smaHigh : smaLow) ?? NaN;
      s.hiLo[i] = hiLo;
      s.plot[i] = { time: b.time, value: hiLo, color: hlv === -1 ? MAROON : BLUE };
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const ph = i > 0 ? s.hiLo[i - 1] : NaN;
      const up = close > hiLo && pc <= ph;
      const down = close < hiLo && pc >= ph;
      [up || down, up, down].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot.slice() },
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
  { id: "alert0", title: "Price Cross Alert", message: "Price - HiLo Crossing!" },
  { id: "alert1", title: "PRICE CrossOver Alarm", message: "LAST PRICE is ABOVE HiLo" },
  { id: "alert2", title: "PRICE CrossUnder Alarm", message: "LAST PRICE is BELOW HiLo!" }
];
var GannHighLow = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  GannHighLow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
