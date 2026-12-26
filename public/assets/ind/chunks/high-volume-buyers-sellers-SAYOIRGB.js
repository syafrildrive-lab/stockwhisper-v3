import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/high-volume-buyers-sellers.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  mult: 2.5,
  multExtreme: 4,
  showExtreme: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Volume MA Period", defval: 20 },
  { id: "mult", type: "float", title: "High Volume Multiplier", defval: 2.5 },
  { id: "multExtreme", type: "float", title: "Extreme Volume Multiplier", defval: 4 },
  { id: "showExtreme", type: "bool", title: "Show Extreme Volume Signals", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "High Volume Buyers/Sellers+",
  shortTitle: "High Volume Buyers/Sellers+",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { length, mult, multExtreme, showExtreme } = { ...defaultInputs, ...inputs };
  const green = String(color.new(color.green, 0));
  const red = String(color.new(color.red, 0));
  return {
    init() {
      const volMa = new WindowSma(length);
      const s = { volMa, markers: [], steps: [volMa], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const ma = s.volMa.step(vol);
      const isHighVol = gt(vol, ma * mult);
      const isExtremeVol = gt(vol, ma * multExtreme);
      const isGreen = gt(b.close, b.open);
      const isRed = lt(b.close, b.open);
      const t = b.time;
      if (isHighVol && isGreen && (!isExtremeVol || !showExtreme)) {
        s.markers.push({ time: t, position: "belowBar", shape: "circle", color: green, size: "tiny" });
      }
      if (isHighVol && isRed && (!isExtremeVol || !showExtreme)) {
        s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: red, size: "tiny" });
      }
      if (showExtreme && isExtremeVol && isGreen) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: green, size: "small" });
      }
      if (showExtreme && isExtremeVol && isRed) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: red, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var HighVolumeBuyersSellers = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HighVolumeBuyersSellers,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
