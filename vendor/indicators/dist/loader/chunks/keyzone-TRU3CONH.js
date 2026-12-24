import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/keyzone.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Ultra Fast Lower Keyzone", color: color.lime, lineWidth: 1, style: "stepline" },
  { id: "plot1", title: "Ultra Fast Upper Keyzone", color: color.lime, lineWidth: 1, style: "stepline" },
  { id: "plot2", title: "Fast Lower Keyzone", color: color.green, lineWidth: 1, style: "stepline" },
  { id: "plot3", title: "Fast Upper Keyzone", color: color.green, lineWidth: 1, style: "stepline" },
  { id: "plot4", title: "Slow Lower Keyzone", color: color.orange, lineWidth: 1, style: "stepline" },
  { id: "plot5", title: "Slow Upper Keyzone", color: color.orange, lineWidth: 1, style: "stepline" },
  { id: "plot6", title: "Ultra Slow Lower Keyzone", color: color.red, lineWidth: 1, style: "stepline" },
  { id: "plot7", title: "Ultra Slow Upper Keyzone", color: color.red, lineWidth: 1, style: "stepline" }
];
var metadata = {
  title: "Keyzone",
  shortTitle: "Keyzone",
  overlay: true
};
function study() {
  const lengths = [3, 8, 21, 89];
  return {
    init() {
      const s = {
        ext: lengths.flatMap((len) => [new WindowExtreme(true, len), new WindowExtreme(false, len)]),
        vals: Array.from({ length: 8 }, () => []),
        plots: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = s.ext;
      s.series = [...s.vals, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      for (let k = 0; k < 8; k++) {
        s.vals[k][i] = s.ext[k].step(k % 2 === 0 ? b.low : b.high);
        s.plots[k][i] = { time: b.time, value: i > 0 ? s.vals[k][i - 1] : NaN };
      }
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var Keyzone = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Keyzone,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
