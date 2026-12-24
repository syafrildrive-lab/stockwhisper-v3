import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/binary-option-arrows.ts
var defaultInputs = {
  expiry: 1
};
var inputConfig = [
  { id: "expiry", type: "int", title: "Expiry", defval: 1, min: 1 }
];
var plotConfig = [];
var arrowConfig = [
  { id: "arrow0", title: "Arrows", colorup: "#00FF00", colordown: "#FF0000", minheight: 10, maxheight: 10 }
];
var metadata = {
  title: "Binary Options Arrows (example) [TheMightyChicken]",
  shortTitle: "BOA",
  overlay: true
};
var lime = "#00FF00";
var red = "#FF0000";
var winBg = "rgba(0, 255, 0, 0.3)";
var loseBg = "rgba(255, 0, 0, 0.3)";
function study(inputs) {
  const { expiry } = { ...defaultInputs, ...inputs };
  const E = Math.max(1, Math.floor(expiry));
  return {
    init() {
      const s = { call: [], put: [], arrows: [], bgColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.arrows, s.bgColors];
      s.series = [s.call, s.put];
      return s;
    },
    bar(s, i, bars) {
      let put = false;
      let call = false;
      if (i >= 5) {
        const b = bars[i];
        const p = bars[i - 1];
        const open5 = bars[i - 5].open;
        put = p.close > p.open && b.open > b.close && b.open <= p.close && p.open <= b.close && b.open - b.close < p.close - p.open && open5 < b.open;
        call = p.open > p.close && b.close > b.open && b.close <= p.open && p.close <= b.open && b.close - b.open < p.open - p.close && open5 > b.open;
      }
      s.call[i] = call;
      s.put[i] = put;
      const t = bars[i].time;
      const arrow = (call ? 1 : 0) - (put ? 1 : 0);
      if (arrow !== 0)
        s.arrows.push({ time: t, id: "arrow0", value: arrow, color: arrow > 0 ? lime : red });
      if (i >= E) {
        const cE = bars[i - E].close;
        const c = bars[i].close;
        const win = s.call[i - E] && cE < c || s.put[i - E] && cE > c;
        const lose = s.call[i - E] && cE >= c || s.put[i - E] && cE <= c;
        if (win)
          s.bgColors.push({ id: "bgcolor0", time: t, color: winBg });
        else if (lose)
          s.bgColors.push({ id: "bgcolor0", time: t, color: loseBg });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        arrows: s.arrows.slice(),
        bgColors: s.bgColors.slice()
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
var BinaryOptionArrows = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, arrowConfig };
export {
  BinaryOptionArrows,
  arrowConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
