import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-zone-step-lines.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  rsiLength: 9,
  rsiSource: "close",
  upperThresh: 55,
  lowerThresh: 45,
  upperColor: String(color.new(color.green, 0)),
  lowerColor: String(color.new(color.red, 0)),
  zoneGreen: String(color.new(color.green, 85)),
  zoneRed: String(color.new(color.red, 85)),
  zoneGrey: String(color.new(color.gray, 85))
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 9, min: 1 },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "upperThresh", type: "int", title: "Upper RSI Threshold", defval: 55, min: 1, max: 99 },
  { id: "lowerThresh", type: "int", title: "Lower RSI Threshold", defval: 45, min: 1, max: 99 },
  { id: "upperColor", type: "color", title: "Upper Level Color", defval: defaultInputs.upperColor },
  { id: "lowerColor", type: "color", title: "Lower Level Color", defval: defaultInputs.lowerColor },
  { id: "zoneGreen", type: "color", title: "Zone Fill: RSI Above Upper", defval: defaultInputs.zoneGreen },
  { id: "zoneRed", type: "color", title: "Zone Fill: RSI Below Lower", defval: defaultInputs.zoneRed },
  { id: "zoneGrey", type: "color", title: "Zone Fill: RSI Between", defval: defaultInputs.zoneGrey }
];
var plotConfig = [
  { id: "plot0", title: "Upper Level (RSI Cross Above)", color: defaultInputs.upperColor, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "Lower Level (RSI Cross Below)", color: defaultInputs.lowerColor, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "RSI Zone Step Lines",
  shortTitle: "RSI Zone Step Lines",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSource);
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        rsi,
        upperPlot: [],
        lowerPlot: [],
        zoneColors: [],
        markers: [],
        steps: [rsi],
        vars: { upperLevel: NaN, lowerLevel: NaN, prev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.upperPlot, s.lowerPlot, s.zoneColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const t = bars[i].time;
      const close = bars[i].close;
      const r = s.rsi.step(value(bars[i])) ?? NaN;
      const crossUp = r > cfg.upperThresh && v.prev <= cfg.upperThresh;
      const crossDown = r < cfg.lowerThresh && v.prev >= cfg.lowerThresh;
      if (!isNaN(r))
        v.prev = r;
      if (crossUp)
        v.upperLevel = close;
      if (crossDown)
        v.lowerLevel = close;
      s.zoneColors[i] = gt(r, cfg.upperThresh) ? cfg.zoneGreen : lt(r, cfg.lowerThresh) ? cfg.zoneRed : cfg.zoneGrey;
      s.upperPlot[i] = { time: t, value: v.upperLevel, color: cfg.upperColor };
      s.lowerPlot[i] = { time: t, value: v.lowerLevel, color: cfg.lowerColor };
      if (crossUp) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: close, shape: "circle", color: cfg.upperColor, size: "tiny", id: "shape0" });
      }
      if (crossDown) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: close, shape: "circle", color: cfg.lowerColor, size: "tiny", id: "shape1" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.upperPlot.slice(), plot1: s.lowerPlot.slice() },
        // fill(pUpper, pLower, color = zoneColor, title = "RSI Zone")
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "RSI Zone" }, colors: s.zoneColors.slice() }],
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
var RsiZoneStepLines = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiZoneStepLines,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
