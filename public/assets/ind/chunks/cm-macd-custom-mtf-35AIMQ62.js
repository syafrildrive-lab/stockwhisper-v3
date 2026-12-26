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

// src/community/cm-macd-custom-mtf.ts
import {
  ta,
  taStep,
  Series,
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  useCurrentRes: true,
  resCustom: "60",
  showMacd: true,
  showDots: true,
  showHistogram: true,
  macdColorChange: true,
  histColorChange: true,
  fastLength: 12,
  slowLength: 26,
  signalLength: 9
};
var inputConfig = [
  { id: "useCurrentRes", type: "bool", title: "Use Current Chart Resolution?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe? Uncheck Box Above", defval: "60" },
  { id: "showMacd", type: "bool", title: "Show MacD & Signal Line? Also Turn Off Dots Below", defval: true },
  { id: "showDots", type: "bool", title: "Show Dots When MacD Crosses Signal Line?", defval: true },
  { id: "showHistogram", type: "bool", title: "Show Histogram?", defval: true },
  { id: "macdColorChange", type: "bool", title: "Change MacD Line Color-Signal Line Cross?", defval: true },
  { id: "histColorChange", type: "bool", title: "MacD Histogram 4 Colors?", defval: true },
  { id: "fastLength", type: "int", title: "fastLength", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "slowLength", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "signalLength", defval: 9, min: 1 }
];
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1("#00FF00");
var RED = V1("#FF0000");
var YELLOW = V1("#FFFF00");
var AQUA = V1("#00FFFF");
var BLUE = V1("#0000FF");
var MAROON = V1("#800000");
var GRAY = V1("#808080");
var plotConfig = [
  { id: "plot0", title: "MACD", color: LIME, lineWidth: 4 },
  { id: "plot1", title: "Signal Line", color: YELLOW, lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: AQUA, lineWidth: 4, style: "histogram" },
  { id: "plot3", title: "Cross", color: LIME, lineWidth: 4, style: "circles" }
];
var hlineConfig = [
  { id: "hline_0", price: 0, color: "#FFFFFF", linestyle: "solid", linewidth: 2, title: "0 Line" }
];
var metadata = {
  title: "CM_MacD_Ult_MTF",
  shortTitle: "CM_Ult_MacD_MTF",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, [], true, false) };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    // another timeframe: every chart bar of a period shows the value of the period at its end (from the later bars)
    fullRunReason: () => cfg.useCurrentRes ? null : "another timeframe, calculated on the whole bar set",
    init(bars, chart) {
      let pre = null;
      if (!cfg.useCurrentRes) {
        const A = (s2) => s2.toArray().map((v) => v ?? NaN);
        const { htf, toChart } = timeframeBars(bars, cfg.resCustom, chart);
        const source = Series.fromArray(htf, htf.map((b) => b.close));
        const fastMA = A(ta.ema(source, cfg.fastLength));
        const slowMA = A(ta.ema(source, cfg.slowLength));
        const macd = fastMA.map((v, i) => v - slowMA[i]);
        const signal = A(ta.sma(Series.fromArray(htf, macd), cfg.signalLength));
        const hist = macd.map((v, i) => v - signal[i]);
        pre = { macd: toChart(macd), signal: toChart(signal), hist: toChart(hist) };
      }
      const fast = pre ? null : taStep.ema(cfg.fastLength);
      const slow = pre ? null : taStep.ema(cfg.slowLength);
      const sig = pre ? null : new WindowSma(cfg.signalLength);
      const s = {
        fast,
        slow,
        sig,
        pre,
        cross: taStep.cross(),
        hist: [],
        plots: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...fast ? [fast, slow, sig] : [], s.cross];
      s.series = [s.hist, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      let outMacD;
      let outSignal;
      let h;
      if (s.pre) {
        outMacD = s.pre.macd[i];
        outSignal = s.pre.signal[i];
        h = s.pre.hist[i];
      } else {
        const c = bars[i].close;
        outMacD = s.fast.step(c) - s.slow.step(c);
        outSignal = s.sig.step(outMacD);
        h = outMacD - outSignal;
      }
      s.hist[i] = h;
      const crossed = s.cross.step(outMacD, outSignal);
      const h1 = i > 0 ? s.hist[i - 1] : NaN;
      const histAIsUp = gt(h, h1) && gt(h, 0);
      const histAIsDown = lt(h, h1) && gt(h, 0);
      const histBIsDown = lt(h, h1) && le(h, 0);
      const histBIsUp = gt(h, h1) && le(h, 0);
      const macdIsAbove = ge(outMacD, outSignal);
      const plotColor = cfg.histColorChange ? histAIsUp ? AQUA : histAIsDown ? BLUE : histBIsDown ? RED : histBIsUp ? MAROON : YELLOW : GRAY;
      const macdColor = cfg.macdColorChange ? macdIsAbove ? LIME : RED : RED;
      const signalColor = cfg.macdColorChange ? YELLOW : LIME;
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.showMacd && truthy(outMacD) ? outMacD : NaN, color: macdColor };
      p[1][i] = { time: t, value: cfg.showMacd && truthy(outSignal) ? outSignal : NaN, color: signalColor };
      p[2][i] = { time: t, value: cfg.showHistogram && truthy(h) ? h : NaN, color: plotColor };
      p[3][i] = { time: t, value: cfg.showDots && crossed ? outSignal : NaN, color: macdColor };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        hlines: [{ value: 0, options: { title: "0 Line", color: "#FFFFFF", linestyle: "solid", linewidth: 2 } }]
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
var CmMacdCustomMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  CmMacdCustomMtf,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
