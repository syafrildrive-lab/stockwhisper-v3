import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/adr-bars.ts
import { math } from "oakscriptjs";
var defaultInputs = {
  length: 9
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 9, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "ADR_B", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_equality", price: 1, color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Equality Line" }
];
var metadata = {
  title: "Advance/Decline Ratio (Bars)",
  shortTitle: "ADR_B",
  overlay: false
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const len = Math.floor(length);
  return {
    init() {
      math.sum([], length);
      const s = { upCount: [], data: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.upCount, s.data];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const d = bar.close - bar.open;
      const isUp = !isNaN(d) && !(0 - d > 1e-10);
      const count = (i > 0 ? s.upCount[i - 1] : 0) + (isUp ? 1 : 0);
      s.upCount[i] = count;
      let u = NaN;
      let dn = NaN;
      if (i + 1 >= len) {
        u = count - (i - len >= 0 ? s.upCount[i - len] : 0);
        dn = len - u;
      }
      const ad = eq(dn, 0) ? u : u / dn;
      s.data[i] = { time: bar.time, value: Number.isFinite(ad) ? ad : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.data.slice() }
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
var AdvanceDeclineRatioBars = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  AdvanceDeclineRatioBars,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
