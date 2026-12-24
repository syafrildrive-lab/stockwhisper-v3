import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/anchored-bollinger-band-range.ts
import { array, color } from "oakscriptjs";
var DEFAULT_TIME = 17529696e5;
var defaultInputs = {
  startTime: DEFAULT_TIME,
  endTime: DEFAULT_TIME,
  fills: true,
  ma: true
};
var inputConfig = [
  { id: "startTime", type: "time", title: "Start Period", defval: DEFAULT_TIME },
  { id: "endTime", type: "time", title: "End Period", defval: DEFAULT_TIME },
  { id: "fills", type: "bool", title: "Plot Fills", defval: true },
  { id: "ma", type: "bool", title: "Plot Breakout Range Moving Average", defval: true }
];
var HI_COLORS = ["#02ed12", "#05a30f", "#04750b", "#025404"];
var LO_COLORS = ["#ff005d", "#f70707", "#e83333", "#ba3c3c"];
var LAYERS = [[0, 1], [75, 3], [85, 6], [95, 10]];
var OBR_COLOR = "#009bf5";
var OBR_LAYERS = [[0, 1], [75, 3], [85, 7], [95, 10]];
var PLOT_SPECS = [];
for (let k = 0; k < 4; k++) {
  for (const [tr, w] of LAYERS) {
    PLOT_SPECS.push({ title: `High Tgt ${k + 1}`, color: String(color.new(HI_COLORS[k], tr)), width: w, level: k + 1, side: "hi" });
    PLOT_SPECS.push({ title: `Low Tgt ${k + 1}`, color: String(color.new(LO_COLORS[k], tr)), width: w, level: k + 1, side: "lo" });
  }
}
for (const [tr, w] of OBR_LAYERS) {
  PLOT_SPECS.push({ title: "OBR High", color: String(color.new(OBR_COLOR, tr)), width: w, level: 0, side: "obr" });
}
var plotConfig = PLOT_SPECS.map((p, i) => ({
  id: `plot${i}`,
  title: p.title,
  color: p.color,
  lineWidth: p.width
}));
var metadata = {
  title: "Anchored Bollinger Band Range [SS]",
  shortTitle: "Anchored Bollinger Band Range [SS]",
  overlay: true
};
var LOOKBACK = 1e3;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const hi = new Array(4);
  const lo = new Array(4);
  return {
    init() {
      const plots = PLOT_SPECS.map(() => []);
      return { plots, steps: [], vars: {}, lists: [], series: plots };
    },
    bar(s, b, bars) {
      const hiAr = array.new_float(0);
      const loAr = array.new_float(0);
      for (let i = 0; i <= LOOKBACK && b - i >= 0; i++) {
        const t = bars[b - i].time * 1e3;
        if (t >= cfg.startTime && t <= cfg.endTime) {
          array.push(hiAr, bars[b - i].high);
          array.push(loAr, bars[b - i].low);
        }
      }
      const lastHigh = array.size(hiAr) > 0 ? array.get(hiAr, 0) : 0;
      const lastLow = array.size(loAr) > 0 ? array.get(loAr, 0) : 0;
      const hiSd = array.stdev(hiAr);
      const loSd = array.stdev(loAr);
      for (let k = 0; k < 4; k++) {
        hi[k] = lastHigh + hiSd * (k + 1);
        lo[k] = lastLow - loSd * (k + 1);
      }
      const obr = (array.avg(hiAr) + array.avg(loAr)) / 2;
      const time = bars[b].time;
      for (let idx = 0; idx < PLOT_SPECS.length; idx++) {
        const p = PLOT_SPECS[idx];
        const v = p.side === "hi" ? hi[p.level - 1] : p.side === "lo" ? lo[p.level - 1] : obr;
        const shown = p.side !== "obr" || cfg.ma;
        s.plots[idx][b] = { time, value: shown ? fin(v) : NaN, color: p.color };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      PLOT_SPECS.forEach((_p, idx) => {
        plots[`plot${idx}`] = s.plots[idx].slice();
      });
      const hiPlot = (k) => `plot${8 * (k - 1) + 6}`;
      const loPlot = (k) => `plot${8 * (k - 1) + 7}`;
      const fillColors = (c, tr) => new Array(n).fill(cfg.fills ? String(color.new(c, tr)) : "transparent");
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          { plot1: hiPlot(1), plot2: hiPlot(2), colors: fillColors("#02ed12", 85) },
          { plot1: loPlot(1), plot2: loPlot(2), colors: fillColors("#ff005d", 85) },
          { plot1: hiPlot(2), plot2: hiPlot(3), colors: fillColors("#02ed12", 90) },
          { plot1: loPlot(3), plot2: loPlot(2), colors: fillColors("#ff005d", 90) },
          { plot1: hiPlot(3), plot2: hiPlot(4), colors: fillColors("#02ed12", 95) },
          { plot1: loPlot(3), plot2: loPlot(4), colors: fillColors("#ff005d", 92) }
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
var AnchoredBollingerBandRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AnchoredBollingerBandRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
