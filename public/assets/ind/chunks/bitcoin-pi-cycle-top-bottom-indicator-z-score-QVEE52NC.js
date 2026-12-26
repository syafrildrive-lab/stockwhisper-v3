import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bitcoin-pi-cycle-top-bottom-indicator-z-score.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var RED_66 = String(color.rgb(255, 0, 0, 66));
var RED_33 = String(color.rgb(255, 0, 0, 33));
var RED_0 = String(color.rgb(255, 0, 0, 0));
var GREEN_66 = String(color.rgb(0, 255, 0, 66));
var GREEN_33 = String(color.rgb(0, 255, 0, 33));
var GREEN_0 = String(color.rgb(0, 255, 0, 0));
var plotConfig = [
  { id: "plot0", title: "111 SMA", color: color.yellow, lineWidth: 2, forceOverlay: true },
  { id: "plot1", title: "111 SMA", color: color.green, lineWidth: 2, forceOverlay: true },
  { id: "plot2", title: "Z-Score", color: color.white, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_0", price: 0, title: "0 line", color: color.gray, linestyle: "dashed", linewidth: 1 },
  { id: "hline_1", price: 1, title: "1 line", color: RED_66, linestyle: "dashed", linewidth: 1 },
  { id: "hline_2", price: 2, title: "2 line", color: RED_33, linestyle: "dashed", linewidth: 1 },
  { id: "hline_3", price: 3, title: "3 line", color: RED_0, linestyle: "dashed", linewidth: 1 },
  { id: "hline_m1", price: -1, title: "-1 line", color: GREEN_66, linestyle: "dashed", linewidth: 1 },
  { id: "hline_m2", price: -2, title: "-2 line", color: GREEN_33, linestyle: "dashed", linewidth: 1 },
  { id: "hline_m3", price: -3, title: "-3 line", color: GREEN_0, linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Bitcoin: Pi Cycle Top & Bottom Indicator Z Score",
  shortTitle: "Pi Z-Score",
  overlay: false
};
function study() {
  const thresholdTop = 1.05;
  const thresholdBottom = -1.1;
  const mean = (thresholdTop + thresholdBottom) / 2;
  const bandsRange = thresholdTop - thresholdBottom;
  const stdDev = bandsRange !== 0 ? bandsRange / 6 : 0;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const startColor = String(color.rgb(0, 255, 0));
  const endColor = String(color.rgb(255, 0, 0));
  return {
    init() {
      const sma111 = new WindowSma(111);
      const sma350 = new WindowSma(350);
      const s = {
        sma111,
        sma350,
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: [sma111, sma350],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ma111 = s.sma111.step(b.close);
      const ma350 = 2 * s.sma350.step(b.close);
      const pi = 2 - ma350 / ma111;
      const zScore = stdDev !== 0 ? (pi - mean) / stdDev : 0;
      if (!isNaN(zScore))
        s.barColors.push({ time, color: color.from_gradient(zScore, -3, 3, startColor, endColor) });
      s.plot0[i] = { time, value: ma111, color: color.yellow };
      s.plot1[i] = { time, value: ma350, color: color.green };
      s.plot2[i] = { time, value: fin(zScore), color: color.white };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: hlineConfig.map((h) => ({
          value: h.price,
          options: { title: h.title, color: h.color, linestyle: h.linestyle, linewidth: h.linewidth }
        })),
        barColors: s.barColors.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun().update(bars));
}
var BitcoinPiCycleTopBottomIndicatorZScore = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  BitcoinPiCycleTopBottomIndicatorZScore,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
