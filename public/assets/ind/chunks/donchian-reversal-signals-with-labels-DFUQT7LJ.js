import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/donchian-reversal-signals-with-labels.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length1: 20,
  length2: 34
};
var inputConfig = [
  { id: "length1", type: "int", title: "Donchian Channel Length 1", defval: 20 },
  { id: "length2", type: "int", title: "Donchian Channel Length 2", defval: 34 }
];
var plotConfig = [];
var metadata = {
  title: "Donchian Reversal Signals with Labels",
  shortTitle: "Donchian Reversal Signals with Labels",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var TEXT_COLOR = "#2962FF";
function study(inputs) {
  const { length1, length2 } = { ...defaultInputs, ...inputs };
  const num = (x) => x == null ? NaN : x;
  return {
    init() {
      const upper1 = new WindowExtreme(false, length1);
      const lower1 = new WindowExtreme(true, length1);
      const upper2 = new WindowExtreme(false, length2);
      const lower2 = new WindowExtreme(true, length2);
      const s = {
        upper1,
        lower1,
        upper2,
        lower2,
        markers: [],
        steps: [upper1, lower1, upper2, lower2],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const u1 = num(s.upper1.step(b.high));
      const l1 = num(s.lower1.step(b.low));
      const u2 = num(s.upper2.step(b.high));
      const l2 = num(s.lower2.step(b.low));
      if (i < 1)
        return;
      const p = bars[i - 1];
      const isGreen = gt(b.close, b.open);
      const isRed = lt(b.close, b.open);
      const prevIsGreen = gt(p.close, p.open);
      const prevIsRed = lt(p.close, p.open);
      const t = b.time;
      if (isGreen && prevIsRed && (le(p.low, l1) || le(p.low, l2))) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.yellow, text: "B", textColor: TEXT_COLOR, size: "auto" });
      }
      if (isRed && prevIsGreen && (ge(p.high, u1) || ge(p.high, u2))) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.green, text: "S", textColor: TEXT_COLOR, size: "auto" });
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
var DonchianReversalSignalsWithLabels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DonchianReversalSignalsWithLabels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
