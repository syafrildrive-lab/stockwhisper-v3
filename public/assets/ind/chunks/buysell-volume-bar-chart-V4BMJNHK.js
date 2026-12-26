import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buysell-volume-bar-chart.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Buy", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Sell", color: color.red, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "\u0394 Volume", color: color.green, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "BuySell Volume Bar Chart",
  shortTitle: "BuySell Volume Bar Chart",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(_inputs) {
  const buyWeak = String(color.new("#4caf4f", 48));
  const sellWeak = String(color.new("#ff5252", 58));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = { plot0: [], plot1: [], plot2: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const flat = eq(b.high, b.low);
      const bv = flat ? NaN : volume * (b.close - b.low) / (b.high - b.low);
      const sv = flat ? NaN : volume * (b.high - b.close) / (b.high - b.low);
      const diff = bv - sv;
      const buyHigher = gt(diff, 0);
      s.plot0[i] = { time: b.time, value: fin(bv), color: buyHigher ? color.green : buyWeak };
      s.plot1[i] = { time: b.time, value: fin(-sv), color: buyHigher ? sellWeak : color.red };
      s.plot2[i] = { time: b.time, value: fin(diff), color: buyHigher ? color.green : color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var BuysellVolumeBarChart = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuysellVolumeBarChart,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
