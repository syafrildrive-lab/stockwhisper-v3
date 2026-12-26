import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-by-cobra.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  len: 3,
  len1: 1,
  th: 20
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 3 },
  { id: "len1", type: "int", title: "Length1", defval: 1 },
  { id: "th", type: "int", title: "threshold", defval: 20 }
];
var V1 = (hex) => String(color.new(hex, 35));
var DI_PLUS_COLOR = V1("#008000");
var DI_MINUS_COLOR = V1("#FF0000");
var ADX_COLOR = V1("#FFFFFF");
var plotConfig = [
  { id: "plot0", title: "DI+", color: DI_PLUS_COLOR, lineWidth: 3 },
  { id: "plot1", title: "DI-", color: DI_MINUS_COLOR, lineWidth: 3 },
  { id: "plot2", title: "ADX", color: ADX_COLOR, lineWidth: 1 }
];
var barColorConfig = Array.from({ length: 4 }, (_, k) => ({
  id: `bgcolor${k}`,
  kind: "bgcolor",
  title: "Background Color"
}));
var metadata = {
  title: "ADX and DI",
  shortTitle: "ADX and DI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var LIME_40 = String(color.new("#00FF00", 40));
var ORANGE_20 = String(color.new("#FF7F00", 20));
var GREEN_60 = String(color.new("#008000", 60));
var RED_60 = String(color.new("#FF0000", 60));
var truthy = (v) => !Number.isNaN(v) && v !== 0;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, len1, th } = cfg;
  return {
    init() {
      const adxSma = new WindowSma(len);
      const callSma = new WindowSma(len1);
      const putSma = new WindowSma(len1);
      const s = {
        adxSma,
        callSma,
        putSma,
        plot0: [],
        plot1: [],
        plot2: [],
        bgColors: [],
        steps: [adxSma, callSma, putSma],
        vars: { sTr: 0, sPlus: 0, sMinus: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low } = bars[i];
      const pc = i > 0 ? bars[i - 1].close : 0;
      const ph = i > 0 ? bars[i - 1].high : 0;
      const pl = i > 0 ? bars[i - 1].low : 0;
      const tr = Math.max(Math.max(high - low, Math.abs(high - pc)), Math.abs(low - pc));
      const dmPlus = gt(high - ph, pl - low) ? Math.max(high - ph, 0) : 0;
      const dmMinus = gt(pl - low, high - ph) ? Math.max(pl - low, 0) : 0;
      v.sTr = v.sTr - v.sTr / len + tr;
      v.sPlus = v.sPlus - v.sPlus / len + dmPlus;
      v.sMinus = v.sMinus - v.sMinus / len + dmMinus;
      const diPlus = v.sPlus / v.sTr * 100;
      const diMinus = v.sMinus / v.sTr * 100;
      const dx = Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100;
      const call = gt(diPlus, diMinus) ? 1 : 0;
      const put = gt(diMinus, diPlus) ? 1 : 0;
      const adx = s.adxSma.step(dx);
      const callAvg = s.callSma.step(call);
      const putAvg = s.putSma.step(put);
      const time = bars[i].time;
      if (gt(diMinus, 60))
        s.bgColors.push({ id: "bgcolor0", time, color: LIME_40 });
      if (gt(diPlus, 60))
        s.bgColors.push({ id: "bgcolor1", time, color: ORANGE_20 });
      if (truthy(callAvg))
        s.bgColors.push({ id: "bgcolor2", time, color: GREEN_60 });
      if (truthy(putAvg))
        s.bgColors.push({ id: "bgcolor3", time, color: RED_60 });
      s.plot0[i] = { time, value: fin(diPlus) };
      s.plot1[i] = { time, value: fin(diMinus) };
      s.plot2[i] = { time, value: fin(adx) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: th, options: { color: "#FFFFFF", linestyle: "dashed", linewidth: 1 } }],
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
var AdxByCobra = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig
};
export {
  AdxByCobra,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
