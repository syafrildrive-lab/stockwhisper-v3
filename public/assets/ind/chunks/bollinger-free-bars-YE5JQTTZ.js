import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bollinger-free-bars.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  mult: 2,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "\u5468\u671F", defval: 20 },
  { id: "mult", type: "float", title: "\u6807\u51C6\u5DEE\u500D\u6570", defval: 2 },
  { id: "src", type: "source", title: "\u6570\u636E\u6E90", defval: "close" }
];
var UPPER_COLOR = String(color.new("#2196F3", 70));
var LOWER_COLOR = String(color.new("#FF9800", 70));
var HALF_COLOR = String(color.new(color.blue, 0));
var UP_FLAG_COLOR = String(color.new(color.red, 0));
var DN_FLAG_COLOR = String(color.new(color.green, 0));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: UPPER_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: LOWER_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Bollinger Free Bars",
  shortTitle: "Bollinger Free Bars",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const basis = new WindowSma(cfg.length);
      const dev = new WindowStdev(cfg.length);
      const s = { basis, dev, upperData: [], lowerData: [], markers: [], steps: [basis, dev], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.upperData, s.lowerData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const basis = s.basis.step(v);
      const dev = s.dev.step(v);
      const u = basis + dev * cfg.mult;
      const l = basis - dev * cfg.mult;
      s.upperData[i] = { time: b.time, value: u, color: UPPER_COLOR };
      s.lowerData[i] = { time: b.time, value: l, color: LOWER_COLOR };
      if (gt(b.open, u) && gt(b.close, u)) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: HALF_COLOR, size: "small" });
      }
      if (lt(b.open, l) && lt(b.close, l)) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: HALF_COLOR, size: "small" });
      }
      if (gt(b.high, u) && gt(b.low, u)) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "flag", color: UP_FLAG_COLOR, size: "small" });
      }
      if (lt(b.high, l) && lt(b.low, l)) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "flag", color: DN_FLAG_COLOR, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.upperData.slice(), plot1: s.lowerData.slice() },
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
var BollingerFreeBars = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BollingerFreeBars,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
