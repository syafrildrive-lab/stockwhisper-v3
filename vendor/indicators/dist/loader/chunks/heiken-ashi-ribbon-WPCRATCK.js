import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/heiken-ashi-ribbon.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  HAMAType: "EMA",
  HAMAPeriod: 14,
  TMSource: "close",
  borderColor: color.gray,
  bullishColor: color.lime,
  bearishColor: color.red
};
var inputConfig = [
  { id: "HAMAType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["EMA", "SMA"], group: "Configuration" },
  { id: "HAMAPeriod", type: "int", title: "Moving Average Period", defval: 14, group: "Configuration" },
  { id: "TMSource", type: "source", title: "Moving Average Input", defval: "close", group: "Moving Average" },
  { id: "borderColor", type: "color", title: "Ribbon Border Color", defval: color.gray, group: "Ribbon" },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: color.lime, group: "Ribbon" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: color.red, group: "Ribbon" }
];
var plotConfig = [
  { id: "plot0", title: "EMA Open", color: "transparent", lineWidth: 1 },
  { id: "plot1", title: "EMA Close", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "EMA High", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "EMA Low", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Heiken Ashi Ribbon [UkutaLabs]",
  shortTitle: "Heiken Ashi Ribbon [UkutaLabs]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.TMSource);
  const bull = String(color.new(cfg.bullishColor, 0));
  const bear = String(color.new(cfg.bearishColor, 0));
  const neutral = String(color.new(color.gray, 60));
  const ma = () => cfg.HAMAType === "EMA" ? taStep.ema(cfg.HAMAPeriod) : new WindowSma(cfg.HAMAPeriod);
  return {
    fullRunReason: () => isBarSource(cfg.TMSource) ? null : "source of another study",
    init() {
      const emas = [13, 55, 34, 21].map((len) => taStep.ema(len));
      const mas = [ma(), ma(), ma(), ma()];
      const s = {
        emas,
        mas,
        plots: [[], [], [], []],
        fillColors: [],
        steps: [...emas, ...mas],
        vars: { haOpen: 0, haClose: 0 },
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const x = value(b);
      const emaSource = s.emas[0].step(x) ?? NaN;
      const emaSlow = s.emas[1].step(x) ?? NaN;
      const emaMed = s.emas[2].step(x) ?? NaN;
      const emaFast = s.emas[3].step(x) ?? NaN;
      const haOpen = i < 2 ? (b.open + b.close) / 2 : (v.haOpen + v.haClose) / 2;
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const hi = gt(haOpen, haClose) ? haOpen : haClose;
      const haHigh = gt(b.high, hi) ? b.high : hi;
      const lo = lt(haOpen, haClose) ? haOpen : haClose;
      const haLow = lt(b.low, lo) ? b.low : lo;
      v.haOpen = haOpen;
      v.haClose = haClose;
      const maOpen = s.mas[0].step(haOpen) ?? NaN;
      const maClose = s.mas[1].step(haClose) ?? NaN;
      const maHigh = s.mas[2].step(haHigh) ?? NaN;
      const maLow = s.mas[3].step(haLow) ?? NaN;
      const trendGreen = gt(emaSource, emaSlow) && gt(emaSource, emaMed) && gt(emaSource, emaFast);
      const trendRed = lt(emaSource, emaSlow) && lt(emaSource, emaMed) && lt(emaSource, emaFast);
      const haGreen = gt(maClose, maOpen);
      const haRed = lt(maClose, maOpen);
      s.fillColors[i] = haGreen && trendGreen ? bull : haRed && trendRed ? bear : neutral;
      const time = b.time;
      s.plots[0][i] = { time, value: maOpen };
      s.plots[1][i] = { time, value: maClose };
      s.plots[2][i] = { time, value: maHigh, color: cfg.borderColor };
      s.plots[3][i] = { time, value: maLow, color: cfg.borderColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        // fill(MAO, MAC, ...)
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }]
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
var HeikenAshiRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HeikenAshiRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
