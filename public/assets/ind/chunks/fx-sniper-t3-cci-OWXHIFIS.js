import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fx-sniper-t3-cci.ts
var defaultInputs = {
  cciLength: 14,
  t3Length: 5,
  t3Factor: 0.618,
  src: "close"
};
var inputConfig = [
  { id: "cciLength", type: "int", title: "CCI Length", defval: 14, min: 1 },
  { id: "t3Length", type: "int", title: "T3 Length", defval: 5, min: 1 },
  { id: "t3Factor", type: "float", title: "T3 Factor", defval: 0.618, min: 0, max: 1, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "T3-CCI", color: "#2962FF", lineWidth: 2 },
  { id: "histogram", title: "CCIH", color: "#008000", lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "FX Sniper T3-CCI",
  shortTitle: "T3CCI",
  overlay: false
};
function study(inputs) {
  const { cciLength, t3Length, t3Factor, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const b = t3Factor;
  const b2 = b * b;
  const b3 = b2 * b;
  const c1 = -b3;
  const c2 = 3 * b2 + 3 * b3;
  const c3 = -6 * b2 - 3 * b - 3 * b3;
  const c4 = 1 + 3 * b + b3 + 3 * b2;
  const nn = Math.max(1, t3Length);
  const nr = 1 + 0.5 * (nn - 1);
  const w1 = 2 / (nr + 1);
  const w2 = 1 - w1;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sma = new WindowSma(cciLength);
      const s = {
        sma,
        e: [NaN, NaN, NaN, NaN, NaN, NaN],
        srcArr: [],
        plot0: [],
        histogram: [],
        barColors: [],
        steps: [sma],
        vars: { prev: [NaN, NaN, NaN, NaN, NaN, NaN], pos: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.srcArr, s.plot0, s.histogram];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v0 = value(bars[i]);
      s.srcArr[i] = v0;
      const sma = s.sma.step(v0);
      let cci;
      if (sma == null || i < cciLength - 1) {
        cci = NaN;
      } else {
        let sumDev = 0;
        for (let j = 0; j < cciLength; j++) {
          sumDev += Math.abs((s.srcArr[i - j] ?? 0) - sma);
        }
        const meanDev = sumDev / cciLength;
        cci = meanDev === 0 ? 0 : ((s.srcArr[i] ?? 0) - sma) / (0.015 * meanDev);
      }
      const prev = s.vars.prev;
      const e = s.e;
      let input = cci;
      for (let k = 0; k < 6; k++) {
        const p = prev[k];
        let r;
        if (isNaN(input)) {
          r = p;
        } else if (isNaN(p)) {
          prev[k] = input;
          r = input;
        } else {
          prev[k] = w1 * input + w2 * p;
          r = prev[k];
        }
        e[k] = r;
        input = r;
      }
      const t3 = i < cciLength - 1 || isNaN(e[5]) ? NaN : c1 * e[5] + c2 * e[4] + c3 * e[3] + c4 * e[2];
      s.plot0[i] = { time, value: isNaN(t3) ? NaN : t3 };
      s.histogram[i] = { time, value: isNaN(t3) ? NaN : t3, color: isNaN(t3) ? void 0 : t3 >= 0 ? "#008000" : "#FF0000" };
      if (!isNaN(t3)) {
        if (t3 > 0)
          s.vars.pos = 1;
        else if (t3 < 0)
          s.vars.pos = -1;
      }
      if (i >= cciLength - 1 && !isNaN(t3)) {
        const pos = s.vars.pos;
        const color = pos === 1 ? "#008000" : pos === -1 ? "#FF0000" : "#0000FF";
        s.barColors.push({ time, color });
      }
    },
    copyVars: (v) => ({ prev: v.prev.slice(), pos: v.pos }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "histogram": s.histogram.slice() },
        hlines: [
          { value: 0, options: { color: "#800080", linestyle: "solid", title: "Zero" } }
        ],
        barColors: s.barColors.slice()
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
var FXSniperT3CCI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FXSniperT3CCI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
