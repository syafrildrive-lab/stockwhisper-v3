import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quantumtrend-swiftedge.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "QuantumTrend SwiftEdge Buy", message: "QuantumTrend SwiftEdge Buy Signal!" },
  { id: "alert1", title: "QuantumTrend SwiftEdge Sell", message: "QuantumTrend SwiftEdge Sell Signal!" },
  { id: "alert2", title: "Trend Change", message: "QuantumTrend SwiftEdge Trend Change!" }
];
var defaultInputs = {
  useManualSettings: false,
  sensitivity: 3,
  changeATR: true,
  showSignals: true,
  highlighting: true,
  manualAtrPeriod: 10,
  manualMultiplier: 3,
  manualKcLength: 20,
  manualKcMultiplier: 1.5,
  manualKcAtrLength: 10,
  manualEmaLength: 100
};
var inputConfig = [
  { id: "useManualSettings", type: "bool", title: "Use Manual Settings? (If unchecked, uses Sensitivity)", defval: false },
  { id: "sensitivity", type: "int", title: "Signal Sensitivity (1=Low, 5=High)", defval: 3, min: 1, max: 5, step: 1 },
  { id: "changeATR", type: "bool", title: "Change ATR Calculation Method?", defval: true },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Signals?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off?", defval: true },
  { id: "manualAtrPeriod", type: "int", title: "ATR Period (Manual)", defval: 10, min: 1 },
  { id: "manualMultiplier", type: "float", title: "ATR Multiplier (Manual)", defval: 3, min: 0.1, step: 0.1 },
  { id: "manualKcLength", type: "int", title: "Keltner Channel Length (Manual)", defval: 20, min: 1 },
  { id: "manualKcMultiplier", type: "float", title: "Keltner Channel Multiplier (Manual)", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "manualKcAtrLength", type: "int", title: "Keltner ATR Length (Manual)", defval: 10, min: 1 },
  { id: "manualEmaLength", type: "int", title: "EMA Length (Manual)", defval: 100, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Up Trend", color: "#00FF00", lineWidth: 2 },
  { id: "plot1", title: "Down Trend", color: "#FF0000", lineWidth: 2 },
  { id: "plot2", title: "Keltner Upper", color: "#00FF00", lineWidth: 1 },
  { id: "plot3", title: "Keltner Lower", color: "#00FF00", lineWidth: 1 },
  { id: "plot4", title: "100 EMA", color: color.green, lineWidth: 2 },
  { id: "plot5", title: "OHLC4", color: "transparent", lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "QuantumTrend SwiftEdge",
  shortTitle: "QuantumTrend SwiftEdge",
  overlay: true,
  precision: 2
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var bySens = (s, v) => s === 1 ? v[0] : s === 2 ? v[1] : s === 3 ? v[2] : s === 4 ? v[3] : v[4];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sens = cfg.sensitivity;
  const manual = cfg.useManualSettings;
  const atrPeriod = manual ? cfg.manualAtrPeriod : bySens(sens, [14, 12, 10, 8, 6]);
  const multiplier = manual ? cfg.manualMultiplier : bySens(sens, [4, 3.5, 3, 2.5, 2]);
  const kcLength = manual ? cfg.manualKcLength : bySens(sens, [30, 25, 20, 15, 10]);
  const kcMultiplier = manual ? cfg.manualKcMultiplier : bySens(sens, [2, 1.75, 1.5, 1.25, 1]);
  const kcAtrLength = manual ? cfg.manualKcAtrLength : bySens(sens, [14, 12, 10, 8, 6]);
  const emaLength = manual ? cfg.manualEmaLength : bySens(sens, [150, 125, 100, 75, 50]);
  const thresholdFactor = bySens(sens, [2, 1.5, 1, 0.75, 0.5]);
  const noFill = String(color.new(color.white, 100));
  return {
    init() {
      let atr;
      if (cfg.changeATR)
        atr = taStep.atr(atrPeriod);
      else {
        const tr = taStep.tr();
        const sma = new WindowSma(atrPeriod);
        atr = { step: (h, l, c) => sma.step(tr.step(h, l, c)), commit: () => {
          tr.commit();
          sma.commit();
        } };
      }
      const s = {
        atr,
        // Keltner Channels and EMA
        emaKC: taStep.ema(kcLength),
        kcAtr: taStep.atr(kcAtrLength),
        ema100: taStep.ema(emaLength),
        // Gradient colour from ta.ema(trend, 5)
        trendSmooth: taStep.ema(5),
        up: [],
        dn: [],
        trendArr: [],
        kcUpper: [],
        kcLower: [],
        plots: [[], [], [], [], [], []],
        kcFill: [],
        upFill: [],
        dnFill: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { trend: 1 },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.emaKC, s.kcAtr, s.ema100, s.trendSmooth];
      s.lists = [s.markers, ...s.times];
      s.series = [s.up, s.dn, s.trendArr, s.kcUpper, s.kcLower, ...s.plots, s.kcFill, s.upFill, s.dnFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const atr = s.atr.step(b.high, b.low, close);
      const src = (b.high + b.low + b.close) / 3;
      let u = src - multiplier * atr;
      const up1 = i > 0 && !isNaN(s.up[i - 1]) ? s.up[i - 1] : u;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      u = gt(c1, up1) ? Math.max(u, up1) : u;
      let d = src + multiplier * atr;
      const dn1 = i > 0 && !isNaN(s.dn[i - 1]) ? s.dn[i - 1] : d;
      d = lt(c1, dn1) ? Math.min(d, dn1) : d;
      s.up[i] = u;
      s.dn[i] = d;
      const prevTrend = s.vars.trend;
      const trend = prevTrend === -1 && gt(close, dn1) ? 1 : prevTrend === 1 && lt(close, up1) ? -1 : prevTrend;
      s.vars.trend = trend;
      s.trendArr[i] = trend;
      const emaKC = s.emaKC.step(close);
      const kcAtr = s.kcAtr.step(b.high, b.low, close);
      const kcUpper = emaKC + kcMultiplier * kcAtr;
      const kcLower = emaKC - kcMultiplier * kcAtr;
      s.kcUpper[i] = kcUpper;
      s.kcLower[i] = kcLower;
      const ema100 = s.ema100.step(close);
      const ts = s.trendSmooth.step(trend);
      const f = (ts + 1) / 2;
      const gradientColor = String(color.rgb(Math.round(255 + f * (0 - 255)), Math.round(0 + f * (255 - 0)), Math.round(0 + f * (0 - 0))));
      const threshold = atr * thresholdFactor;
      const distanceUp = close - u;
      const distanceDown = d - close;
      const showUp = trend === 1 && ge(distanceUp, 0) && le(distanceUp, threshold);
      const showDn = trend === -1 && ge(distanceDown, 0) && le(distanceDown, threshold);
      const prev = i > 0 ? s.trendArr[i - 1] : NaN;
      const pc = c1;
      const crossUp = i > 0 && close > kcUpper && pc <= s.kcUpper[i - 1];
      const crossDn = i > 0 && kcLower > close && s.kcLower[i - 1] <= pc;
      const buySignal = gt(close, ema100) && crossUp && trend === 1 && prev === -1;
      const sellSignal = lt(close, ema100) && crossDn && trend === -1 && prev === 1;
      if (buySignal && cfg.showSignals && !isNaN(u)) {
        s.markers.push({
          time,
          position: "atPriceBottom",
          price: u,
          shape: "labelUp",
          color: color.green,
          size: "tiny",
          text: "Buy",
          textColor: color.white
        });
      }
      if (sellSignal && cfg.showSignals && !isNaN(d)) {
        s.markers.push({
          time,
          position: "atPriceTop",
          price: d,
          shape: "labelDown",
          color: color.red,
          size: "tiny",
          text: "Sell",
          textColor: color.white
        });
      }
      s.plots[0][i] = { time, value: showUp ? u : NaN, color: gradientColor };
      s.plots[1][i] = { time, value: showDn ? d : NaN, color: gradientColor };
      s.plots[2][i] = { time, value: kcUpper, color: gradientColor };
      s.plots[3][i] = { time, value: kcLower, color: gradientColor };
      s.plots[4][i] = { time, value: ema100, color: trend === 1 ? color.green : color.red };
      s.plots[5][i] = { time, value: (b.open + b.high + b.low + b.close) / 4 };
      s.kcFill[i] = String(color.new(gradientColor, 90));
      s.upFill[i] = cfg.highlighting && showUp ? String(color.new(gradientColor, 90)) : noFill;
      s.dnFill[i] = cfg.highlighting && showDn ? String(color.new(gradientColor, 90)) : noFill;
      const change = i > 0 && trend !== prev;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      s.flags[2][i] = change;
      if (buySignal)
        s.times[0].push(time);
      if (sellSignal)
        s.times[1].push(time);
      if (change)
        s.times[2].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        fills: [
          { plot1: "plot2", plot2: "plot3", options: { title: "Keltner Channel Fill" }, colors: s.kcFill.slice() },
          { plot1: "plot5", plot2: "plot0", options: { title: "Up Trend Highlight" }, colors: s.upFill.slice() },
          { plot1: "plot5", plot2: "plot1", options: { title: "Down Trend Highlight" }, colors: s.dnFill.slice() }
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
var QuantumTrendSwiftEdge = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QuantumTrendSwiftEdge,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
