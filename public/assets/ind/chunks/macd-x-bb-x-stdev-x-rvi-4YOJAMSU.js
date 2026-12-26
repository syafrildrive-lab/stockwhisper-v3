import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-x-bb-x-stdev-x-rvi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastEmaPeriod: 12,
  slowEmaPeriod: 26,
  avgPeriod: 9,
  smoothedAvgPeriod: 100,
  stdevFactor: 0.89,
  rviLength: 10,
  rviOffset: 0,
  rviMaLength: 14,
  rviUpperThreshold: 81,
  rviLowerThreshold: 19,
  bearishColor: color.red,
  bullishColor: color.green,
  neutralLineColor: color.white,
  // input.color(color.new(color.gray, 60)) / input.color(color.new(color.gray, 90)): input alpha 0.4 / 0.1
  neutralColor: "rgba(120, 123, 134, 0.4)",
  neutralFillColor: "rgba(120, 123, 134, 0.1)",
  avgColor: color.black,
  smoothedAvgColor: color.blue,
  plotBuyHints: false,
  plotSellHints: true,
  plotBuySignals: true,
  plotSellSignals: false,
  triggerAt: "Inside",
  enableSignalFilter: true
};
var G_VALUES = "MACD / BB / STDEV";
var G_RVI = "Relative Volatility Index";
var G_COLORS = "Colors";
var G_DISPLAY = "Display";
var G_LOGIC = "Logic";
var inputConfig = [
  { id: "fastEmaPeriod", type: "int", title: "Fast Moving Average Period", defval: 12, group: G_VALUES },
  { id: "slowEmaPeriod", type: "int", title: "Slow Moving Average Period", defval: 26, group: G_VALUES },
  { id: "avgPeriod", type: "int", title: "Average Period", defval: 9, group: G_VALUES },
  { id: "smoothedAvgPeriod", type: "int", title: "Smoothed Average Period", defval: 100, group: G_VALUES },
  { id: "stdevFactor", type: "float", title: "Standard Deviation Multiplier", defval: 0.89, group: G_VALUES },
  { id: "rviLength", type: "int", title: "Length", defval: 10, min: 1, group: G_RVI },
  { id: "rviOffset", type: "int", title: "Offset", defval: 0, min: -500, max: 500, group: G_RVI },
  { id: "rviMaLength", type: "int", title: "MA Length", defval: 14, min: 1, group: G_VALUES },
  { id: "rviUpperThreshold", type: "int", title: "Upper Threshold", defval: 81, min: 50, max: 100 },
  { id: "rviLowerThreshold", type: "int", title: "Lower Threshold", defval: 19, min: 0, max: 50 },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: color.red, group: G_COLORS },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: color.green, group: G_COLORS },
  { id: "neutralLineColor", type: "color", title: "Neutral Line Color", defval: color.white, group: G_COLORS },
  { id: "neutralColor", type: "color", title: "Neutral Bands Color", defval: "rgba(120, 123, 134, 0.4)", group: G_COLORS },
  { id: "neutralFillColor", type: "color", title: "Neutral Fill Color", defval: "rgba(120, 123, 134, 0.1)", group: G_COLORS },
  { id: "avgColor", type: "color", title: "Midline Color", defval: color.black, group: G_COLORS },
  { id: "smoothedAvgColor", type: "color", title: "Smoothed Midline Color", defval: color.blue, group: G_COLORS },
  {
    id: "plotBuyHints",
    type: "bool",
    title: "Plot Buy Hints",
    defval: false,
    group: G_DISPLAY,
    tooltip: 'Hint when it could be interesting to buy, instead of waiting for an "official" signal.'
  },
  {
    id: "plotSellHints",
    type: "bool",
    title: "Plot Sell Hints",
    defval: true,
    group: G_DISPLAY,
    tooltip: 'Hint when it could be interesting to sell, instead of waiting for an "official" signal.'
  },
  { id: "plotBuySignals", type: "bool", title: "Plot Buy Signals", defval: true, group: G_DISPLAY },
  { id: "plotSellSignals", type: "bool", title: "Plot Sell Signals", defval: false, group: G_DISPLAY },
  { id: "triggerAt", type: "string", title: "Trigger", defval: "Inside", options: ["Inside", "Flipped"], group: G_LOGIC },
  { id: "enableSignalFilter", type: "bool", title: "Enable Signal Filter", defval: true, group: G_LOGIC }
];
var plotConfig = [
  { id: "plot0", title: "BB + MACD", color: color.white, lineWidth: 2 },
  { id: "plot1", title: "Upper Band", color: "rgba(120, 123, 134, 0.4)", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "rgba(120, 123, 134, 0.4)", lineWidth: 1 },
  { id: "plot3", title: "Midline", color: color.black, lineWidth: 1 },
  { id: "plot4", title: "Trend", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "[Venturose] MACD x BB x STDEV x RVI",
  shortTitle: "[Venturose] MACD,BB,STDEV,RVI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var colorKey = (c) => {
  const s = String(c).trim().toLowerCase();
  let m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(s);
  if (m)
    return `#${m[1]}${m[2] ?? "ff"}`;
  m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
  if (m) {
    const h = (x) => Math.round(x).toString(16).padStart(2, "0");
    const a = m[4] === void 0 ? 255 : Math.floor(Number(m[4]) * 255 + 0.5);
    return `#${h(+m[1])}${h(+m[2])}${h(+m[3])}${h(a)}`;
  }
  return s;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bull = cfg.bullishColor;
  const bear = cfg.bearishColor;
  const bullKey = colorKey(bull);
  const bearKey = colorKey(bear);
  const inside = cfg.triggerAt === "Inside";
  const bearFill = String(color.new(bear, 90 / 1.5));
  const bullFill = String(color.new(bull, 90 / 1.5));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        fastEma: taStep.ema(cfg.fastEmaPeriod),
        slowEma: taStep.ema(cfg.slowEmaPeriod),
        avg: taStep.ema(cfg.avgPeriod),
        stdev: taStep.stdev(),
        smoothedAvg: taStep.ema(cfg.smoothedAvgPeriod),
        rviStdev: taStep.stdev(),
        upper: taStep.ema(cfg.rviMaLength),
        lower: taStep.ema(cfg.rviMaLength),
        macd: [],
        keys: [],
        plots: [[], [], [], [], []],
        bearFills: [],
        bullFills: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.fastEma, s.slowEma, s.avg, s.stdev, s.smoothedAvg, s.rviStdev, s.upper, s.lower];
      s.lists = [s.markers, ...s.times];
      s.series = [s.macd, s.keys, ...s.plots, s.bearFills, s.bullFills, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const m = s.fastEma.step(close) - s.slowEma.step(close);
      s.macd[i] = m;
      const avg = s.avg.step(m);
      const stdev = s.stdev.step(m, cfg.avgPeriod);
      const smoothedAvg = s.smoothedAvg.step(m);
      const upperBand = avg + cfg.stdevFactor * stdev;
      const lowerBand = avg - cfg.stdevFactor * stdev;
      const stddev = s.rviStdev.step(close, cfg.rviLength);
      const change = i > 0 ? close - bars[i - 1].close : NaN;
      const upper = s.upper.step(le(change, 0) ? 0 : stddev);
      const lower = s.lower.step(gt(change, 0) ? 0 : stddev);
      const rvi = ne(upper + lower, 0) ? upper / (upper + lower) * 100 : 0;
      let c = cfg.neutralLineColor;
      if (inside) {
        if (gt(m, upperBand))
          c = bull;
        else if (lt(m, lowerBand))
          c = bear;
        else
          c = gt(m, i > 0 ? s.macd[i - 1] : NaN) ? bull : bear;
      } else {
        c = cfg.neutralLineColor;
        if (lt(m, lowerBand))
          c = bear;
        if (gt(m, upperBand))
          c = bull;
      }
      const key = colorKey(c);
      s.keys[i] = key;
      const prevKey = i > 0 ? s.keys[i - 1] : null;
      const buySignal = key === bullKey && prevKey !== null && prevKey !== bullKey && (!cfg.enableSignalFilter || le(m, avg));
      const sellSignal = key === bearKey && prevKey !== null && prevKey !== bearKey && (!cfg.enableSignalFilter || ge(m, avg));
      const flags = [buySignal || sellSignal, buySignal, sellSignal];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      if (buySignal && cfg.plotBuySignals) {
        s.markers.push({ time: t, position: "bottom", shape: "triangleUp", color: bull, size: "small" });
      }
      if (sellSignal && cfg.plotSellSignals) {
        s.markers.push({ time: t, position: "top", shape: "triangleDown", color: bear, size: "small" });
      }
      if (gt(rvi, cfg.rviUpperThreshold) && cfg.plotSellHints) {
        s.markers.push({ time: t, position: "top", shape: "flag", color: bear, size: "small" });
      }
      if (lt(rvi, cfg.rviLowerThreshold) && cfg.plotBuyHints) {
        s.markers.push({ time: t, position: "bottom", shape: "flag", color: bull, size: "small" });
      }
      s.bearFills[i] = lt(m, lowerBand) ? bearFill : "transparent";
      s.bullFills[i] = gt(m, upperBand) ? bullFill : "transparent";
      const p = s.plots;
      p[0][i] = { time: t, value: fin(m), color: c };
      p[1][i] = { time: t, value: fin(upperBand), color: cfg.neutralColor };
      p[2][i] = { time: t, value: fin(lowerBand), color: cfg.neutralColor };
      p[3][i] = { time: t, value: fin(avg), color: cfg.avgColor };
      p[4][i] = { time: t, value: fin(smoothedAvg), color: cfg.smoothedAvgColor };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills: [
          { plot1: "plot1", plot2: "plot2", colors: new Array(n).fill(cfg.neutralFillColor) },
          { plot1: "plot0", plot2: "plot2", colors: s.bearFills.slice() },
          { plot1: "plot0", plot2: "plot1", colors: s.bullFills.slice() }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Buy & Sell", message: "Price entered buy / sell area" },
  { id: "alert1", title: "Buy", message: "Price entered buying area" },
  { id: "alert2", title: "Sell", message: "Price entered selling area" }
];
var MacdXBbXStdevXRvi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MacdXBbXStdevXRvi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
