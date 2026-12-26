import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pulse-rsi-lyro-rs.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 55,
  thresholdLong: 10,
  thresholdShort: 15,
  sigType1Enable: false,
  sigType2Enable: true,
  sigType3Enable: true,
  sigType4Enable: false,
  colMode: "Mystic",
  cpyn: false,
  cpUpC: "#00ff00",
  cpDnC: "#ff0000"
};
var INDI = "Indicator Settings";
var COLORS = "Color Settings";
var SIGNAL = "Signal Settings";
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 55, group: INDI, tooltip: "Adjust the Length of the Indicator" },
  {
    id: "thresholdLong",
    type: "int",
    title: "Threshold Long",
    defval: 10,
    step: 1,
    group: INDI,
    tooltip: "Adjust Threshold for Long signals to Fire, NOTE: Enable Type 4"
  },
  {
    id: "thresholdShort",
    type: "int",
    title: "Threshold Short",
    defval: 15,
    step: 1,
    group: INDI,
    tooltip: "Adjust Threshold for Short signals to Fire, NOTE: Enable Type 4"
  },
  {
    id: "sigType1Enable",
    type: "bool",
    title: "Trend - Type 1",
    defval: false,
    group: SIGNAL,
    tooltip: "Enable Type 1 Conditions (res > res[1]), Trend"
  },
  {
    id: "sigType2Enable",
    type: "bool",
    title: "Trend - Type 2",
    defval: true,
    group: SIGNAL,
    tooltip: "Enable Type 2 Conditions (res > 50), Trend"
  },
  {
    id: "sigType3Enable",
    type: "bool",
    title: "Oversold / Overbought",
    defval: true,
    group: SIGNAL,
    tooltip: "Enable Type 3 Conditions (res > 30 / 70), Oversold and Overbought"
  },
  {
    id: "sigType4Enable",
    type: "bool",
    title: "Custom Threshold L/S",
    defval: false,
    group: SIGNAL,
    tooltip: "Enable Type 4 Conditions (res > Threshold Long / Short), Custom Signals"
  },
  {
    id: "colMode",
    type: "string",
    title: "Custom Color Palette",
    defval: "Mystic",
    options: ["Classic", "Mystic", "Accented", "Royal"],
    group: COLORS,
    inline: "drop",
    display: "none",
    tooltip: "Choose a predefined color scheme for indicator visualization."
  },
  {
    id: "cpyn",
    type: "bool",
    title: "Use Custom Palette",
    defval: false,
    group: COLORS,
    display: "none",
    tooltip: "Enable manual selection of custom colors for trend signals."
  },
  {
    id: "cpUpC",
    type: "color",
    title: "Custom Up",
    defval: "#00ff00",
    group: COLORS,
    inline: "Custom Palette",
    display: "none",
    tooltip: "Set a custom color for bullish signals."
  },
  {
    id: "cpDnC",
    type: "color",
    title: "Custom Down",
    defval: "#ff0000",
    group: COLORS,
    inline: "Custom Palette",
    display: "none",
    tooltip: "Set a custom color for bearish signals."
  }
];
var plotConfig = [
  { id: "plot0", title: "Main Plot Line", color: "#30FDCF", lineWidth: 2 },
  { id: "plot1", title: "Glow Effect", color: String(color.new("#30FDCF", 75)), lineWidth: 10, display: "pane" },
  { id: "plot2", title: "Threshold Long", color: String(color.new("#30FDCF", 30)), lineWidth: 1 },
  { id: "plot3", title: "Threshold Short", color: String(color.new("#E117B7", 30)), lineWidth: 1 }
];
var metadata = {
  title: "Pulse RSI | Lyro RS",
  shortTitle: "Pulse RSI | Lyro RS",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PALETTES = {
  Classic: ["#00E676", "#880E4F"],
  Mystic: ["#30FDCF", "#E117B7"],
  Accented: ["#9618F7", "#FF0078"],
  Royal: ["#FFC107", "#673AB7"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.len;
  const pal = PALETTES[cfg.colMode];
  const upC = cfg.cpyn ? cfg.cpUpC : pal ? pal[0] : null;
  const dnC = cfg.cpyn ? cfg.cpDnC : pal ? pal[1] : null;
  const NA = "transparent";
  const val = (v) => Number.isFinite(v) ? v : NaN;
  const lineCol = (c, tr) => c === null ? String(color.new("#000000", tr)) : String(color.new(c, tr));
  const upLine = lineCol(upC, 30);
  const dnLine = lineCol(dnC, 30);
  const glows = /* @__PURE__ */ new Map();
  const glowOf = (c) => {
    let g = glows.get(c);
    if (g === void 0) {
      g = String(color.new(c ?? "#000000", 75));
      glows.set(c, g);
    }
    return g;
  };
  const over = [false, false, false, false, false, false];
  const under = [false, false, false, false, false, false];
  const levels = [NaN, 50, 30, 70, cfg.thresholdLong, cfg.thresholdShort];
  const flags = [false, false, false, false, false, false, false, false];
  const add = (s, t, m, c) => {
    s.markers.push({ time: t, ...m, color: c ?? NA, size: "tiny", forceOverlay: true });
  };
  return {
    init() {
      const sma = taStep.sma();
      const linreg = taStep.linreg(len, 0);
      const emaU = taStep.ema(len);
      const emaD = taStep.ema(len);
      const s = {
        sma,
        linreg,
        emaU,
        emaD,
        help2: [],
        res: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        candles: [],
        markers: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [sma, linreg, emaU, emaD],
        vars: { c1: color.white, c2: color.white, pa: new Array(6).fill(NaN), pb: new Array(6).fill(NaN) },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.help2, s.res, s.plot0, s.plot1, s.plot2, s.plot3, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const help = Math.sqrt(b.close * b.high * b.low * Math.abs(b.volume ?? NaN));
      const helpp = s.sma.step(help, len);
      const help2 = s.linreg.step(helpp);
      s.help2[i] = help2;
      const u = i > 0 ? Math.max(help2 - s.help2[i - 1], 0) : NaN;
      const d = i > 0 ? Math.max(s.help2[i - 1] - help2, 0) : NaN;
      const eu = s.emaU.step(u);
      const ed = s.emaD.step(d);
      const r = 100 - 100 / (1 + eu / ed);
      s.res[i] = r;
      const r1 = i > 0 ? s.res[i - 1] : NaN;
      const r2 = i > 1 ? s.res[i - 2] : NaN;
      if (gt(r, r1))
        v.c1 = upC;
      if (lt(r, r1))
        v.c1 = dnC;
      if (gt(r, 50))
        v.c2 = upC;
      if (lt(r, 50))
        v.c2 = dnC;
      const pc = cfg.sigType1Enable && gt(r, r1) ? upC : cfg.sigType1Enable && lt(r, r2) ? dnC : cfg.sigType2Enable && gt(r, 50) ? upC : cfg.sigType2Enable && lt(r, 50) ? dnC : null;
      levels[0] = r1;
      for (let k = 0; k < 6; k++) {
        over[k] = false;
        under[k] = false;
        const bv = levels[k];
        if (isNaN(r) || isNaN(bv))
          continue;
        if (!isNaN(v.pa[k])) {
          over[k] = r > bv && !(v.pa[k] > v.pb[k]);
          under[k] = r < bv && !(v.pa[k] < v.pb[k]);
        }
        v.pa[k] = r;
        v.pb[k] = bv;
      }
      if (cfg.sigType1Enable && over[0])
        add(s, t, { id: "shape0", position: "belowBar", shape: "labelUp", text: "\u{1D4DB}\u{1D4F8}\u{1D4F7}\u{1D4F0}", textColor: "#000000" }, v.c1);
      if (cfg.sigType1Enable && under[0])
        add(s, t, { id: "shape1", position: "aboveBar", shape: "labelDown", text: "\u{1D4E2}\u{1D4F1}\u{1D4F8}\u{1D4FB}\u{1D4FD}", textColor: "#000000" }, v.c1);
      if (cfg.sigType2Enable && over[1])
        add(s, t, { id: "shape2", position: "belowBar", shape: "labelUp", text: "\u{1D4DB}\u{1D4F8}\u{1D4F7}\u{1D4F0}", textColor: "#000000" }, v.c2);
      if (cfg.sigType2Enable && under[1])
        add(s, t, { id: "shape3", position: "aboveBar", shape: "labelDown", text: "\u{1D4E2}\u{1D4F1}\u{1D4F8}\u{1D4FB}\u{1D4FD}", textColor: "#000000" }, v.c2);
      if (cfg.sigType3Enable && over[2])
        add(s, t, { id: "shape4", position: "belowBar", shape: "triangleUp" }, upC);
      if (cfg.sigType3Enable && under[3])
        add(s, t, { id: "shape5", position: "aboveBar", shape: "triangleDown" }, dnC);
      if (cfg.sigType4Enable && over[4])
        add(s, t, { id: "shape6", position: "belowBar", shape: "labelUp", text: "\u2B06", textColor: color.white }, upC);
      if (cfg.sigType4Enable && under[5])
        add(s, t, { id: "shape7", position: "aboveBar", shape: "labelDown", text: "\u2B07", textColor: color.white }, dnC);
      const c = pc ?? NA;
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: c,
        wickColor: c,
        borderColor: c,
        forceOverlay: true
      };
      s.plot0[i] = { time: t, value: val(r), color: c };
      s.plot1[i] = { time: t, value: val(r), color: glowOf(pc) };
      s.plot2[i] = { time: t, value: cfg.thresholdLong, color: upLine };
      s.plot3[i] = { time: t, value: cfg.thresholdShort, color: dnLine };
      flags[0] = gt(r, r1);
      flags[1] = lt(r, r1);
      flags[2] = gt(r, 50);
      flags[3] = lt(r, 50);
      flags[4] = gt(r, 30);
      flags[5] = lt(r, 70);
      flags[6] = gt(r, cfg.thresholdLong);
      flags[7] = lt(r, cfg.thresholdShort);
      for (let k = 0; k < 8; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    copyVars: (v) => ({ ...v, pa: v.pa.slice(), pb: v.pb.slice() }),
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        // hline(50, title = "MidLine"): default colour and style
        hlines: [{ value: 50, options: { title: "MidLine", color: "#787B86", linestyle: "dashed" } }],
        markers: s.markers.slice(),
        plotCandles: { candleColor: s.candles.slice() },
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
  { id: "alert0", title: "Pulse RSI Long / Type 1-Trend", message: "Pulse RSI Trend is Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Pulse RSI Short / Type 1-Trend", message: "Pulse RSI Trend is Short {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "Pulse RSI Long / Type 2-Trend", message: "Pulse RSI Trend is Long {{exchange}}:{{ticker}}" },
  { id: "alert3", title: "Pulse RSI Short / Type 2-Trend", message: "Pulse RSI Trend is Short {{exchange}}:{{ticker}}" },
  { id: "alert4", title: "Pulse RSI Long / Type 3-Oversold/Overbought", message: "Pulse RSI Oversold is Long {{exchange}}:{{ticker}}" },
  { id: "alert5", title: "Pulse RSI Short / Type 3-Oversold/Overbought", message: "Pulse RSI Overbought is Short {{exchange}}:{{ticker}}" },
  { id: "alert6", title: "Pulse RSI Long / Type 4-Custom Threshold L/S", message: "Pulse RSI Threshold HIT Long {{exchange}}:{{ticker}}" },
  { id: "alert7", title: "Pulse RSI Short / Type 4-Custom Threshold L/S", message: "Pulse RSI Threshold HIT Short {{exchange}}:{{ticker}}" }
];
var PulseRsiLyroRs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PulseRsiLyroRs,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
