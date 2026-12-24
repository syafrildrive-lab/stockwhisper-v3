import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-band-cloud-with-overextension-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 100,
  source: "close",
  innerDeviation: 1,
  outerDeviation: 2.5,
  showCenterLine: true,
  showBandCloud: true,
  showMarkers: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Basis Length", defval: 100, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "innerDeviation", type: "float", title: "Inner Band Deviation", defval: 1, min: 0.1, step: 0.1 },
  { id: "outerDeviation", type: "float", title: "Outer Band Deviation", defval: 2.5, min: 0.1, step: 0.1 },
  { id: "showCenterLine", type: "bool", title: "Show Center Line?", defval: true },
  { id: "showBandCloud", type: "bool", title: "Show Volatility Cloud?", defval: true },
  { id: "showMarkers", type: "bool", title: "Show Overextension Markers?", defval: true }
];
var UPPER_INNER_COL = String(color.rgb(255, 120, 120));
var LOWER_INNER_COL = String(color.rgb(90, 190, 90));
var plotConfig = [
  { id: "plot0", title: "Upper Outer Band", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "Upper Inner Band", color: UPPER_INNER_COL, lineWidth: 1 },
  { id: "plot2", title: "Center Line", color: color.blue, lineWidth: 2 },
  { id: "plot3", title: "Lower Inner Band", color: LOWER_INNER_COL, lineWidth: 1 },
  { id: "plot4", title: "Lower Outer Band", color: color.lime, lineWidth: 2 }
];
var metadata = {
  title: "Volatility Band Cloud with Overextension Signals",
  shortTitle: "VB Cloud Signals",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const basis = new WindowSma(cfg.length);
      const dev = new WindowStdev(cfg.length);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        basis,
        dev,
        over,
        under,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        markers: [],
        steps: [basis, dev, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const src = value(bars[i]);
      const basis = s.basis.step(src);
      const dev = s.dev.step(src);
      const upperOuter = basis + cfg.outerDeviation * dev;
      const upperInner = basis + cfg.innerDeviation * dev;
      const lowerInner = basis - cfg.innerDeviation * dev;
      const lowerOuter = basis - cfg.outerDeviation * dev;
      const upperTag = s.over.step(src, upperOuter);
      const lowerTag = s.under.step(src, lowerOuter);
      s.plot0[i] = { time, value: upperOuter, color: color.red };
      s.plot1[i] = { time, value: upperInner, color: UPPER_INNER_COL };
      s.plot2[i] = { time, value: cfg.showCenterLine ? basis : NaN, color: color.blue };
      s.plot3[i] = { time, value: lowerInner, color: LOWER_INNER_COL };
      s.plot4[i] = { time, value: lowerOuter, color: color.lime };
      if (!cfg.showMarkers)
        return;
      if (upperTag) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          text: "Upper",
          textColor: color.red,
          size: "small"
        });
      }
      if (lowerTag) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.green,
          text: "Lower",
          textColor: color.green,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const fillCol = (c, tr) => new Array(n).fill(cfg.showBandCloud ? String(color.new(c, tr)) : "transparent");
      const fills = [
        { plot1: "plot0", plot2: "plot1", options: { title: "Upper Extension Zone" }, colors: fillCol(color.red, 88) },
        { plot1: "plot1", plot2: "plot2", options: { title: "Upper Neutral Zone" }, colors: fillCol(color.red, 95) },
        { plot1: "plot2", plot2: "plot3", options: { title: "Lower Neutral Zone" }, colors: fillCol(color.green, 95) },
        { plot1: "plot3", plot2: "plot4", options: { title: "Lower Extension Zone" }, colors: fillCol(color.green, 88) }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice(),
          plot3: s.plot3.slice(),
          plot4: s.plot4.slice()
        },
        fills,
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
var VolatilityBandCloudWithOverextensionSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolatilityBandCloudWithOverextensionSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
