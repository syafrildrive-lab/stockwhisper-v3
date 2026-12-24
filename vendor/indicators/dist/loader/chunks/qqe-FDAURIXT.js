import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/qqe.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  smoothFactor: 5,
  qqeFactor: 4.236,
  src: "close",
  showSignals: true,
  highlighting: true
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "smoothFactor", type: "int", title: "Smooth Factor", defval: 5, min: 1 },
  { id: "qqeFactor", type: "float", title: "QQE Factor", defval: 4.236, min: 0.01, step: 1e-3 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showSignals", type: "bool", title: "Show Crossing Signals?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var MAROON = "#880E4F";
var BLUE = "#2196F3";
var GRAY = "#787B86";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "FAST", color: MAROON, lineWidth: 2 },
  { id: "plot1", title: "SLOW", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Plot", color: GRAY, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Quantitative Qualitative Estimation",
  shortTitle: "QQE",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v) => isNaN(v) ? 0 : v;
function study(inputs) {
  const { rsiLen, smoothFactor, qqeFactor, src, showSignals, highlighting } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const wwalpha = 1 / rsiLen;
  const greenFill = String(color.new(GREEN, 90));
  const redFill = String(color.new(RED, 90));
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(rsiLen),
        ema: taStep.ema(smoothFactor),
        over: taStep.crossover(),
        under: taStep.crossunder(),
        fast: [],
        slow: [],
        plots: [[], [], []],
        upFillColors: [],
        downFillColors: [],
        markers: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [],
        vars: { wwma: NaN, atrRsi: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.ema, s.over, s.under];
      s.lists = [s.markers, ...s.times];
      s.series = [s.fast, s.slow, ...s.plots, s.upFillColors, s.downFillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const f = s.ema.step(s.rsi.step(value(b)));
      s.fast[i] = f;
      const f1 = i > 0 ? s.fast[i - 1] : NaN;
      const tr = Math.abs(f - f1);
      v.wwma = wwalpha * tr + (1 - wwalpha) * nz(v.wwma);
      v.atrRsi = wwalpha * v.wwma + (1 - wwalpha) * nz(v.atrRsi);
      const qup = f + v.atrRsi * qqeFactor;
      const qdn = f - v.atrRsi * qqeFactor;
      const s1 = nz(i > 0 ? s.slow[i - 1] : NaN);
      const slow = lt(qup, s1) ? qup : gt(f, s1) && lt(f1, s1) ? qdn : gt(qdn, s1) ? qdn : lt(f, s1) && gt(f1, s1) ? qup : s1;
      s.slow[i] = slow;
      const buy = !!s.over.step(f, slow);
      const sell = !!s.under.step(f, slow);
      s.plots[0][i] = { time, value: f };
      s.plots[1][i] = { time, value: slow };
      s.plots[2][i] = { time, value: 50 };
      s.upFillColors[i] = highlighting && gt(f, slow) ? greenFill : "transparent";
      s.downFillColors[i] = highlighting && lt(f, slow) ? redFill : "transparent";
      if (showSignals && buy && !isNaN(slow)) {
        s.markers.push({
          id: "shape0",
          time,
          position: "atPriceBottom",
          price: slow * 0.995,
          shape: "labelUp",
          color: GREEN,
          text: "Buy",
          textColor: WHITE,
          size: "tiny"
        });
      }
      if (showSignals && sell && !isNaN(slow)) {
        s.markers.push({
          id: "shape1",
          time,
          position: "atPriceTop",
          price: slow * 1.005,
          shape: "labelDown",
          color: RED,
          text: "Sell",
          textColor: WHITE,
          size: "tiny"
        });
      }
      const up50 = f > 50 && f1 <= 50;
      const down50 = f < 50 && f1 >= 50;
      const fl = s.flags;
      fl[0][i] = buy || sell;
      fl[1][i] = buy;
      fl[2][i] = sell;
      fl[3][i] = up50;
      fl[4][i] = down50;
      for (let k = 0; k < 5; k++)
        if (fl[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plots[0].slice(), "plot1": s.plots[1].slice(), "plot2": s.plots[2].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "UpTrend Highligter", color: greenFill }, colors: s.upFillColors.slice() },
          { plot1: "plot0", plot2: "plot1", options: { title: "DownTrend Highligter", color: redFill }, colors: s.downFillColors.slice() }
        ],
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
var alertConditions = [
  { id: "alert0", title: "Cross Alert", message: "QQE Crossing Signal!" },
  { id: "alert1", title: "Crossover Alarm", message: "QQE BUY SIGNAL!" },
  { id: "alert2", title: "Crossunder Alarm", message: "QQE SELL SIGNAL!" },
  { id: "alert3", title: "Cross 50 Up Alert", message: "QQE FAST Crossing 50 UP!" },
  { id: "alert4", title: "Cross 50 Down Alert", message: "QQE FAST Crossing 50 DOWN!" }
];
var QQE = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  QQE,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
