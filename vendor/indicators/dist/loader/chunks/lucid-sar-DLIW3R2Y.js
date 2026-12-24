import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/lucid-sar.ts
var defaultInputs = {
  start: 0.02,
  inc: 0.02,
  max: 0.2
};
var inputConfig = [
  { id: "start", type: "float", title: "Start", defval: 0.02, min: 1e-3, step: 0.01 },
  { id: "inc", type: "float", title: "Increment", defval: 0.02, min: 1e-3, step: 0.01 },
  { id: "max", type: "float", title: "Max", defval: 0.2, min: 0.01, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "SAR Up", color: "#26A69A", lineWidth: 2, style: "circles" },
  { id: "plot1", title: "SAR Down", color: "#EF5350", lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Lucid SAR",
  shortTitle: "LSAR",
  overlay: true
};
function study(inputs) {
  const { start, inc, max } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        sarArr: [],
        sarDirArr: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: { af: start, ep: NaN },
        lists: [],
        series: []
      };
      s.series = [s.sarArr, s.sarDirArr, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const sarArr = s.sarArr;
      const sarDirArr = s.sarDirArr;
      const time = bars[i].time;
      if (i === 0) {
        v.ep = bars[0].high;
        sarArr[0] = bars[0].low;
        sarDirArr[0] = 1;
        s.plot0[0] = { time, value: NaN };
        s.plot1[0] = { time, value: NaN };
        return;
      }
      let af = v.af;
      let ep = v.ep;
      const b = bars[i];
      const prevDir = sarDirArr[i - 1];
      const prevSar = sarArr[i - 1];
      let sar = prevSar + af * (ep - prevSar);
      if (prevDir === 1) {
        sar = Math.min(sar, bars[i - 1].low);
        if (i >= 2)
          sar = Math.min(sar, bars[i - 2].low);
        if (b.low < sar) {
          sarDirArr[i] = -1;
          sar = ep;
          ep = b.low;
          af = start;
        } else {
          sarDirArr[i] = 1;
          if (b.high > ep) {
            ep = b.high;
            af = Math.min(af + inc, max);
          }
        }
      } else {
        sar = Math.max(sar, bars[i - 1].high);
        if (i >= 2)
          sar = Math.max(sar, bars[i - 2].high);
        if (b.high > sar) {
          sarDirArr[i] = 1;
          sar = ep;
          ep = b.high;
          af = start;
        } else {
          sarDirArr[i] = -1;
          if (b.low < ep) {
            ep = b.low;
            af = Math.min(af + inc, max);
          }
        }
      }
      sarArr[i] = sar;
      v.af = af;
      v.ep = ep;
      s.plot0[i] = { time, value: sarDirArr[i] === 1 ? sar : NaN };
      s.plot1[i] = { time, value: sarDirArr[i] === -1 ? sar : NaN };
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
var LucidSar = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LucidSar,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
