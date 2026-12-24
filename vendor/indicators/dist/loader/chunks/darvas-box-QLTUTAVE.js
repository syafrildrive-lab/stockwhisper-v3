import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/darvas-box.ts
var defaultInputs = {
  boxLength: 5
};
var inputConfig = [
  { id: "boxLength", type: "int", title: "Box Length", defval: 5, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Box Top", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Box Bottom", color: "#EF5350", lineWidth: 2 }
];
var metadata = {
  title: "Darvas Box",
  shortTitle: "Darvas",
  overlay: true
};
function study(inputs) {
  const { boxLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hh = new WindowExtreme(false, boxLength);
      const ll = new WindowExtreme(true, boxLength);
      const s = {
        hh,
        ll,
        plot0: [],
        plot1: [],
        steps: [hh, ll],
        vars: { boxTop: NaN, boxBot: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const hhv = s.hh.step(bar.high);
      const llv = s.ll.step(bar.low);
      const v = s.vars;
      if (i >= boxLength) {
        const hh = hhv ?? bar.high;
        const ll = llv ?? bar.low;
        if (bar.high >= hh) {
          v.boxTop = bar.high;
          v.boxBot = ll;
        } else if (!isNaN(v.boxTop)) {
          if (bar.close > v.boxTop) {
            v.boxTop = bar.high;
            v.boxBot = ll;
          } else if (bar.close < v.boxBot) {
            v.boxTop = hh;
            v.boxBot = ll;
          }
        }
      }
      s.plot0[i] = { time: bar.time, value: i < boxLength ? NaN : v.boxTop };
      s.plot1[i] = { time: bar.time, value: i < boxLength ? NaN : v.boxBot };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() }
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
var DarvasBox = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DarvasBox,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
