import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-ultimate-rsi-mtf.ts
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
  len: 14,
  upLine: 70,
  lowLine: 30,
  sml: true,
  sbh: true,
  sch: true,
  sl: true,
  useCurrentRes: true,
  resCustom: "60",
  ssRSI: false,
  resCustom2: "D",
  useCurrentRes2: false,
  len2: 14
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "upLine", type: "int", title: "Upper Line Value?", defval: 70, min: 50, max: 90 },
  { id: "lowLine", type: "int", title: "Lower Line Value?", defval: 30, min: 10, max: 50 },
  { id: "sml", type: "bool", title: "Show Mid Line?", defval: true },
  { id: "sbh", type: "bool", title: "Show Back Ground Highlights When RSI is Above/Below High/Low Lines?", defval: true },
  { id: "sch", type: "bool", title: "Show Back Ground Highlights When RSI Cross?", defval: true },
  { id: "sl", type: "bool", title: "Show 'B' and 'S' Letters When RSI Crosses High/Low Line?", defval: true },
  { id: "useCurrentRes", type: "bool", title: "Use Current Chart Resolution?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe? Uncheck Box Above", defval: "60" },
  { id: "ssRSI", type: "bool", title: "Show 2nd RSI?", defval: false },
  { id: "resCustom2", type: "timeframe", title: "Use 2nd RSI? Check Box Above", defval: "D" },
  { id: "useCurrentRes2", type: "bool", title: "Use 2nd RSI Plot On Samet Timeframe?", defval: false },
  { id: "len2", type: "int", title: "2nd RSI Length", defval: 14, min: 1 }
];
var LIME_HEX = "#00FF00";
var RED_HEX = "#FF0000";
var GREEN_HEX = "#008000";
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1(LIME_HEX);
var RED = V1(RED_HEX);
var plotConfig = [
  { id: "plot0", title: "RSI", color: V1("#00FFFF"), lineWidth: 3 },
  { id: "plot1", title: "2nd RSI - Different Time Frame?", color: V1("#FF7F00"), lineWidth: 4, style: "linebr" },
  { id: "plot2", title: "Upper Line", color: RED, lineWidth: 3 },
  { id: "plot3", title: "Lower Line", color: LIME, lineWidth: 3 },
  { id: "plot4", title: "Mid Line", color: V1("#808080"), lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "CM_Ultimate RSI MTF",
  shortTitle: "CM_Ult_RSI_MTF",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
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
function rsiOf(bars, tf, len, context) {
  const { htf, toChart } = timeframeBars(bars, tf, context);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const change = htf.map((b, i) => i > 0 ? b.close - htf[i - 1].close : NaN);
  const up = A(ta.rma(Series.fromArray(htf, change.map((c) => isNaN(c) ? NaN : Math.max(c, 0))), len));
  const down = A(ta.rma(Series.fromArray(htf, change.map((c) => isNaN(c) ? NaN : -Math.min(c, 0))), len));
  return toChart(up.map((u, i) => eq(down[i], 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / down[i])));
}
var ChartRsi = class {
  up;
  down;
  prev = NaN;
  pending = NaN;
  constructor(len) {
    this.up = taStep.rma(len);
    this.down = taStep.rma(len);
  }
  step(i, close) {
    this.pending = close;
    const c = i > 0 ? close - this.prev : NaN;
    const u = this.up.step(isNaN(c) ? NaN : Math.max(c, 0)) ?? NaN;
    const d = this.down.step(isNaN(c) ? NaN : -Math.min(c, 0)) ?? NaN;
    return eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
  }
  commit() {
    this.prev = this.pending;
    this.up.commit();
    this.down.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { upLine, lowLine } = cfg;
  const red70 = String(color.new(RED_HEX, 70));
  const green70 = String(color.new(GREEN_HEX, 70));
  const red40 = String(color.new(RED_HEX, 40));
  const lime40 = String(color.new(LIME_HEX, 40));
  const res = cfg.useCurrentRes ? "" : cfg.resCustom;
  const res2 = cfg.useCurrentRes2 ? "" : cfg.resCustom2;
  const otherTf = res.trim() !== "" || cfg.ssRSI && res2.trim() !== "";
  return {
    // every chart bar of a period shows the value of the period at its end: a later bar changes the earlier ones
    fullRunReason: () => otherTf ? "other timeframe (the bars of a period show its value at its end)" : null,
    init(bars, chart) {
      const ctx = Object.keys(chart).length > 0 ? chart : void 0;
      const rsi = res.trim() === "" ? new ChartRsi(cfg.len) : rsiOf(bars, res, cfg.len, ctx);
      const rsi2 = !cfg.ssRSI ? null : res2.trim() === "" ? new ChartRsi(cfg.len2) : rsiOf(bars, res2, cfg.len2, ctx);
      const s = {
        rsi,
        rsi2,
        outRSI: [],
        plots: [[], [], [], [], []],
        bgColors: [],
        markers: [],
        steps: [rsi, rsi2].filter((m) => m instanceof ChartRsi),
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers];
      s.series = [s.outRSI, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const { time, close } = bars[i];
      const rsi = s.rsi instanceof ChartRsi ? s.rsi.step(i, close) : s.rsi[i];
      const rsi2 = s.rsi2 === null ? NaN : s.rsi2 instanceof ChartRsi ? s.rsi2.step(i, close) : s.rsi2[i];
      s.outRSI[i] = rsi;
      const rsi1 = i > 0 ? s.outRSI[i - 1] : NaN;
      const aboveLine = gt(rsi, upLine);
      const belowLine = lt(rsi, lowLine);
      const crossUp = lt(rsi1, lowLine) && gt(rsi, lowLine);
      const crossDn = gt(rsi1, upLine) && lt(rsi, upLine);
      const bgColors = s.bgColors;
      if (cfg.sbh && aboveLine)
        bgColors.push({ time, color: red70 });
      if (cfg.sbh && belowLine)
        bgColors.push({ time, color: green70 });
      if (cfg.sch && crossUp)
        bgColors.push({ time, color: lime40 });
      if (cfg.sch && crossDn)
        bgColors.push({ time, color: red40 });
      const p = s.plots;
      p[0][i] = { time, value: rsi };
      p[1][i] = { time, value: s.rsi2 !== null && truthy(rsi2) ? rsi2 : NaN };
      p[2][i] = { time, value: upLine };
      p[3][i] = { time, value: lowLine };
      p[4][i] = { time, value: cfg.sml ? 50 : NaN };
      if (cfg.sl && crossUp)
        s.markers.push({ time, position: "bottom", shape: "circle", color: "transparent", text: "B", textColor: LIME_HEX });
      if (cfg.sl && crossDn)
        s.markers.push({ time, position: "top", shape: "circle", color: "transparent", text: "S", textColor: RED_HEX });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice(), plot4: s.plots[4].slice() },
        // fill(p1, p2, color = silver, transp = 70)
        fills: [{ plot1: "plot2", plot2: "plot3", options: { color: String(color.new("#C0C0C0", 70)) } }],
        bgColors: s.bgColors.slice(),
        markers: s.markers.slice()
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
var CmUltimateRsiMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmUltimateRsiMtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
