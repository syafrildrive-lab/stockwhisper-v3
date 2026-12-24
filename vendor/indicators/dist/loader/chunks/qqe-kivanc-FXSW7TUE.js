import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/qqe-kivanc.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 14,
  SSF: 5,
  showsignals: true,
  highlighting: true
};
var inputConfig = [
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "length", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "SSF", type: "int", title: "SF RSI SMoothing Factor", defval: 5, min: 1 },
  { id: "showsignals", type: "bool", title: "Show Crossing Signals?", defval: true },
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
  { id: "plot2", title: "Mid Line", color: GRAY, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Quantitative Qualitative Estimation",
  shortTitle: "QQE",
  overlay: false,
  precision: 4
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v) => isNaN(v) ? 0 : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const wwalpha = 1 / cfg.length;
  const greenFill = String(color.new(GREEN, 90));
  const redFill = String(color.new(RED, 90));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.length);
      const ema = taStep.ema(cfg.SSF);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        rsi,
        ema,
        over,
        under,
        fast: [],
        slow: [],
        plot0: [],
        plot1: [],
        plot2: [],
        longFill: [],
        shortFill: [],
        markers: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [rsi, ema, over, under],
        vars: { wwma: NaN, atrRsi: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.fast, s.slow, s.plot0, s.plot1, s.plot2, s.longFill, s.shortFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const f = s.ema.step(s.rsi.step(value(bars[i])));
      s.fast[i] = f;
      const f1 = i > 0 ? s.fast[i - 1] : NaN;
      const tr = Math.abs(f - f1);
      v.wwma = wwalpha * tr + (1 - wwalpha) * nz(v.wwma);
      v.atrRsi = wwalpha * v.wwma + (1 - wwalpha) * nz(v.atrRsi);
      const qup = f + v.atrRsi * 4.236;
      const qdn = f - v.atrRsi * 4.236;
      const s1 = nz(i > 0 ? s.slow[i - 1] : NaN);
      const sl = lt(qup, s1) ? qup : gt(f, s1) && lt(f1, s1) ? qdn : gt(qdn, s1) ? qdn : lt(f, s1) && gt(f1, s1) ? qup : s1;
      s.slow[i] = sl;
      const buy = s.over.step(f, sl);
      const sell = s.under.step(f, sl);
      s.plot0[i] = { time, value: f };
      s.plot1[i] = { time, value: sl };
      s.plot2[i] = { time, value: 50 };
      s.longFill[i] = cfg.highlighting && gt(f, sl) ? greenFill : "transparent";
      s.shortFill[i] = cfg.highlighting && lt(f, sl) ? redFill : "transparent";
      if (cfg.showsignals && buy && !isNaN(sl)) {
        s.markers.push({
          time,
          position: "atPriceBottom",
          price: sl * 0.995,
          shape: "labelUp",
          color: GREEN,
          text: "Buy",
          textColor: WHITE,
          size: "tiny"
        });
      }
      if (cfg.showsignals && sell && !isNaN(sl)) {
        s.markers.push({
          time,
          position: "atPriceTop",
          price: sl * 1.005,
          shape: "labelDown",
          color: RED,
          text: "Sell",
          textColor: WHITE,
          size: "tiny"
        });
      }
      const flags = [!!buy || !!sell, !!buy, !!sell, f > 50 && f1 <= 50, f < 50 && f1 >= 50];
      flags.forEach((x, k) => {
        s.flags[k][i] = x;
        if (x)
          s.times[k].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "UpTrend Highligter" }, colors: s.longFill.slice() },
          { plot1: "plot0", plot2: "plot1", options: { title: "DownTrend Highligter" }, colors: s.shortFill.slice() }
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
var QqeKivanc = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  QqeKivanc,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
