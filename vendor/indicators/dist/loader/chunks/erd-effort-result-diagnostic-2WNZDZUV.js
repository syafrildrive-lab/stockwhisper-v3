import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/erd-effort-result-diagnostic.ts
import { color } from "oakscriptjs";
var UPPER_COL = String(color.new(color.green, 0));
var LOWER_COL = String(color.new(color.red, 0));
var MIDDLE_COL = String(color.new(color.black, 40));
var defaultInputs = {
  length: 30,
  showMiddle: true,
  flipLogic: false,
  upperColor: UPPER_COL,
  lowerColor: LOWER_COL,
  middleColor: MIDDLE_COL,
  bandLineWidth: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Period", defval: 30, min: 1 },
  { id: "showMiddle", type: "bool", title: "Show Middle Line", defval: true },
  { id: "flipLogic", type: "bool", title: "Flip Logic (High=Red Vol, Low=Green Vol)", defval: false },
  { id: "upperColor", type: "color", title: "Upper Band Color", defval: UPPER_COL },
  { id: "lowerColor", type: "color", title: "Lower Band Color", defval: LOWER_COL },
  { id: "middleColor", type: "color", title: "Middle Line Color", defval: MIDDLE_COL },
  { id: "bandLineWidth", type: "int", title: "Band Line Width", defval: 2, min: 1, max: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: UPPER_COL, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "Lower Band", color: LOWER_COL, lineWidth: 2, style: "stepline" },
  { id: "plot2", title: "Middle Line", color: MIDDLE_COL, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "ERD: Effort-Result Diagnostic [Darwinian]",
  shortTitle: "ERD",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const at = (a, j) => j >= 0 ? a[j] : NaN;
  return {
    init() {
      const s = { upperVol: [], lowerVol: [], plots: [[], [], []], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.upperVol, s.lowerVol, ...s.plots];
      return s;
    },
    bar(s, idx, bars) {
      const b = bars[idx];
      const greenVolume = gt(b.close, b.open) ? b.volume ?? NaN : 0;
      const redVolume = gt(b.open, b.close) ? b.volume ?? NaN : 0;
      s.upperVol[idx] = cfg.flipLogic ? redVolume : greenVolume;
      s.lowerVol[idx] = cfg.flipLogic ? greenVolume : redVolume;
      let maxUpper = 0;
      let up = NaN;
      for (let i = 0; i <= cfg.length - 1; i++) {
        const vol = at(s.upperVol, idx - i);
        if (gt(vol, maxUpper) || i === 0) {
          maxUpper = vol;
          up = idx - i >= 0 ? bars[idx - i].high : NaN;
        }
      }
      let maxLower = 0;
      let lo = NaN;
      for (let i = 0; i <= cfg.length - 1; i++) {
        const vol = at(s.lowerVol, idx - i);
        if (gt(vol, maxLower) || i === 0) {
          maxLower = vol;
          lo = idx - i >= 0 ? bars[idx - i].low : NaN;
        }
      }
      const p = s.plots;
      p[0][idx] = { time: b.time, value: up, color: cfg.upperColor };
      p[1][idx] = { time: b.time, value: lo, color: cfg.lowerColor };
      p[2][idx] = { time: b.time, value: cfg.showMiddle ? (up + lo) / 2 : NaN, color: cfg.middleColor };
    },
    result(s) {
      const fillColor = String(color.new(color.blue, 95));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        // fill(p1, p2, color = color.new(color.blue, 95), title = 'Channel Fill')
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: fillColor, title: "Channel Fill" } }]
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
var ErdEffortResultDiagnostic = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ErdEffortResultDiagnostic,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
