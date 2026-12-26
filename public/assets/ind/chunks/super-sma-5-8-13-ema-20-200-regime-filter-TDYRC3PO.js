import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-sma-5-8-13-ema-20-200-regime-filter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  regimeMode: "Both"
};
var inputConfig = [
  {
    id: "regimeMode",
    type: "string",
    title: "Regime Filter",
    defval: "Both",
    options: ["Both", "Bullish only (EMA20 > EMA200)", "Bearish only (EMA20 < EMA200)"]
  }
];
var SMA5_COL = String(color.rgb(0, 255, 8));
var SMA8_COL = "#ff7300";
var SMA13_COL = String(color.rgb(191, 0, 255));
var EMA20_COL = "#2148f3";
var EMA200_COL = "#ff0000";
var plotConfig = [
  { id: "plot0", title: "SMA 5", color: SMA5_COL, lineWidth: 2 },
  { id: "plot1", title: "SMA 8", color: SMA8_COL, lineWidth: 2 },
  { id: "plot2", title: "SMA 13", color: SMA13_COL, lineWidth: 2 },
  { id: "plot3", title: "EMA 20", color: EMA20_COL, lineWidth: 5 },
  { id: "plot4", title: "EMA 200", color: EMA200_COL, lineWidth: 5 }
];
var metadata = {
  title: "Super SMA 5 8 13 + EMA 20/200 Regime Filter (ALIZET)",
  shortTitle: "Super SMA 5 8 13 + EMA 20/200 Regime Filter (ALIZET)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma5 = new WindowSma(5);
      const sma8 = new WindowSma(8);
      const sma13 = new WindowSma(13);
      const ema20 = taStep.ema(20);
      const ema200 = taStep.ema(200);
      const s = {
        sma5,
        sma8,
        sma13,
        ema20,
        ema200,
        lines: [[], [], [], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [sma5, sma8, sma13, ema20, ema200],
        vars: { prev5: NaN, prev13: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.lines, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const close = bars[i].close;
      const time = bars[i].time;
      const a = s.sma5.step(close);
      const m8 = s.sma8.step(close);
      const b = s.sma13.step(close);
      const e20 = s.ema20.step(close);
      const e200 = s.ema200.step(close);
      let cross = false;
      if (!isNaN(a) && !isNaN(b)) {
        cross = !isNaN(v.prev5) && (a > b && v.prev5 <= v.prev13 || a < b && v.prev5 >= v.prev13);
        v.prev5 = a;
        v.prev13 = b;
      }
      const bullRegime = gt(e20, e200);
      const bearRegime = lt(e20, e200);
      const regimeFilter = cfg.regimeMode === "Bullish only (EMA20 > EMA200)" ? bullRegime : cfg.regimeMode === "Bearish only (EMA20 < EMA200)" ? bearRegime : true;
      const buyCond = cross && gt(a, b) && regimeFilter;
      const sellCond = cross && lt(a, m8) && lt(a, b) && regimeFilter;
      if (buyCond) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          size: "large",
          text: "BUY NOW",
          textColor: color.blue
        });
      }
      if (sellCond) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          size: "large",
          text: "SELL NOW",
          textColor: color.blue
        });
      }
      const l = s.lines;
      l[0][i] = { time, value: a, color: SMA5_COL };
      l[1][i] = { time, value: m8, color: SMA8_COL };
      l[2][i] = { time, value: b, color: SMA13_COL };
      l[3][i] = { time, value: e20, color: EMA20_COL };
      l[4][i] = { time, value: e200, color: EMA200_COL };
      s.flags[0][i] = buyCond;
      s.flags[1][i] = sellCond;
      if (buyCond)
        s.times[0].push(time);
      if (sellCond)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const l = s.lines;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: l[0].slice(), plot1: l[1].slice(), plot2: l[2].slice(), plot3: l[3].slice(), plot4: l[4].slice() },
        markers: s.markers.slice(),
        // alertcondition(buy_cond, "Buy Condition") / alertcondition(sell_cond, "Sell Condition")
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
  { id: "alert0", title: "Buy Condition", message: "Buy Alert!" },
  { id: "alert1", title: "Sell Condition", message: "Sell Alert!" }
];
var SuperSma5813Ema20200RegimeFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SuperSma5813Ema20200RegimeFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
