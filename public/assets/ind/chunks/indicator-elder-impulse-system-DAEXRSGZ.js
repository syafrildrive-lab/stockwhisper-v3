import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/indicator-elder-impulse-system.ts
import {
  taStep,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  useCustomResolution: false,
  customResolution: "D",
  showColorBars: false,
  lengthEMA: 13,
  fastLength: 12,
  slowLength: 26,
  signalLength: 9
};
var inputConfig = [
  { id: "useCustomResolution", type: "bool", title: "useCustomResolution", defval: false },
  { id: "customResolution", type: "timeframe", title: "customResolution", defval: "D" },
  { id: "showColorBars", type: "bool", title: "showColorBars", defval: false },
  { id: "lengthEMA", type: "int", title: "lengthEMA", defval: 13 },
  { id: "fastLength", type: "int", title: "fastLength", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "slowLength", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "signalLength", defval: 9, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Elder Impulse System [LazyBear]",
  shortTitle: "EIS_LB",
  overlay: false
};
var GREEN = "#008000";
var RED = "#FF0000";
var BLUE = "#0000FF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function securityClose(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return bars.map((b) => b.close);
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return mapToChart(htf.map((b) => b.close), group, [], true, false);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    // every chart bar of a period gets the close of the whole period: a new bar changes the earlier bars of its period
    fullRunReason: () => cfg.useCustomResolution ? "close of the custom resolution period on every bar" : null,
    init(bars, chart) {
      const source = cfg.useCustomResolution ? securityClose(bars, cfg.customResolution, chart) : null;
      const ema = taStep.ema(cfg.lengthEMA);
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowLength);
      const signal = new WindowSma(cfg.signalLength);
      const s = {
        source,
        ema,
        fast,
        slow,
        signal,
        emaSeries: [],
        hist: [],
        bgColors: [],
        barColors: [],
        steps: [ema, fast, slow, signal],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.barColors];
      s.series = [s.emaSeries, s.hist];
      return s;
    },
    bar(s, i, bars) {
      const src = s.source ? s.source[i] ?? NaN : bars[i].close;
      const emaSeries = s.ema.step(src) ?? NaN;
      const macd = (s.fast.step(src) ?? NaN) - (s.slow.step(src) ?? NaN);
      const signal = s.signal.step(macd) ?? NaN;
      const hist = macd - signal;
      s.emaSeries[i] = emaSeries;
      s.hist[i] = hist;
      const e1 = i > 0 ? s.emaSeries[i - 1] : NaN;
      const h1 = i > 0 ? s.hist[i - 1] : NaN;
      const gF = gt(emaSeries, e1) && gt(hist, h1);
      const rF = lt(emaSeries, e1) && lt(hist, h1);
      const c = gF ? GREEN : rF ? RED : BLUE;
      s.bgColors.push({ time: bars[i].time, color: c });
      if (cfg.showColorBars)
        s.barColors.push({ time: bars[i].time, color: c });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        bgColors: s.bgColors.slice(),
        barColors: s.barColors.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var IndicatorElderImpulseSystem = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IndicatorElderImpulseSystem,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
