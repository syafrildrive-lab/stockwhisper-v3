import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vim.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  maLength: 14,
  colorMode: "Prev Close"
};
var inputConfig = [
  { id: "maLength", type: "int", title: "\u05D0\u05D5\u05E8\u05DA \u05DE\u05DE\u05D5\u05E6\u05E2 \u05E0\u05E2", defval: 14 },
  { id: "colorMode", type: "string", title: "\u05E9\u05D9\u05D8\u05EA \u05E6\u05D1\u05D9\u05E2\u05D4", defval: "Prev Close", options: ["Prev Close", "Candle Direction"] }
];
var plotConfig = [
  { id: "plot0", title: "Volume in Money", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "MA of Money Volume", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "Volume in Money + MA (Short Numbers & Coloring)",
  shortTitle: "Volume in Money + MA (Short Numbers & Coloring)",
  overlay: false,
  // Pine sets format.volume on both plots
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(cfg.maLength);
      const s = { sma, plot0: [], plot1: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const moneyVol = (b.volume ?? NaN) * b.close;
      const moneyVolMA = s.sma.step(moneyVol) ?? NaN;
      const ref = cfg.colorMode === "Prev Close" ? i > 0 ? bars[i - 1].close : NaN : b.open;
      const barColor = gt(b.close, ref) ? color.green : lt(b.close, ref) ? color.red : color.gray;
      s.plot0[i] = { time: b.time, value: moneyVol, color: barColor };
      s.plot1[i] = { time: b.time, value: moneyVolMA, color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var Vim = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Vim,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
