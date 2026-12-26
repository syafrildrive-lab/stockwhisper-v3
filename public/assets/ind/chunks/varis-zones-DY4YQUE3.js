import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/varis-zones.ts
import { color, time } from "oakscriptjs";
var defaultInputs = {
  showVWAP: true,
  showUpper1: true,
  showLower1: true,
  showUpper2: true,
  showLower2: true,
  band1Points: 10,
  band2Points: 25,
  vwapColor: "rgba(255, 0, 0, 0.9)",
  vwapWidth: 1,
  upper1Color: "rgba(0, 0, 0, 0.1)",
  upper1Width: 1,
  lower1Color: "rgba(0, 0, 0, 0.1)",
  lower1Width: 1,
  upper2Color: "rgba(0, 0, 0, 0)",
  upper2Width: 1,
  lower2Color: "rgba(0, 0, 0, 0)",
  lower2Width: 1,
  showFill1: true,
  fill1Color: "rgb(255, 255, 255)",
  fill1Trans: 75,
  showFill2: true,
  fill2Color: "rgb(0, 0, 0)",
  fill2Trans: 90
};
var inputConfig = [
  { id: "showVWAP", type: "bool", title: "Show VWAP", defval: true },
  { id: "showUpper1", type: "bool", title: "Show Upper Band 1", defval: true },
  { id: "showLower1", type: "bool", title: "Show Lower Band 1", defval: true },
  { id: "showUpper2", type: "bool", title: "Show Upper Band 2", defval: true },
  { id: "showLower2", type: "bool", title: "Show Lower Band 2", defval: true },
  { id: "band1Points", type: "float", title: "1/2 Risk Interval (Points)", defval: 10, min: 1e-3, step: 0.25 },
  { id: "band2Points", type: "float", title: "1 Full Risk Interval (Points)", defval: 25, min: 0, step: 0.25 },
  { id: "vwapColor", type: "color", title: "VWAP Line Color", defval: "rgba(255, 0, 0, 0.9)" },
  { id: "vwapWidth", type: "int", title: "VWAP Line Width", defval: 1, min: 1, max: 5 },
  { id: "upper1Color", type: "color", title: "Upper Band 1 Color", defval: "rgba(0, 0, 0, 0.1)" },
  { id: "upper1Width", type: "int", title: "Upper Band 1 Width", defval: 1, min: 1, max: 5 },
  { id: "lower1Color", type: "color", title: "Lower Band 1 Color", defval: "rgba(0, 0, 0, 0.1)" },
  { id: "lower1Width", type: "int", title: "Lower Band 1 Width", defval: 1, min: 1, max: 5 },
  { id: "upper2Color", type: "color", title: "Upper Band 2 Color", defval: "rgba(0, 0, 0, 0)" },
  { id: "upper2Width", type: "int", title: "Upper Band 2 Width", defval: 1, min: 1, max: 5 },
  { id: "lower2Color", type: "color", title: "Lower Band 2 Color", defval: "rgba(0, 0, 0, 0)" },
  { id: "lower2Width", type: "int", title: "Lower Band 2 Width", defval: 1, min: 1, max: 5 },
  { id: "showFill1", type: "bool", title: "Show Fill Band 1", defval: true },
  { id: "fill1Color", type: "color", title: "Band 1 Fill Color", defval: "rgb(255, 255, 255)" },
  { id: "fill1Trans", type: "int", title: "Band 1 Fill Transparency", defval: 75, min: 0, max: 100 },
  { id: "showFill2", type: "bool", title: "Show Fill Band 2", defval: true },
  { id: "fill2Color", type: "color", title: "Band 2 Fill Color", defval: "rgb(0, 0, 0)" },
  { id: "fill2Trans", type: "int", title: "Band 2 Fill Transparency", defval: 90, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: "rgba(255, 0, 0, 0.9)", lineWidth: 1 },
  { id: "plot1", title: "Upper Band 1", color: "rgba(0, 0, 0, 0.1)", lineWidth: 1 },
  { id: "plot2", title: "Lower Band 1", color: "rgba(0, 0, 0, 0.1)", lineWidth: 1 },
  { id: "plot3", title: "Upper Band 2", color: "rgba(0, 0, 0, 0)", lineWidth: 1 },
  { id: "plot4", title: "Lower Band 2", color: "rgba(0, 0, 0, 0)", lineWidth: 1 }
];
var metadata = {
  title: "VARIS Zones",
  shortTitle: "VARIS Zones",
  overlay: true
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var TZ = "America/New_York";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lines = [
    [cfg.showVWAP, 0, cfg.vwapColor],
    [cfg.showUpper1, cfg.band1Points, cfg.upper1Color],
    [cfg.showLower1, -cfg.band1Points, cfg.lower1Color],
    [cfg.showUpper2, cfg.band2Points, cfg.upper2Color],
    [cfg.showLower2, -cfg.band2Points, cfg.lower2Color]
  ];
  return {
    init() {
      const plots = [[], [], [], [], []];
      return { plots, steps: [], vars: { cumTPV: 0, cumVol: 0 }, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const ms = b.time * 1e3;
      const isNewSession = time.hour(ms, TZ) === 18 && time.minute(ms, TZ) === 0;
      const tp = (b.high + b.low + b.close) / 3;
      const volume = b.volume ?? NaN;
      if (isNewSession) {
        v.cumTPV = tp * volume;
        v.cumVol = volume;
      } else {
        v.cumTPV += tp * volume;
        v.cumVol += volume;
      }
      const vwap = ne(v.cumVol, 0) ? v.cumTPV / v.cumVol : NaN;
      for (let k = 0; k < 5; k++) {
        const [show, d, c] = lines[k];
        s.plots[k][i] = { time: b.time, value: show ? vwap + d : NaN, color: c };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const fill1 = String(color.new(cfg.fill1Color, cfg.fill1Trans));
      const fill2 = String(color.new(cfg.fill2Color, cfg.fill2Trans));
      const fillColors = (on, c) => new Array(n).fill(on ? c : "transparent");
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Upper Fill 1" }, colors: fillColors(cfg.showFill1 && cfg.showUpper1, fill1) },
          { plot1: "plot0", plot2: "plot2", options: { title: "Lower Fill 1" }, colors: fillColors(cfg.showFill1 && cfg.showLower1, fill1) },
          { plot1: "plot0", plot2: "plot3", options: { title: "Upper Fill 2" }, colors: fillColors(cfg.showFill2 && cfg.showUpper2, fill2) },
          { plot1: "plot0", plot2: "plot4", options: { title: "Lower Fill 2" }, colors: fillColors(cfg.showFill2 && cfg.showLower2, fill2) }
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
var VarisZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VarisZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
