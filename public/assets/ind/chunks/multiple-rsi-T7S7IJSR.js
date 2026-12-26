import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/multiple-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastRSILength: 8,
  mediumRSILength: 12,
  slowRSILength: 16,
  overBoughtLevel: 70,
  overSoldLevel: 30,
  darkTheme: true
};
var inputConfig = [
  { id: "fastRSILength", type: "int", title: "Fast RSI", defval: 8 },
  { id: "mediumRSILength", type: "int", title: "Medium RSI", defval: 12 },
  { id: "slowRSILength", type: "int", title: "Slow RSI", defval: 16 },
  { id: "overBoughtLevel", type: "int", title: "Default Overbought level", defval: 70 },
  { id: "overSoldLevel", type: "int", title: "Default Oversold level", defval: 30 },
  { id: "darkTheme", type: "bool", title: "Is Dark Theme", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Fast RSI", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Midum RSI", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "Slow RSI", color: color.aqua, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_ob", price: 70, title: "Overbought Level", color: color.gray, linestyle: "dotted" },
  { id: "hline_mid", price: 50, title: "Middle Level", color: color.gray, linestyle: "dotted" },
  { id: "hline_os", price: 30, title: "Oversold Level", color: color.gray, linestyle: "dotted" }
];
var FILL_COLOR = String(color.new("#cc8cb3", 90));
var fillConfig = [
  { id: "fill_low", plot1: "hline_os", plot2: "hline_mid", color: FILL_COLOR, title: "Hlines Background" },
  { id: "fill_high", plot1: "hline_mid", plot2: "hline_ob", color: FILL_COLOR, title: "Hlines Background" }
];
var metadata = {
  title: "Multiple RSI",
  shortTitle: "MultiRSI",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsiFast = taStep.rsi(cfg.fastRSILength);
      const rsiMedium = taStep.rsi(cfg.mediumRSILength);
      const rsiSlow = taStep.rsi(cfg.slowRSILength);
      const st = {
        rsiFast,
        rsiMedium,
        rsiSlow,
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        steps: [rsiFast, rsiMedium, rsiSlow],
        vars: { prevMedium: NaN, prevSlow: NaN },
        lists: [],
        series: []
      };
      st.lists = [st.markers];
      st.series = [st.plot0, st.plot1, st.plot2];
      return st;
    },
    bar(st, i, bars) {
      const v = st.vars;
      const close = bars[i].close;
      const f = st.rsiFast.step(close);
      const m = st.rsiMedium.step(close);
      const s = st.rsiSlow.step(close);
      const fastUp = ge(f, m);
      const mediumUp = ge(m, s);
      const slowUp = ge(f, m) && ge(m, s) && ge(f, s);
      const t = bars[i].time;
      st.plot0[i] = { time: t, value: f, color: fastUp ? color.green : color.yellow };
      st.plot1[i] = { time: t, value: m, color: mediumUp ? color.blue : color.orange };
      st.plot2[i] = { time: t, value: s, color: slowUp ? color.aqua : color.red };
      if (!isNaN(m) && !isNaN(s)) {
        const crossedOver = m > s && v.prevMedium <= v.prevSlow;
        const crossedUnder = m < s && v.prevMedium >= v.prevSlow;
        if (crossedOver)
          st.markers.push({ time: t, position: "bottom", shape: "triangleUp", color: color.fuchsia, size: "tiny" });
        if (crossedUnder)
          st.markers.push({ time: t, position: "bottom", shape: "triangleDown", color: color.red, size: "tiny" });
        v.prevMedium = m;
        v.prevSlow = s;
      }
    },
    result(st) {
      const hlineColor = cfg.darkTheme ? color.gray : color.black;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: st.plot0.slice(), plot1: st.plot1.slice(), plot2: st.plot2.slice() },
        hlines: [
          { value: cfg.overBoughtLevel, options: { title: "Overbought Level", color: hlineColor, linestyle: "dotted" } },
          { value: 50, options: { title: "Middle Level", color: hlineColor, linestyle: "dotted" } },
          { value: cfg.overSoldLevel, options: { title: "Oversold Level", color: hlineColor, linestyle: "dotted" } }
        ],
        fills: [
          { plot1: "hline_os", plot2: "hline_mid", options: { title: "Hlines Background", color: FILL_COLOR } },
          { plot1: "hline_mid", plot2: "hline_ob", options: { title: "Hlines Background", color: FILL_COLOR } }
        ],
        markers: st.markers.slice()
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
var MultipleRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  MultipleRsi,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
