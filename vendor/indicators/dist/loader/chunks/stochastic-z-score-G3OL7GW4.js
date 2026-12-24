import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stochastic-z-score.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  src: "hlc3",
  len: 21,
  hist: false,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  {
    id: "src",
    type: "source",
    title: "Source",
    defval: "hlc3",
    group: "Calculation",
    tooltip: "Price series used for all calculations. Changing it alters the base values from which the Z-score and momentum are derived."
  },
  {
    id: "len",
    type: "int",
    title: "Length",
    defval: 21,
    group: "Calculation",
    tooltip: "Look-back period for moving averages and deviations. Higher values give smoother, slower signals; lower values make the oscillator faster and more sensitive."
  },
  {
    id: "hist",
    type: "bool",
    title: "Show Histogram",
    defval: false,
    group: "Appearance",
    tooltip: "Toggle display of the raw, unsmoothed Z-score as columns. Useful for visualising noise layer beneath the smoothed oscillator."
  },
  {
    id: "green",
    type: "color",
    title: "Bullish Colour",
    defval: "#00ffbb",
    group: "Appearance",
    tooltip: "Primary colour for bullish visual elements. Adjust for preferred palette \u2013 affects bars, fills, and labels when momentum is positive."
  },
  {
    id: "red",
    type: "color",
    title: "Bearish Colour",
    defval: "#ff1100",
    group: "Appearance",
    tooltip: "Primary colour for bearish visual elements. Adjust for preferred palette \u2013 affects bars, fills, and labels when momentum is negative."
  }
];
var GRAY = color.gray;
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: String(color.new("#00ffbb", 70)), lineWidth: 2, style: "columns", visible: "hist" },
  { id: "plot1", title: "Smoothed Oscillator", color: GRAY, lineWidth: 3 },
  { id: "plot2", title: "Oscillator (Lag 1)", color: String(color.new(GRAY, 20)), lineWidth: 1, display: "none" },
  { id: "plot3", title: "Long-Term Momentum (ALMA)", color: String(color.new("#00ffbb", 70)), lineWidth: 1, display: "none" },
  { id: "plot4", title: "Zero Line", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Upper", color: String(color.new(GRAY, 70)), lineWidth: 3 },
  { id: "plot6", title: "Down", color: String(color.new(GRAY, 70)), lineWidth: 3 },
  { id: "plot7", title: "Upper Outer", color: GRAY, lineWidth: 3 },
  { id: "plot8", title: "Down Outer", color: GRAY, lineWidth: 3 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot7", plot2: "plot5", title: "Upper Fill" },
  { id: "fill1", plot1: "plot6", plot2: "plot8", title: "Lower Fill" },
  { id: "fill2", plot1: "plot1", plot2: "plot2", title: "Oscillator Fill" },
  { id: "fill3", plot1: "plot3", plot2: "plot4", title: "Plots Background" }
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Momentum Shift", char: "\u25CF", location: "absolute", color: "#DBDBDB", size: "tiny" },
  { id: "char1", kind: "char", title: "Bullish Reversal", char: "\u25B2", location: "absolute", color: "#00ffbb", size: "tiny" },
  { id: "char2", kind: "char", title: "Bearish Reversal", char: "\u25BC", location: "absolute", color: "#ff1100", size: "tiny" },
  {
    id: "shape0",
    kind: "shape",
    title: "Bullish Trend",
    style: "labelup",
    location: "belowbar",
    color: String(color.new("#00ffbb", 50)),
    text: "\u25B2",
    textcolor: "#DBDBDB",
    size: "small",
    forceOverlay: true
  },
  {
    id: "shape1",
    kind: "shape",
    title: "Bearish Trend",
    style: "labeldown",
    location: "abovebar",
    color: String(color.new("#ff1100", 50)),
    text: "\u25BC",
    textcolor: "#DBDBDB",
    size: "small",
    forceOverlay: true
  }
];
var alertConditions = [
  { id: "alert0", title: "Momentum Shift", message: "Stochastic Z-Score momentum direction changed." },
  { id: "alert1", title: "Bullish Reversal", message: "Bullish reversal detected (oscillator crosses up while long-term momentum is positive)." },
  { id: "alert2", title: "Bearish Reversal", message: "Bearish reversal detected (oscillator crosses down while long-term momentum is negative)." },
  { id: "alert3", title: "Oscillator Crosses Above Zero", message: "Oscillator crossed above the zero line (bullish momentum)." },
  { id: "alert4", title: "Oscillator Crosses Below Zero", message: "Oscillator crossed below the zero line (bearish momentum)." },
  { id: "alert5", title: "Long-Term Momentum Bullish", message: "Long-term momentum (ALMA) crossed above zero." },
  { id: "alert6", title: "Long-Term Momentum Bearish", message: "Long-term momentum (ALMA) crossed below zero." },
  { id: "alert7", title: "Overbought", message: "Oscillator entered overbought zone (> 2.5)." },
  { id: "alert8", title: "Oversold", message: "Oscillator entered oversold zone (< -2.5)." }
];
var metadata = {
  title: "Stochastic Z-Score [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Stoch Z-Score",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, green, red } = cfg;
  const value = barSource(cfg.src);
  let CHART_FG = "";
  let CHART_BG = "";
  let weights = [];
  const C = (c) => String(c);
  const num = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(_bars, chart) {
      CHART_FG = foregroundColorOf(chart);
      CHART_BG = backgroundColorOf(chart);
      const m = 0 * (len - 1);
      const sg = len / 0.1;
      weights = [];
      let weightSum = 0;
      for (let i = 0; i < len; i++) {
        const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(sg, 2)));
        weights.push(weight);
        weightSum += weight;
      }
      for (let i = 0; i < len; i++)
        weights[i] /= weightSum;
      const s = {
        basis: taStep.sma(),
        dev: taStep.stdev(),
        stoch: taStep.stoch(len),
        hma: taStep.hma(len),
        crossAny: taStep.cross(),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        crossZeroUp: taStep.crossover(),
        crossZeroDown: taStep.crossunder(),
        ltmUp: taStep.crossover(),
        ltmDown: taStep.crossunder(),
        zscore: [],
        ss: [],
        plots: Array.from({ length: 9 }, () => []),
        fill0Top: [],
        fill0Bottom: [],
        fill1Top: [],
        fill1Bottom: [],
        fill2: [],
        fill3TopValue: [],
        fill3Top: [],
        fill3Bottom: [],
        markers: [],
        flags: Array.from({ length: 9 }, () => []),
        times: Array.from({ length: 9 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.basis, s.dev, s.stoch, s.hma, s.crossAny, s.crossUp, s.crossDown, s.crossZeroUp, s.crossZeroDown, s.ltmUp, s.ltmDown];
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.zscore,
        s.ss,
        ...s.plots,
        s.fill0Top,
        s.fill0Bottom,
        s.fill1Top,
        s.fill1Bottom,
        s.fill2,
        s.fill3TopValue,
        s.fill3Top,
        s.fill3Bottom,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const src = value(bars[i]) ?? NaN;
      const basis = s.basis.step(src, len) ?? NaN;
      const dev = s.dev.step(src, len) ?? NaN;
      const zscore = (src - basis) / dev;
      s.zscore[i] = zscore;
      const stochZ = s.stoch.step(zscore, zscore, zscore) ?? NaN;
      const scaled = stochZ / 25 - 2;
      const ss = s.hma.step(scaled) ?? NaN;
      s.ss[i] = ss;
      let ltm = NaN;
      if (!(i < len - 1)) {
        ltm = 0;
        for (let j = 0; j < len; j++)
          ltm += s.zscore[i - len + 1 + j] * weights[j];
      }
      const prev = i > 0 ? s.ss[i - 1] : NaN;
      const rising = gt(ss, prev);
      const mx0 = Math.max(0, ss);
      const mn0 = Math.min(0, ss);
      const ltmColor = C(color.new(gt(ltm, 0) ? green : red, 70));
      const zTransp = Math.max(Math.min(Math.trunc((1 - Math.abs(zscore) / 4) * 100), 70), 70);
      const p = s.plots;
      p[0][i] = { time: t, value: num(zscore), color: C(color.new(color.from_gradient(zscore, -2, 2, red, green), zTransp)) };
      p[1][i] = { time: t, value: num(ss), color: C(color.new(GRAY, rising ? 0 : 50)) };
      p[2][i] = { time: t, value: num(prev), color: C(color.new(GRAY, rising ? 20 : 70)) };
      p[3][i] = { time: t, value: num(ltm), color: ltmColor };
      p[4][i] = { time: t, value: 0, color: "#2962FF" };
      p[5][i] = { time: t, value: 2, color: C(color.new(color.from_gradient(mx0, 0, 2, GRAY, red), 70)) };
      p[6][i] = { time: t, value: -2, color: C(color.new(color.from_gradient(mn0, -2, 0, green, GRAY), 70)) };
      p[7][i] = { time: t, value: 2.5, color: C(color.from_gradient(mx0, 0, 2.5, GRAY, red)) };
      p[8][i] = { time: t, value: -2.5, color: C(color.from_gradient(mn0, -2.5, 0, green, GRAY)) };
      const crossAny = !!s.crossAny.step(ss, prev);
      const crossUp = !!s.crossUp.step(ss, prev);
      const crossDown = !!s.crossDown.step(ss, prev);
      const bullRev = crossUp && gt(ltm, 0) && lt(prev, -2);
      const bearRev = crossDown && lt(ltm, 0) && gt(prev, 2);
      if (crossAny && Number.isFinite(prev)) {
        s.markers.push({
          id: "char0",
          time: t,
          position: "atPriceMiddle",
          price: prev,
          shape: "circle",
          char: "\u25CF",
          color: CHART_FG,
          size: "tiny"
        });
      }
      if (bullRev) {
        s.markers.push({ id: "char1", time: t, position: "atPriceMiddle", price: -3, shape: "circle", char: "\u25B2", color: green, size: "tiny" });
      }
      if (bearRev) {
        s.markers.push({ id: "char2", time: t, position: "atPriceMiddle", price: 3, shape: "circle", char: "\u25BC", color: red, size: "tiny" });
      }
      if (bullRev) {
        s.markers.push({
          id: "shape0",
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: C(color.new(green, 50)),
          text: "\u25B2",
          textColor: CHART_FG,
          size: "small",
          forceOverlay: true
        });
      }
      if (bearRev) {
        s.markers.push({
          id: "shape1",
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: C(color.new(red, 50)),
          text: "\u25BC",
          textColor: CHART_FG,
          size: "small",
          forceOverlay: true
        });
      }
      s.fill0Top[i] = C(color.new(color.from_gradient(mx0, 0, 2, CHART_BG, red), 50));
      s.fill0Bottom[i] = C(color.new(color.from_gradient(mx0, 0, 2, CHART_BG, red), 100));
      s.fill1Top[i] = C(color.new(color.from_gradient(mn0, -2, 0, green, CHART_BG), 100));
      s.fill1Bottom[i] = C(color.new(color.from_gradient(mn0, -2, 0, green, CHART_BG), 50));
      s.fill2[i] = C(color.new(GRAY, rising ? 20 : 70));
      s.fill3TopValue[i] = num(ltm);
      s.fill3Top[i] = ltmColor;
      s.fill3Bottom[i] = C(color.new(gt(ltm, 0) ? green : red, 90));
      const crossZeroUp = !!s.crossZeroUp.step(ss, 0);
      const crossZeroDown = !!s.crossZeroDown.step(ss, 0);
      const ltmUp = !!s.ltmUp.step(ltm, 0);
      const ltmDown = !!s.ltmDown.step(ltm, 0);
      const f = s.flags;
      const flag = (k, v) => {
        f[k][i] = v;
        if (v)
          s.times[k].push(t);
      };
      flag(0, crossAny);
      flag(1, bullRev);
      flag(2, bearRev);
      flag(3, crossZeroUp);
      flag(4, crossZeroDown);
      flag(5, ltmUp);
      flag(6, ltmDown);
      flag(7, gt(ss, 2.5));
      flag(8, lt(ss, -2.5));
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fills = [
        {
          id: "fill0",
          plot1: "plot7",
          plot2: "plot5",
          options: { title: "Upper Fill" },
          gradient: { topValue: constant(2.5), bottomValue: constant(2), topColor: s.fill0Top.slice(), bottomColor: s.fill0Bottom.slice() }
        },
        {
          id: "fill1",
          plot1: "plot6",
          plot2: "plot8",
          options: { title: "Lower Fill" },
          gradient: { topValue: constant(-2), bottomValue: constant(-2.5), topColor: s.fill1Top.slice(), bottomColor: s.fill1Bottom.slice() }
        },
        { id: "fill2", plot1: "plot1", plot2: "plot2", options: { title: "Oscillator Fill" }, colors: s.fill2.slice() },
        {
          id: "fill3",
          plot1: "plot3",
          plot2: "plot4",
          options: { title: "Plots Background" },
          gradient: { topValue: s.fill3TopValue.slice(), bottomValue: constant(0), topColor: s.fill3Top.slice(), bottomColor: s.fill3Bottom.slice() }
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var StochasticZScore = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  alertConditions
};
export {
  StochasticZScore,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
