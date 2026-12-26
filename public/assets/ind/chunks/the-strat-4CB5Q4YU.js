import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/the-strat.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "The Strat",
  shortTitle: "The Strat",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var bullColor = color.green;
var bearColor = color.red;
var insideColor = String(color.new("#F6BE00", 0));
var outsideColor = color.fuchsia;
var plotchar = (markers, time, text, c, id) => markers.push({ time, position: "belowBar", shape: "circle", color: "transparent", text, textColor: c, id });
function study() {
  return {
    init() {
      const s = { markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const { time, high, low } = bars[i];
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      const isInsideBar = le(high, high1) && ge(low, low1);
      const isTwoUpBar = gt(high, high1) && ge(low, low1);
      const isTwoDownBar = lt(low, low1) && le(high, high1);
      const isThreeBar = gt(high, high1) && lt(low, low1);
      if (isInsideBar)
        plotchar(s.markers, time, "1", insideColor, "char0");
      if (isTwoUpBar)
        plotchar(s.markers, time, "2", bullColor, "char1");
      if (isTwoDownBar)
        plotchar(s.markers, time, "2", bearColor, "char2");
      if (isThreeBar)
        plotchar(s.markers, time, "3", outsideColor, "char3");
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var TheStrat = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TheStrat,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
