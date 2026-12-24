import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-stoch-highlight.ts
import { taStep } from "oakscriptjs";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var defaultInputs = {
  kLen: 14,
  kSmooth: 3,
  dSmooth: 3,
  upLine: 80,
  lowLine: 20,
  sbc: true,
  sbh: false,
  sch: false,
  sl: true,
  sac: false,
  sacl: false
};
var inputConfig = [
  { id: "kLen", type: "int", title: "Length for Stochastic", defval: 14, min: 1 },
  { id: "kSmooth", type: "int", title: "SmoothK for Stochastic", defval: 3, min: 1 },
  { id: "dSmooth", type: "int", title: "SmoothD for Stochastic", defval: 3, min: 1 },
  { id: "upLine", type: "int", title: "Upper Line Value", defval: 80, min: 50 },
  { id: "lowLine", type: "int", title: "Lower Line Value", defval: 20, min: 10 },
  { id: "sbc", type: "bool", title: "Show Price Bar Highlight", defval: true },
  { id: "sbh", type: "bool", title: "Show Background Highlight Above/Below", defval: false },
  { id: "sch", type: "bool", title: "Show Background Highlight Strict Cross", defval: false },
  { id: "sl", type: "bool", title: "Show B/S Letters Strict Cross", defval: true },
  { id: "sac", type: "bool", title: "Show Background Highlight Any Cross", defval: false },
  { id: "sacl", type: "bool", title: "Show B/S Letters Any Cross", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "CM Stochastic Highlight Bars",
  shortTitle: "CMStochHL",
  overlay: true
};
function study(inputs) {
  const { kLen, kSmooth, dSmooth, upLine, lowLine, sbc, sbh, sch, sl, sac, sacl } = { ...defaultInputs, ...inputs };
  const warmup = kLen + kSmooth + dSmooth;
  return {
    init() {
      taStep.stoch(kLen);
      const lowest = new WindowExtreme(true, kLen);
      const highest = new WindowExtreme(false, kLen);
      const kSma = new WindowSma(kSmooth);
      const dSma = new WindowSma(dSmooth);
      const s = {
        lowest,
        highest,
        kSma,
        dSma,
        barColors: [],
        bgColors: [],
        markers: [],
        steps: [lowest, highest, kSma, dSma],
        vars: { rawK: NaN, k1: NaN, d1: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors, s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const lo = s.lowest.step(b.low);
      const stoch = 100 * (b.close - lo) / (s.highest.step(b.high) - lo);
      if (!Number.isNaN(stoch))
        s.vars.rawK = stoch;
      const kVal = s.kSma.step(s.vars.rawK);
      const dVal = s.dSma.step(kVal);
      const v = s.vars;
      const k1 = v.k1;
      const d1 = v.d1;
      v.k1 = kVal;
      v.d1 = dVal;
      if (i < warmup)
        return;
      const aboveLine = gt(kVal, upLine);
      const belowLine = lt(kVal, lowLine);
      if (sbc) {
        if (aboveLine) {
          s.barColors.push({ id: "barcolor0", time, color: "#FF9800" });
        } else if (belowLine) {
          s.barColors.push({ id: "barcolor0", time, color: "#FF00FF" });
        }
      }
      if (sbh) {
        if (aboveLine) {
          s.bgColors.push({ id: "bgcolor0", time, color: "rgba(255, 0, 0, 0.30)" });
        }
        if (belowLine) {
          s.bgColors.push({ id: "bgcolor1", time, color: "rgba(0, 255, 0, 0.30)" });
        }
      }
      if (i < warmup + 1)
        return;
      if (isNaN(k1) || isNaN(d1))
        return;
      const crossUp = lt(k1, d1) && lt(k1, lowLine) && gt(kVal, dVal);
      const crossDn = gt(k1, d1) && gt(k1, upLine) && lt(kVal, dVal);
      const crossUpAll = lt(k1, d1) && gt(kVal, dVal);
      const crossDownAll = gt(k1, d1) && lt(kVal, dVal);
      if (sch) {
        if (crossUp) {
          s.bgColors.push({ id: "bgcolor2", time, color: "rgba(0, 255, 0, 0.60)" });
        }
        if (crossDn) {
          s.bgColors.push({ id: "bgcolor3", time, color: "rgba(255, 0, 0, 0.60)" });
        }
      }
      if (sac) {
        if (crossUpAll) {
          s.bgColors.push({ id: "bgcolor4", time, color: "rgba(0, 255, 0, 0.60)" });
        }
        if (crossDownAll) {
          s.bgColors.push({ id: "bgcolor5", time, color: "rgba(255, 0, 0, 0.60)" });
        }
      }
      if (sl) {
        if (crossUp) {
          s.markers.push({ id: "char0", time, position: "belowBar", shape: "labelUp", color: "#00FF00", text: "B" });
        }
        if (crossDn) {
          s.markers.push({ id: "char1", time, position: "aboveBar", shape: "labelDown", color: "#FF0000", text: "S" });
        }
      }
      if (sacl) {
        if (crossUpAll) {
          s.markers.push({ id: "char2", time, position: "belowBar", shape: "labelUp", color: "#00FF00", text: "B" });
        }
        if (crossDownAll) {
          s.markers.push({ id: "char3", time, position: "aboveBar", shape: "labelDown", color: "#FF0000", text: "S" });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
var CMStochHighlight = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMStochHighlight,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
