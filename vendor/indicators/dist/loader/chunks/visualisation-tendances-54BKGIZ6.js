import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/visualisation-tendances.ts
import {
  taStep,
  color
} from "oakscriptjs";
var TREND = "visualisation tendance";
var BB = "Bandes Bollinger";
var defaultInputs = {
  showTrend: false,
  showBollinger: false,
  src: "close",
  emaLength: 14,
  offset: 3,
  colorAbove: "rgba(76, 175, 80, 0.7)",
  colorBelow: "rgba(242, 54, 69, 0.7)",
  bbLength: 20,
  mult: 2
};
var inputConfig = [
  { id: "showTrend", type: "bool", title: "Montrer visualisation tendance", defval: false },
  { id: "showBollinger", type: "bool", title: "Bandes_Bollinger", defval: false },
  { id: "src", type: "source", title: "Prix", defval: "close" },
  { id: "emaLength", type: "int", title: "Moyenne expo Base", defval: 14, min: 1, group: TREND },
  { id: "offset", type: "int", title: "d\xE9calage", defval: 3, min: 0, max: 50, group: TREND },
  { id: "colorAbove", type: "color", title: "Tendance haussi\xE8re", defval: "rgba(76, 175, 80, 0.7)", group: TREND },
  { id: "colorBelow", type: "color", title: "Tendance baissi\xE8re", defval: "rgba(242, 54, 69, 0.7)", group: TREND },
  { id: "bbLength", type: "int", title: "periode", defval: 20, min: 1, group: BB },
  { id: "mult", type: "float", title: "Ecart type", defval: 2, min: 1e-3, max: 50, group: BB }
];
var EMA_COLOR = "rgb(19, 44, 184)";
var BB_COLOR = "#2708ad";
var plotConfig = [
  { id: "plot0", title: "Moyenne_d\xE9calee", color: EMA_COLOR, lineWidth: 2 },
  { id: "plot1", title: "lissage_prix", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "Bollinger_sup\xE9rieur", color: BB_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Bollinger_inf\xE9rieur", color: BB_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Visualisation tendances",
  shortTitle: "Visu Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const emaCol = cfg.showTrend ? EMA_COLOR : "transparent";
  const smaCol = cfg.showTrend ? color.blue : "transparent";
  const bbCol = cfg.showBollinger ? BB_COLOR : "transparent";
  const offset = cfg.offset;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ema: taStep.ema(cfg.emaLength),
        sma3: new WindowSma(3),
        basis: new WindowSma(cfg.bbLength),
        sd: new WindowStdev(cfg.bbLength),
        emaArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        trendFill: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ema, s.sma3, s.basis, s.sd];
      s.series = [s.emaArr, s.plot0, s.plot1, s.plot2, s.plot3, s.trendFill];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ema = s.ema.step(value(b));
      const sma3 = s.sma3.step(b.close);
      const basis = s.basis.step(b.close);
      const sd = s.sd.step(b.close);
      s.emaArr[i] = ema;
      if (i >= offset)
        s.plot0[i - offset] = { time, value: s.emaArr[i - offset], color: emaCol };
      s.plot1[i] = { time, value: sma3, color: smaCol };
      s.plot2[i] = { time, value: basis + cfg.mult * sd, color: bbCol };
      s.plot3[i] = { time, value: basis - cfg.mult * sd, color: bbCol };
      s.trendFill[i] = cfg.showTrend ? gt(ema, sma3) ? cfg.colorBelow : cfg.colorAbove : "transparent";
    },
    result(s, bars) {
      const n = bars.length;
      const plot0 = s.plot0.slice(0, Math.max(0, n - offset));
      if (n > 0) {
        const interval = barInterval(bars);
        for (let i = Math.max(0, n - offset); i < n; i++) {
          plot0.push({ time: barTime(bars, i + offset, interval), value: s.emaArr[i], color: emaCol });
        }
      }
      const bbFillColor = cfg.showBollinger ? String(color.rgb(33, 149, 243, 91)) : "transparent";
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.trendFill.slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Background" }, colors: new Array(n).fill(bbFillColor) }
        ]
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
var VisualisationTendances = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VisualisationTendances,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
