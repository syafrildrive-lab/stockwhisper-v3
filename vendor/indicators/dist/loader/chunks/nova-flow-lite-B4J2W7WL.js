import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nova-flow-lite.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var COL_UP = String(color.new(color.teal, 0));
var COL_DOWN = String(color.new(color.red, 0));
var ZONE_LINE = String(color.new(color.gray, 90));
var ZONE_FILL = String(color.new(color.gray, 94));
var plotConfig = [
  { id: "plot0", title: "Flow Glow", color: String(color.new(COL_UP, 80)), lineWidth: 8 },
  { id: "plot1", title: "Flow Line", color: COL_UP, lineWidth: 3 },
  // Untitled in Pine (title "")
  { id: "plot2", title: "Upper Band", color: ZONE_LINE, lineWidth: 1 },
  { id: "plot3", title: "Lower Band", color: ZONE_LINE, lineWidth: 1 }
];
var metadata = {
  title: "Nova Flow Free v2.1",
  shortTitle: "Nova Flow Free",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study() {
  const val = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const fast = taStep.ema(34);
      const slow = taStep.ema(55);
      const basis = new WindowSma(34);
      const dev = new WindowStdev(34);
      const s = {
        fast,
        slow,
        basis,
        dev,
        flowColor: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [fast, slow, basis, dev],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.flowColor, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const fast = s.fast.step(close);
      const slow = s.slow.step(close);
      const basis = s.basis.step(close);
      const dev = s.dev.step(close);
      const flowColor = gt(fast, slow) ? COL_UP : COL_DOWN;
      s.flowColor[i] = flowColor;
      s.plot0[i] = { time: b.time, value: val(fast), color: String(color.new(flowColor, 80)) };
      s.plot1[i] = { time: b.time, value: val(fast), color: flowColor };
      s.plot2[i] = { time: b.time, value: val(basis + dev), color: ZONE_LINE };
      s.plot3[i] = { time: b.time, value: val(basis - dev), color: ZONE_LINE };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.flowColor.map((c) => String(color.new(c, 90))) },
          { plot1: "plot2", plot2: "plot3", options: { color: ZONE_FILL } }
        ]
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var NovaFlowLite = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NovaFlowLite,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
