import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-and-di.ts
var defaultInputs = {
  len: 14,
  th: 20
};
var inputConfig = [
  { id: "len", type: "int", title: "len", defval: 14 },
  { id: "th", type: "int", title: "th", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "DI+", color: "#4CAF50", lineWidth: 1 },
  { id: "plot1", title: "DI-", color: "#FF5252", lineWidth: 1 },
  { id: "plot2", title: "ADX", color: "#311B92", lineWidth: 1 }
];
var metadata = {
  title: "ADX and DI for v4",
  shortTitle: "ADX and DI for v4",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, th } = cfg;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const adx = new WindowSma(len);
      const s = {
        adx,
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [adx],
        vars: { sTr: 0, sPlus: 0, sMinus: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const { high, low } = b;
      const pc = i > 0 ? bars[i - 1].close : 0;
      const ph = i > 0 ? bars[i - 1].high : 0;
      const pl = i > 0 ? bars[i - 1].low : 0;
      const tr = Math.max(Math.max(high - low, Math.abs(high - pc)), Math.abs(low - pc));
      const up = high - ph;
      const down = pl - low;
      const dmPlus = gt(up, down) ? Math.max(up, 0) : 0;
      const dmMinus = gt(down, up) ? Math.max(down, 0) : 0;
      v.sTr = v.sTr - v.sTr / len + tr;
      v.sPlus = v.sPlus - v.sPlus / len + dmPlus;
      v.sMinus = v.sMinus - v.sMinus / len + dmMinus;
      const diPlus = v.sPlus / v.sTr * 100;
      const diMinus = v.sMinus / v.sTr * 100;
      const dx = Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100;
      const adx = s.adx.step(dx) ?? NaN;
      s.plot0[i] = { time: b.time, value: fin(diPlus) };
      s.plot1[i] = { time: b.time, value: fin(diMinus) };
      s.plot2[i] = { time: b.time, value: fin(adx) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        // Pine v4 color.black; hline default style: dashed
        hlines: [{ value: th, options: { color: "#363A45", linestyle: "dashed", linewidth: 1 } }]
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
var AdxAndDi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdxAndDi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
