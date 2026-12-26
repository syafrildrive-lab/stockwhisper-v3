import {
  AlmaStep,
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-indicator-a-v2.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  maPeriod: 9,
  almaOffset: 0.85,
  almaSigma: 6,
  showCloseLine: true,
  showHighLowLines: false,
  showFill: true,
  colorPositive: "#26A69A",
  colorNegative: "#EF5350",
  colorNeutral: "#808080"
};
var inputConfig = [
  {
    id: "maType",
    type: "string",
    title: "MA Type",
    defval: "EMA",
    options: ["ALMA", "HMA", "SMA", "SWMA", "VWMA", "WMA", "ZLEMA", "EMA"],
    group: "Setup"
  },
  { id: "maPeriod", type: "int", title: "MA Period (Length)", defval: 9, min: 1, group: "Setup" },
  { id: "almaOffset", type: "float", title: "ALMA Shift", defval: 0.85, min: 0, max: 1, step: 0.05, group: "Setup (ALMA)" },
  { id: "almaSigma", type: "int", title: "ALMA Deviation", defval: 6, min: 1, step: 1, group: "Setup (ALMA)" },
  { id: "showCloseLine", type: "bool", title: "Show Close line", defval: true, group: "On/Off" },
  { id: "showHighLowLines", type: "bool", title: "Show High/Low lines", defval: false, group: "On/Off" },
  { id: "showFill", type: "bool", title: "Show fill", defval: true, group: "On/Off" },
  { id: "colorPositive", type: "color", title: "Positive color (Bullish)", defval: "#26A69A", group: "Colors" },
  { id: "colorNegative", type: "color", title: "Negative color (Bearish)", defval: "#EF5350", group: "Colors" },
  { id: "colorNeutral", type: "color", title: "Neutral color", defval: "#808080", group: "Colors" }
];
var plotConfig = [
  { id: "plot0", title: "Open line", color: "transparent" },
  { id: "plot1", title: "Close line", color: "#26A69A", lineWidth: 2 },
  { id: "plot2", title: "High line", color: "#808080" },
  { id: "plot3", title: "Low line", color: "#808080" },
  { id: "plot4", title: "Highest Body line", color: "transparent" },
  { id: "plot5", title: "Lowest Body line", color: "transparent" }
];
var metadata = {
  title: "Trend Indicator A (v2.3)",
  shortTitle: "Trend Indicator A (v2.3)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var noCommit = () => {
};
function maStep(cfg, period) {
  switch (cfg.maType) {
    case "ALMA": {
      const m = new AlmaStep(period, cfg.almaOffset, cfg.almaSigma);
      return { step: (x, i) => m.step(x[i]), commit: () => m.commit() };
    }
    case "HMA": {
      const m = taStep.hma(period);
      return { step: (x, i) => m.step(x[i]), commit: () => m.commit() };
    }
    case "SMA": {
      const m = new WindowSma(period);
      return { step: (x, i) => m.step(x[i]), commit: () => m.commit() };
    }
    case "SWMA":
      return { step: (x, i) => i < 3 ? NaN : (x[i] + 2 * x[i - 1] + 2 * x[i - 2] + x[i - 3]) / 6, commit: noCommit };
    case "VWMA":
    case "WMA": {
      const m = new WindowVwma(period);
      return { step: (x, i, volume) => m.step(x[i], volume), commit: () => m.commit() };
    }
    case "ZLEMA": {
      const lag = Math.floor((period - 1) / 2);
      const m = taStep.ema(period);
      return {
        step: (x, i) => {
          const v = x[i];
          return m.step(v + v - (i >= lag ? x[i - lag] : NaN));
        },
        commit: () => m.commit()
      };
    }
    default: {
      const m = taStep.ema(period);
      return { step: (x, i) => m.step(x[i]), commit: () => m.commit() };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const period = Math.trunc(cfg.maPeriod);
  const neutral = cfg.showHighLowLines ? cfg.colorNeutral : "transparent";
  const cloudNeutral = cfg.showFill ? String(color.new(cfg.colorNeutral, 87.5)) : "transparent";
  return {
    init() {
      const mas = [maStep(cfg, period), maStep(cfg, period), maStep(cfg, period), maStep(cfg, period)];
      const s = {
        mas,
        ha: [[], [], [], []],
        plots: [[], [], [], [], [], []],
        cloud: [],
        upper: [],
        lower: [],
        steps: mas,
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.ha, ...s.plots, s.cloud, s.upper, s.lower];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const [haOpen, haClose, haHigh, haLow] = s.ha;
      const close = (b.open + b.high + b.low + b.close) / 4;
      const open = i === 0 ? (b.open + b.close) / 2 : (haOpen[i - 1] + haClose[i - 1]) / 2;
      haOpen[i] = open;
      haClose[i] = close;
      haHigh[i] = Math.max(b.high, open, close);
      haLow[i] = Math.min(b.low, open, close);
      const volume = b.volume ?? NaN;
      const maOpen = s.mas[0].step(haOpen, i, volume);
      const maClose = s.mas[1].step(haClose, i, volume);
      const maHigh = s.mas[2].step(haHigh, i, volume);
      const maLow = s.mas[3].step(haLow, i, volume);
      const trend = 100 * (maClose - maOpen) / (maHigh - maLow);
      const colorTrend = gt(trend, 0) ? cfg.colorPositive : cfg.colorNegative;
      const p = s.plots;
      p[0][i] = { time, value: maOpen, color: "transparent" };
      p[1][i] = { time, value: maClose, color: cfg.showCloseLine ? colorTrend : "transparent" };
      p[2][i] = { time, value: maHigh, color: neutral };
      p[3][i] = { time, value: maLow, color: neutral };
      p[4][i] = { time, value: Math.max(maOpen, maClose), color: "transparent" };
      p[5][i] = { time, value: Math.min(maOpen, maClose), color: "transparent" };
      s.cloud[i] = String(color.new(colorTrend, 50));
      s.upper[i] = cloudNeutral;
      s.lower[i] = cloudNeutral;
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
          plot5: p[5].slice()
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Open/Close Cloud" }, colors: s.cloud.slice() },
          { plot1: "plot2", plot2: "plot4", options: { title: "High Cloud" }, colors: s.upper.slice() },
          { plot1: "plot5", plot2: "plot3", options: { title: "Low Cloud" }, colors: s.lower.slice() }
        ]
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
var TrendIndicatorAV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendIndicatorAV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
