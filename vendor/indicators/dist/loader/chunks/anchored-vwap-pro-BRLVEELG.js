import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/anchored-vwap-pro.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  anchorYear: 2022,
  anchorMonth: 11,
  anchorDay: 21,
  source: "hlc3",
  vwapColor: color.yellow,
  vwapWidth: 2,
  showBand1: true,
  bandMult1: 1.5,
  band1Color: color.aqua,
  band1Width: 2,
  band1Style: "Dotted",
  showBand2: true,
  bandMult2: 2.5,
  band2Color: color.orange,
  band2Width: 2,
  band2Style: "Solid"
};
var STYLES = ["Solid", "Dotted", "Dashed"];
var inputConfig = [
  { id: "anchorYear", type: "int", title: "Anchor Year", defval: 2022 },
  { id: "anchorMonth", type: "int", title: "Anchor Month", defval: 11 },
  { id: "anchorDay", type: "int", title: "Anchor Day", defval: 21 },
  { id: "source", type: "source", title: "VWAP Source", defval: "hlc3" },
  { id: "vwapColor", type: "color", title: "VWAP Line Color", defval: color.yellow },
  { id: "vwapWidth", type: "int", title: "VWAP Line Width", defval: 2, min: 1, max: 5 },
  { id: "showBand1", type: "bool", title: "Show Band 1", defval: true },
  { id: "bandMult1", type: "float", title: "Band 1 Multiplier", defval: 1.5, min: 0.1 },
  { id: "band1Color", type: "color", title: "Band 1 Color (High Contrast)", defval: color.aqua },
  { id: "band1Width", type: "int", title: "Band 1 Width", defval: 2, min: 1, max: 5 },
  { id: "band1Style", type: "string", title: "Band 1 Style", defval: "Dotted", options: STYLES },
  { id: "showBand2", type: "bool", title: "Show Band 2", defval: true },
  { id: "bandMult2", type: "float", title: "Band 2 Multiplier", defval: 2.5, min: 0.1 },
  { id: "band2Color", type: "color", title: "Band 2 Color (High Contrast)", defval: color.orange },
  { id: "band2Width", type: "int", title: "Band 2 Width", defval: 2, min: 1, max: 5 },
  { id: "band2Style", type: "string", title: "Band 2 Style", defval: "Solid", options: STYLES }
];
var plotConfig = [
  { id: "plot0", title: "Anchored VWAP", color: color.yellow, lineWidth: 2 },
  { id: "plot1", title: "Upper Band 1", color: color.aqua, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Lower Band 1", color: color.aqua, lineWidth: 2, style: "linebr" },
  { id: "plot3", title: "Upper Band 2", color: color.orange, lineWidth: 2, style: "line" },
  { id: "plot4", title: "Lower Band 2", color: color.orange, lineWidth: 2, style: "line" }
];
var metadata = {
  title: "Anchored VWAP Pro (Final Visibility Enhanced)",
  shortTitle: "Anchored VWAP Pro (Final Visibility Enhanced)",
  overlay: true
};
var nz = (x) => Number.isFinite(x) ? x : 0;
var plotValue = (x) => Number.isFinite(x) ? x : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const anchorTime = Date.UTC(cfg.anchorYear, cfg.anchorMonth - 1, cfg.anchorDay, 0, 0) / 1e3;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        plots: [[], [], [], [], []],
        steps: [],
        // var float cumVol = na, var float cumVolSrc = na, var float cumDev = na
        vars: { cumVol: NaN, cumVolSrc: NaN, cumDev: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = value(b) ?? NaN;
      const volume = b.volume ?? NaN;
      const after = b.time >= anchorTime;
      if (after) {
        v.cumVol = nz(v.cumVol) + volume;
        v.cumVolSrc = nz(v.cumVolSrc) + src * volume;
      } else {
        v.cumVol = NaN;
        v.cumVolSrc = NaN;
      }
      const vwap = v.cumVolSrc / v.cumVol;
      const priceDev = Math.pow(src - vwap, 2) * volume;
      v.cumDev = after ? nz(v.cumDev) + priceDev : NaN;
      const stdDev = Math.sqrt(v.cumDev / v.cumVol);
      const p = s.plots;
      const time = b.time;
      p[0][i] = { time, value: plotValue(vwap), color: cfg.vwapColor };
      p[1][i] = { time, value: plotValue(cfg.showBand1 ? vwap + 1 * cfg.bandMult1 * stdDev : NaN), color: cfg.band1Color };
      p[2][i] = { time, value: plotValue(cfg.showBand1 ? vwap + -1 * cfg.bandMult1 * stdDev : NaN), color: cfg.band1Color };
      p[3][i] = { time, value: plotValue(cfg.showBand2 ? vwap + 1 * cfg.bandMult2 * stdDev : NaN), color: cfg.band2Color };
      p[4][i] = { time, value: plotValue(cfg.showBand2 ? vwap + -1 * cfg.bandMult2 * stdDev : NaN), color: cfg.band2Color };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() }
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
var AnchoredVwapPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AnchoredVwapPro,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
