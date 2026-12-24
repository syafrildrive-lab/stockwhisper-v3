import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/prism-moving-average-trend.ts
import { taStep, math, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 31,
  mul: 0.85
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", group: "Prism Moving Average Trend" },
  {
    id: "len",
    type: "int",
    title: "Lookback",
    defval: 31,
    min: 2,
    tooltip: "Changes the amount of data used.",
    group: "Prism Moving Average Trend"
  },
  { id: "mul", type: "float", title: "Multiplier", defval: 0.85, step: 0.05, group: "Prism Moving Average Trend" }
];
var NEUTRAL = String(color.rgb(72, 72, 72));
var NEUTRAL_T = String(color.rgb(72, 72, 72, 60));
var UP = String(color.rgb(0, 255, 187));
var UP_T = String(color.rgb(0, 255, 187, 60));
var DOWN = String(color.rgb(255, 0, 157));
var DOWN_T = String(color.rgb(255, 0, 157, 60));
var DANGER = String(color.rgb(253, 249, 57, 65));
var plotConfig = [
  { id: "plot0", title: "Prism Moving Average", color: NEUTRAL, lineWidth: 3 },
  { id: "plot1", title: "Prism Upper Band", color: NEUTRAL, lineWidth: 2 },
  { id: "plot2", title: "Prism Lower Band", color: NEUTRAL, lineWidth: 2 },
  { id: "plot3", title: "Change", color: NEUTRAL, lineWidth: 1, display: "status_line" }
];
var metadata = {
  title: "Prism Moving Average Trend",
  shortTitle: "PriMAT \u2502 MisinkoMaster",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function prismWeights(length) {
  const weights = [];
  let w = 0;
  for (let i = 0; i <= length - 1; i++) {
    const angle = (i + 1) * Math.PI / (length + 1);
    const weight = (math.sin(angle) + math.cos(angle) + 1) / 2;
    weights.push(weight);
    w += weight;
  }
  return { weights, w };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, mul } = cfg;
  const value = barSource(cfg.src);
  const sqrtlen = math.round(math.sqrt(len));
  const alpha = 2 / (1 + len);
  const w1 = prismWeights(len);
  const w2 = prismWeights(sqrtlen);
  const PRISM = (source, k, { weights, w }) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++)
      sum += (k - i >= 0 ? source[k - i] : NaN) * weights[i];
    const base = !eq(w, 0) ? sum / w : source[k];
    return base * (1 - alpha) + source[k] * alpha;
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(len),
        lowest: new WindowExtreme(true, len),
        src: [],
        base: [],
        prism: [],
        plots: [[], [], [], []],
        colT: [],
        candles: [],
        bgColors: [],
        vars: { trend: 0, c: NEUTRAL, cT: NEUTRAL_T, cC: NEUTRAL },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.lowest];
      s.lists = [s.bgColors];
      s.series = [s.src, s.base, s.prism, ...s.plots, s.colT, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const src = value(b);
      s.src[i] = src;
      s.base[i] = PRISM(s.src, i, w1);
      const prism = PRISM(s.base, i, w2);
      s.prism[i] = prism;
      const vol = s.atr.step(b.high, b.low, b.close) * mul;
      const upper = prism + vol;
      const lower = prism - vol;
      const change = prism - (i > 0 ? s.prism[i - 1] : NaN);
      if (gt(src, upper) && gt(change, 0))
        v.trend = 1;
      if (lt(src, lower) && lt(change, 0))
        v.trend = -1;
      const trend = v.trend;
      if (trend === 1) {
        v.c = UP;
        v.cT = UP_T;
      }
      if (trend === -1) {
        v.c = DOWN;
        v.cT = DOWN_T;
      }
      if (gt(change, 0))
        v.cC = UP;
      if (lt(change, 0))
        v.cC = DOWN;
      const col = v.c;
      s.colT[i] = v.cT;
      const dist = (src - prism) * trend;
      const lowestDist = s.lowest.step(dist);
      s.candles[i] = { time, open: b.open, high: b.high, low: b.low, close: b.close, color: col, wickColor: col, borderColor: col };
      s.plots[0][i] = { time, value: fin(prism), color: col };
      s.plots[1][i] = { time, value: fin(upper), color: col };
      s.plots[2][i] = { time, value: fin(lower), color: col };
      s.plots[3][i] = { time, value: fin(change), color: v.cC };
      if (eq(dist, lowestDist))
        s.bgColors.push({ time, color: DANGER });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        // fill(u, l, colT, "Band Filling")
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Band Filling" }, colors: s.colT.slice() }],
        bgColors: s.bgColors.slice(),
        plotCandles: { prismCandles: s.candles.slice() }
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
var PrismMovingAverageTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PrismMovingAverageTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
