import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/uptrick-rsi-ma-buying-selling-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showRsiMa: true,
  showHistogram: true,
  colorCandles: false,
  normalRsi: false,
  length: 14,
  src: "close"
};
var inputConfig = [
  { id: "showRsiMa", type: "bool", title: "Show RSI MA", defval: true },
  { id: "showHistogram", type: "bool", title: "Show Histogram", defval: true },
  { id: "colorCandles", type: "bool", title: "Color Candles Based on RSI MA", defval: false },
  { id: "normalRsi", type: "bool", title: "Normal Green/Red RSI", defval: false },
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var AQUA = "#5CF0D7";
var PURPLE = "#B32AC3";
var plotConfig = [
  { id: "plot0", title: "RSI MA", color: PURPLE, lineWidth: 1 },
  { id: "plot1", title: "Histogram", color: PURPLE, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Uptrick: RSI MA Buying/Selling signals",
  shortTitle: "UpRSIMA",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const heat = (value2) => {
    if (cfg.normalRsi)
      return ge(value2, 50) ? AQUA : PURPLE;
    if (ge(value2, 50)) {
      return String(color.new(PURPLE, Math.round(100 - (value2 - 50) / 20 * 100)));
    }
    return String(color.new(AQUA, Math.round(100 - (50 - value2) / 20 * 100)));
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.length);
      const rma = taStep.rma(cfg.length);
      const s = {
        rsi,
        rma,
        rsiMa: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        steps: [rsi, rma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.rsiMa, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const cur = s.rma.step(s.rsi.step(value(b))) ?? NaN;
      s.rsiMa[i] = cur;
      const heatColor = heat(cur);
      s.plot0[i] = { time: b.time, value: cfg.showRsiMa ? cur : NaN, color: heatColor };
      s.plot1[i] = { time: b.time, value: cfg.showHistogram ? cur : NaN, color: heatColor };
      if (cfg.colorCandles)
        s.barColors.push({ time: b.time, color: heatColor });
      if (i === 0)
        return;
      const prev = s.rsiMa[i - 1];
      if (cur > 50 && prev <= 50) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: AQUA,
          size: "small",
          forceOverlay: true
        });
      }
      if (cur < 50 && prev >= 50) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: PURPLE,
          size: "small",
          forceOverlay: true
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // hline(50, "Y = 50", color = color.white)
        hlines: [{ value: 50, options: { title: "Y = 50", color: color.white, linestyle: "dashed" } }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var UptrickRsiMaSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  UptrickRsiMaSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
