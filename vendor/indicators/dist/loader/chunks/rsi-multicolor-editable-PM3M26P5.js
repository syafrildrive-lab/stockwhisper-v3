import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-multicolor-editable.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 14,
  ob: 70,
  onl: 60,
  nt: 50,
  osdl: 40,
  os: 30
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "ob", type: "int", title: "Overbought", defval: 70 },
  { id: "onl", type: "int", title: "Overbought Noise Level", defval: 60 },
  { id: "nt", type: "int", title: "Neutral", defval: 50 },
  { id: "osdl", type: "int", title: "Oversold Noise Level", defval: 40 },
  { id: "os", type: "int", title: "Oversold", defval: 30 }
];
var RSI_COLOR = String(color.new("#000000", 0));
var LEVEL_COLOR = "#b2b5be";
var NOISE_FILL = String(color.new("#b2b5be", 90));
var NEUTRAL_FILL = String(color.new(color.white, 100));
var OB_FILL = String(color.new(color.red, 50));
var OS_FILL = String(color.new(color.green, 50));
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Overbought", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Oversold", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Noise Top", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Noise Bottom", color: "transparent", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_ob", price: 70, title: "Overbought", color: LEVEL_COLOR, linestyle: "dotted" },
  { id: "hline_onl", price: 60, title: "Overbought Noise Level", color: LEVEL_COLOR, linestyle: "dotted" },
  { id: "hline_nt", price: 50, title: "Neutral", color: color.black, linestyle: "dashed" },
  { id: "hline_osdl", price: 40, title: "Oversold Noise Level", color: LEVEL_COLOR, linestyle: "dotted" },
  { id: "hline_os", price: 30, title: "Oversold", color: LEVEL_COLOR, linestyle: "dotted" }
];
var fillConfig = [
  { id: "fill_ob_noise", plot1: "hline_ob", plot2: "hline_onl", color: NOISE_FILL, title: "Bg Overbought Noise Level" },
  { id: "fill_neutral_top", plot1: "hline_onl", plot2: "hline_nt", color: NEUTRAL_FILL, title: "Background Neutral Top" },
  { id: "fill_neutral_bottom", plot1: "hline_nt", plot2: "hline_osdl", color: NEUTRAL_FILL, title: "Background Neutral Bottom" },
  { id: "fill_os_noise", plot1: "hline_os", plot2: "hline_osdl", color: NOISE_FILL, title: "Bg Oversold Noise Level" }
];
var metadata = {
  title: "RSI Multicolor editable V2",
  shortTitle: "RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const over = (l, v, pv) => l > v && l <= pv;
  const under = (l, v, pv) => l < v && l >= pv;
  return {
    init() {
      const up = taStep.rma(cfg.len);
      const down = taStep.rma(cfg.len);
      const s = {
        up,
        down,
        rsi: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [up, down],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.rsi, s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ch = i > 0 ? b.close - bars[i - 1].close : NaN;
      const u = s.up.step(Math.max(ch, 0)) ?? NaN;
      const d = s.down.step(-Math.min(ch, 0)) ?? NaN;
      const v = d === 0 ? 100 : u === 0 ? 0 : 100 - 100 / (1 + u / d);
      s.rsi[i] = v;
      s.plot0[i] = { time, value: v, color: RSI_COLOR };
      s.plot1[i] = { time, value: cfg.ob };
      s.plot2[i] = { time, value: cfg.os };
      s.plot3[i] = { time, value: gt(v, cfg.ob) ? v : cfg.ob };
      s.plot4[i] = { time, value: lt(v, cfg.os) ? v : cfg.os };
      const pv = i > 0 ? s.rsi[i - 1] : NaN;
      const flags = [
        over(cfg.ob, v, pv),
        under(cfg.ob, v, pv),
        over(cfg.nt, v, pv) || under(cfg.nt, v, pv),
        over(cfg.os, v, pv),
        under(cfg.ob, v, pv)
      ];
      for (let k = 0; k < 5; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (c) => new Array(n).fill(c);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        hlines: [
          { value: cfg.ob, options: { title: "Overbought", color: LEVEL_COLOR, linestyle: "dotted" } },
          { value: cfg.onl, options: { title: "Overbought Noise Level", color: LEVEL_COLOR, linestyle: "dotted" } },
          { value: cfg.nt, options: { title: "Neutral", color: color.black, linestyle: "dashed" } },
          { value: cfg.osdl, options: { title: "Oversold Noise Level", color: LEVEL_COLOR, linestyle: "dotted" } },
          { value: cfg.os, options: { title: "Oversold", color: LEVEL_COLOR, linestyle: "dotted" } }
        ],
        fills: [
          { plot1: "hline_ob", plot2: "hline_onl", options: { title: "Bg Overbought Noise Level" }, colors: constant(NOISE_FILL) },
          { plot1: "hline_onl", plot2: "hline_nt", options: { title: "Background Neutral Top" }, colors: constant(NEUTRAL_FILL) },
          { plot1: "hline_nt", plot2: "hline_osdl", options: { title: "Background Neutral Bottom" }, colors: constant(NEUTRAL_FILL) },
          { plot1: "hline_os", plot2: "hline_osdl", options: { title: "Bg Oversold Noise Level" }, colors: constant(NOISE_FILL) },
          // fill(oblv, obl, color.new(color.red, 50)) / fill(osl, oslv, color.new(color.green, 50))
          { plot1: "plot3", plot2: "plot1", options: { title: "Overbought" }, colors: constant(OB_FILL) },
          { plot1: "plot2", plot2: "plot4", options: { title: "Oversold" }, colors: constant(OS_FILL) }
        ],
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
  { id: "alert0", title: "* Entry Into Overbought Area", message: "Entry Into Overbought Area!" },
  { id: "alert1", title: "* Exit From Overbought Area", message: "Exit From Overbought Area!" },
  { id: "alert2", title: "* Crossing Neutral Level", message: "Crossing Neutral Level" },
  { id: "alert3", title: "* Entry Into Oversold Area", message: "Entry Into Oversold Area!" },
  { id: "alert4", title: "* Exit From Oversold area", message: "Exit From Oversold Area!" }
];
var RsiMulticolorEditable = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  RsiMulticolorEditable,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
