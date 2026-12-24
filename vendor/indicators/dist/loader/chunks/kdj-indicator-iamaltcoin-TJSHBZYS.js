import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kdj-indicator-iamaltcoin.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  ilong: 9,
  isig: 3
};
var inputConfig = [
  { id: "ilong", type: "int", title: "period", defval: 9 },
  { id: "isig", type: "int", title: "signal", defval: 3 }
];
var ORANGE = String(color.new("#FF7F00", 35));
var LIME = String(color.new("#00FF00", 35));
var FUCHSIA = String(color.new("#FF00FF", 35));
var BG_GREEN = String(color.new("#008000", 70));
var BG_RED = String(color.new("#FF0000", 70));
var plotConfig = [
  { id: "plot0", title: "K", color: ORANGE, lineWidth: 1 },
  { id: "plot1", title: "D", color: LIME, lineWidth: 1 },
  { id: "plot2", title: "J", color: FUCHSIA, lineWidth: 1 }
];
var barColorConfig = [{ id: "bgcolor0", kind: "bgcolor", title: "Background Color" }];
var metadata = {
  title: "KDJ Indicator - @iamaltcoin",
  shortTitle: "GM_V2_KDJ",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function bcwsma(src, l, m, prev) {
  const v = (m * src + (l - m) * (Number.isNaN(prev) ? 0 : prev)) / l;
  return Number.isFinite(v) ? v : NaN;
}
function study(inputs) {
  const { ilong, isig } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hi = new WindowExtreme(false, ilong);
      const lo = new WindowExtreme(true, ilong);
      const s = {
        hi,
        lo,
        plots: [[], [], []],
        bgColors: [],
        steps: [hi, lo],
        vars: { prevK: NaN, prevD: NaN },
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const h = s.hi.step(b.high);
      const l = s.lo.step(b.low);
      const rsv = 100 * ((b.close - l) / (h - l));
      const pK = bcwsma(rsv, isig, 1, v.prevK);
      const pD = bcwsma(pK, isig, 1, v.prevD);
      v.prevK = pK;
      v.prevD = pD;
      const pJ = 3 * pK - 2 * pD;
      s.plots[0][i] = { time: b.time, value: pK, color: ORANGE };
      s.plots[1][i] = { time: b.time, value: pD, color: LIME };
      s.plots[2][i] = { time: b.time, value: pJ, color: FUCHSIA };
      s.bgColors[i] = { id: "bgcolor0", time: b.time, color: gt(pJ, pD) ? BG_GREEN : BG_RED };
    },
    result(s) {
      const [plot0, plot1, plot2] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2 },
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
var KdjIndicatorIamaltcoin = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig
};
export {
  KdjIndicatorIamaltcoin,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
