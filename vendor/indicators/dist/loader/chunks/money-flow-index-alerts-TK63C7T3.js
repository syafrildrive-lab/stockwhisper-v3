import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/money-flow-index-alerts.ts
import {
  ta,
  Series,
  color,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  length: 14,
  os: 20,
  ob: 80,
  currentRes: true,
  customRes: "240"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14 },
  { id: "os", type: "int", title: "Oversold", defval: 20 },
  { id: "ob", type: "int", title: "Overbought", defval: 80 },
  { id: "currentRes", type: "bool", title: "Use Current Chart Resolution?", defval: true },
  { id: "customRes", type: "string", title: "Custom Timeframe? Uncheck Box Above (E.g. 1M, 5D, 240 = 4Hours)", defval: "240" }
];
var PLOT = (hex) => String(color.new(hex, 35));
var BLACK = PLOT("#000000");
var GREEN = PLOT("#008000");
var RED = PLOT("#FF0000");
var FILL = (hex) => String(color.new(hex, 90));
var HLINE = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLACK, lineWidth: 2 },
  { id: "plot1", title: "Oversold/Overbought Cross", color: RED, lineWidth: 6, style: "circles" }
];
var hlineConfig = [
  { id: "hline_0", price: 80, title: "Overbought", color: HLINE, linestyle: "dashed" },
  { id: "hline_1", price: 20, title: "Oversold", color: HLINE, linestyle: "dashed" },
  { id: "hline_2", price: 40, title: "Bears", color: HLINE, linestyle: "dashed" },
  { id: "hline_3", price: 60, title: "Bulls", color: HLINE, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_0", plot1: "hline_3", plot2: "hline_0", color: FILL("#008000"), title: "Uptrend" },
  { id: "fill_1", plot1: "hline_2", plot2: "hline_1", color: FILL("#FF0000"), title: "Downtrend" },
  { id: "fill_2", plot1: "hline_2", plot2: "hline_3", color: FILL("#808080"), title: "Transition Zone" }
];
var metadata = {
  title: "Money Flow Index MTF + Alerts",
  shortTitle: "Money Flow Index MTF + Alerts",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Money Flow Index + Alerts: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function otherTimeframeIndex(bars, cfg, chart) {
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const { htf, latest } = timeframeBars(bars, cfg.customRes, chart);
  const hlc3 = htf.map((b) => (b.high + b.low + b.close) / 3);
  const positive = hlc3.map((v, i) => i > 0 && gt(v, hlc3[i - 1]) ? v * (htf[i].volume ?? NaN) : 0);
  const negative = hlc3.map((v, i) => i > 0 && lt(v, hlc3[i - 1]) ? v * (htf[i].volume ?? NaN) : 0);
  const posAvg = A(ta.sma(Series.fromArray(htf, positive), cfg.length));
  const negAvg = A(ta.sma(Series.fromArray(htf, negative), cfg.length));
  const index = posAvg.map((p, i) => 100 - 100 / (1 + p / negAvg[i]));
  return latest.map((g) => g >= 0 ? index[g] : NaN);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let other = false;
  return {
    key(bars, chart) {
      if (cfg.currentRes) {
        other = false;
        return "";
      }
      const tf = cfg.customRes;
      const chartTf = chartTimeframe(bars, chart);
      other = !(tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf));
      return chartTf;
    },
    fullRunReason: () => other ? "another timeframe, calculated on the whole bar set" : null,
    init(bars, chart) {
      const pre = other ? otherTimeframeIndex(bars, cfg, chart) : null;
      const pos = pre ? null : new WindowSma(cfg.length);
      const neg = pre ? null : new WindowSma(cfg.length);
      const s = {
        pre,
        pos,
        neg,
        hlc3: [],
        mfi: [],
        plot0: [],
        plot1: [],
        steps: pos && neg ? [pos, neg] : [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hlc3, s.mfi, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let m;
      if (s.pre) {
        m = s.pre[i];
      } else {
        const v2 = (b.high + b.low + b.close) / 3;
        s.hlc3[i] = v2;
        const p = i > 0 ? s.hlc3[i - 1] : NaN;
        const positive = i > 0 && gt(v2, p) ? v2 * (b.volume ?? NaN) : 0;
        const negative = i > 0 && lt(v2, p) ? v2 * (b.volume ?? NaN) : 0;
        const posAvg = s.pos.step(positive);
        const negAvg = s.neg.step(negative);
        m = 100 - 100 / (1 + posAvg / negAvg);
      }
      s.mfi[i] = m;
      const v = Number.isFinite(m) ? m : NaN;
      const prev = i > 0 && Number.isFinite(s.mfi[i - 1]) ? s.mfi[i - 1] : NaN;
      const oversold = gt(prev, cfg.os) && lt(v, cfg.os);
      const overbought = lt(prev, cfg.ob) && gt(v, cfg.ob);
      s.plot0[i] = { time: b.time, value: v };
      s.plot1[i] = { time: b.time, value: oversold || overbought ? v : NaN, color: oversold ? GREEN : RED };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 80, options: { title: "Overbought", color: HLINE, linestyle: "dashed" } },
          { value: 20, options: { title: "Oversold", color: HLINE, linestyle: "dashed" } },
          { value: 40, options: { title: "Bears", color: HLINE, linestyle: "dashed" } },
          { value: 60, options: { title: "Bulls", color: HLINE, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_3", plot2: "hline_0", options: { title: "Uptrend", color: FILL("#008000") } },
          { plot1: "hline_2", plot2: "hline_1", options: { title: "Downtrend", color: FILL("#FF0000") } },
          { plot1: "hline_2", plot2: "hline_3", options: { title: "Transition Zone", color: FILL("#808080") } }
        ]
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
var MoneyFlowIndexAlerts = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig };
export {
  MoneyFlowIndexAlerts,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
