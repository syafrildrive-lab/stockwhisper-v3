import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kiss-of-death.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "21 EMA", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "Kiss Of Death",
  shortTitle: "Kiss Of Death",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(_inputs) {
  return {
    init() {
      const ema = taStep.ema(21);
      const low2 = new WindowExtreme(true, 2);
      const s = { ema, low2, lowest2: [], emaData: [], markers: [], steps: [ema, low2], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.lowest2, s.emaData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ema21 = s.ema.step(b.close);
      s.lowest2[i] = s.low2.step(b.low);
      s.emaData[i] = { time: b.time, value: ema21, color: color.blue };
      if (i < 1)
        return;
      const prevLow = s.lowest2[i - 1];
      if (lt(b.close, ema21) && ge(bars[i - 1].close, ema21) && lt(b.low, prevLow)) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          size: "auto",
          text: "kiss_of_death",
          textColor: color.white
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.emaData.slice()
        },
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
var KissOfDeath = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KissOfDeath,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
