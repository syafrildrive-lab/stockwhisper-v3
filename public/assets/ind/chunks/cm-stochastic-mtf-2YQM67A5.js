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

// src/community/cm-stochastic-mtf.ts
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
  smoothK: 3,
  smoothD: 3,
  upLine: 80,
  lowLine: 20,
  sml: true,
  sbh: false,
  sch: true,
  sl: true,
  sac: false,
  sacl: false,
  useCurrentRes: true,
  resCustom: "60",
  ssStoch: false,
  resCustom2: "D",
  useCurrentRes2: false,
  len2: 14,
  smoothK2: 3,
  smoothD2: 3
};
var inputConfig = [
  { id: "len", type: "int", title: "Length for Main Stochastic", defval: 14, min: 1 },
  { id: "smoothK", type: "int", title: "SmoothK for Main Stochastic", defval: 3, min: 1 },
  { id: "smoothD", type: "int", title: "SmoothD for Main Stochastic", defval: 3, min: 1 },
  { id: "upLine", type: "int", title: "Upper Line Value?", defval: 80, min: 50, max: 90 },
  { id: "lowLine", type: "int", title: "Lower Line Value?", defval: 20, min: 10, max: 50 },
  { id: "sml", type: "bool", title: "Show Mid Line?", defval: true },
  { id: "sbh", type: "bool", title: "Show Back Ground Highlights When Stoch is Above/Below High/Low Lines?", defval: false },
  { id: "sch", type: "bool", title: "Show Back Ground Highlights When Stoch Cross - Strict Criteria - K Greater/LesThan High/Low Line - Crosses D ?", defval: true },
  { id: "sl", type: "bool", title: "Show 'B' and 'S' Letters When Stoch Crosses High/Low Line & D?", defval: true },
  { id: "sac", type: "bool", title: "Show Back Ground Highlights When Stoch Cross - Any Cross?", defval: false },
  { id: "sacl", type: "bool", title: "Show 'B' and 'S' Letters When Stoch Crosses - Any Cross?", defval: false },
  { id: "useCurrentRes", type: "bool", title: "Use Current Chart Resolution?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe? Uncheck Box Above", defval: "60" },
  { id: "ssStoch", type: "bool", title: "Show 2nd Stoch?", defval: false },
  { id: "resCustom2", type: "timeframe", title: "Use 2nd Stoch? Check Box Above", defval: "D" },
  { id: "useCurrentRes2", type: "bool", title: "Use 2nd Stoch Plot On Samet Timeframe?", defval: false },
  { id: "len2", type: "int", title: "2nd Stoch Length", defval: 14, min: 1 },
  { id: "smoothK2", type: "int", title: "SmoothK for 2nd Stoch", defval: 3, min: 1 },
  { id: "smoothD2", type: "int", title: "SmoothD for 2nd Stoch", defval: 3, min: 1 }
];
var LIME_HEX = "#00FF00";
var RED_HEX = "#FF0000";
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1(LIME_HEX);
var RED = V1(RED_HEX);
var plotConfig = [
  { id: "plot0", title: "Stoch K", color: LIME, lineWidth: 3 },
  { id: "plot1", title: "Stoch D", color: RED, lineWidth: 3 },
  { id: "plot2", title: "2nd Stoch K - Different TimeFrame", color: V1("#FF7F00"), lineWidth: 3 },
  { id: "plot3", title: "2nd Stoch D - Different TimeFrame", color: V1("#FFFF00"), lineWidth: 3 },
  { id: "plot4", title: "Upper Line", color: RED, lineWidth: 3 },
  { id: "plot5", title: "Lower Line", color: LIME, lineWidth: 3 },
  { id: "plot6", title: "Mid Line", color: V1("#808080"), lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "CM_Stochastic_MTF",
  shortTitle: "CM_Stoch_MTF",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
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
function stochastic(bars, tf, len, smoothK, smoothD, context) {
  const { htf, toChart } = timeframeBars(bars, tf, context);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (f) => Series.fromArray(htf, htf.map(f));
  const k = ta.sma(ta.stoch(S((b) => b.close), S((b) => b.high), S((b) => b.low), len), smoothK);
  const d = ta.sma(k, smoothD);
  return { k: toChart(A(k)), d: toChart(A(d)) };
}
var StochSteps = class {
  stoch;
  smaK;
  smaD;
  k = NaN;
  d = NaN;
  constructor(len, smoothK, smoothD) {
    this.stoch = taStep.stoch(len);
    this.smaK = new WindowSma(smoothK);
    this.smaD = new WindowSma(smoothD);
  }
  step(b) {
    this.k = this.smaK.step(this.stoch.step(b.close, b.high, b.low));
    this.d = this.smaD.step(this.k);
  }
  commit() {
    this.stoch.commit();
    this.smaK.commit();
    this.smaD.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { upLine, lowLine } = cfg;
  const secondOn = cfg.ssStoch;
  const red70 = String(color.new(RED_HEX, 70));
  const lime70 = String(color.new(LIME_HEX, 70));
  const red40 = String(color.new(RED_HEX, 40));
  const lime40 = String(color.new(LIME_HEX, 40));
  return {
    // another timeframe: every chart bar of a period shows the value at its end (earlier bars change)
    fullRunReason: () => !cfg.useCurrentRes || secondOn && !cfg.useCurrentRes2 ? "other timeframe" : null,
    init(bars, chart) {
      const pre = cfg.useCurrentRes ? null : stochastic(bars, cfg.resCustom, cfg.len, cfg.smoothK, cfg.smoothD, chart);
      const pre2 = secondOn && !cfg.useCurrentRes2 ? stochastic(bars, cfg.resCustom2, cfg.len2, cfg.smoothK2, cfg.smoothD2, chart) : null;
      const main = pre ? null : new StochSteps(cfg.len, cfg.smoothK, cfg.smoothD);
      const sec = secondOn && !pre2 ? new StochSteps(cfg.len2, cfg.smoothK2, cfg.smoothD2) : null;
      const s = {
        main,
        sec,
        pre,
        pre2,
        outK: [],
        outD: [],
        plots: [[], [], [], [], [], [], []],
        bgColors: [],
        markers: [],
        steps: [...main ? [main] : [], ...sec ? [sec] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers];
      s.series = [s.outK, s.outD, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      let k;
      let d;
      if (s.main) {
        s.main.step(bars[i]);
        k = s.main.k;
        d = s.main.d;
      } else {
        k = s.pre.k[i];
        d = s.pre.d[i];
      }
      s.outK[i] = k;
      s.outD[i] = d;
      let k2 = NaN;
      let d2 = NaN;
      if (s.sec) {
        s.sec.step(bars[i]);
        k2 = s.sec.k;
        d2 = s.sec.d;
      } else if (s.pre2) {
        k2 = s.pre2.k[i];
        d2 = s.pre2.d[i];
      }
      const k1 = i > 0 ? s.outK[i - 1] : NaN;
      const d1 = i > 0 ? s.outD[i - 1] : NaN;
      const aboveLine = gt(k, upLine);
      const belowLine = lt(k, lowLine);
      const crossUp = lt(k1, d1) && lt(k1, lowLine) && gt(k, d);
      const crossDn = gt(k1, d1) && gt(k1, upLine) && lt(k, d);
      const crossUpAll = lt(k1, d1) && gt(k, d);
      const crossDownAll = gt(k1, d1) && lt(k, d);
      const bg = s.bgColors;
      if (cfg.sbh && aboveLine)
        bg.push({ id: "bgcolor0", time, color: red70 });
      if (cfg.sbh && belowLine)
        bg.push({ id: "bgcolor1", time, color: lime70 });
      if (cfg.sch && crossUp)
        bg.push({ id: "bgcolor2", time, color: lime40 });
      if (cfg.sch && crossDn)
        bg.push({ id: "bgcolor3", time, color: red40 });
      if (cfg.sac && crossUpAll)
        bg.push({ id: "bgcolor4", time, color: lime40 });
      if (cfg.sac && crossDownAll)
        bg.push({ id: "bgcolor5", time, color: red40 });
      const p = s.plots;
      p[0][i] = { time, value: k };
      p[1][i] = { time, value: d };
      p[2][i] = { time, value: secondOn && truthy(k2) ? k2 : NaN };
      p[3][i] = { time, value: secondOn && truthy(d2) ? d2 : NaN };
      p[4][i] = { time, value: upLine };
      p[5][i] = { time, value: lowLine };
      p[6][i] = { time, value: cfg.sml ? 50 : NaN };
      const m = s.markers;
      if (cfg.sl && crossUp)
        m.push({ id: "char0", time, position: "bottom", shape: "circle", color: "transparent", text: "B", textColor: LIME_HEX });
      if (cfg.sl && crossDn)
        m.push({ id: "char1", time, position: "top", shape: "circle", color: "transparent", text: "S", textColor: RED_HEX });
      if (cfg.sacl && crossUpAll)
        m.push({ id: "char2", time, position: "bottom", shape: "circle", color: "transparent", text: "B", textColor: LIME_HEX });
      if (cfg.sacl && crossDownAll)
        m.push({ id: "char3", time, position: "top", shape: "circle", color: "transparent", text: "S", textColor: RED_HEX });
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        // fill(p1, p2, color = silver, transp = 70)
        fills: [{ plot1: "plot4", plot2: "plot5", options: { color: String(color.new("#C0C0C0", 70)) } }],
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
var CmStochasticMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmStochasticMtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
