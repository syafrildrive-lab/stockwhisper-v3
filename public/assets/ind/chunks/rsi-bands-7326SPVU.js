import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-bands.ts
var defaultInputs = {
  obLevel: 70,
  osLevel: 30,
  length: 14,
  src: "close"
};
var inputConfig = [
  { id: "obLevel", type: "int", title: "RSI Overbought", defval: 70, min: 50, max: 100 },
  { id: "osLevel", type: "int", title: "RSI Oversold", defval: 30, min: 0, max: 50 },
  { id: "length", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: "#EF5350", lineWidth: 2 },
  { id: "plot1", title: "Support", color: "#26A69A", lineWidth: 2 },
  { id: "plot2", title: "RSI Midline", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "RSI Bands",
  shortTitle: "RSIB",
  overlay: true
};
function study(inputs) {
  const { obLevel, osLevel, length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const ep = 2 * length - 1;
  const mult = 2 / (ep + 1);
  const warmup = ep;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        vars: { auc: 0, adc: 0, prevSrc: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(st, i, bars) {
      const v = st.vars;
      const t = bars[i].time;
      const s = value(bars[i]) ?? 0;
      if (i >= 1) {
        const sp = v.prevSrc ?? 0;
        const up = Math.max(s - sp, 0);
        const dn = Math.max(sp - s, 0);
        if (i === 1) {
          v.auc = up;
          v.adc = dn;
        } else {
          v.auc = up * mult + v.auc * (1 - mult);
          v.adc = dn * mult + v.adc * (1 - mult);
        }
      }
      v.prevSrc = s;
      if (i < warmup) {
        st.plot0[i] = { time: t, value: NaN };
        st.plot1[i] = { time: t, value: NaN };
        st.plot2[i] = { time: t, value: NaN };
        return;
      }
      const auc = v.auc;
      const adc = v.adc;
      const x1 = (length - 1) * (adc * obLevel / (100 - obLevel) - auc);
      const ub = x1 >= 0 ? s + x1 : s + x1 * (100 - obLevel) / obLevel;
      const x2 = (length - 1) * (adc * osLevel / (100 - osLevel) - auc);
      const lb = x2 >= 0 ? s + x2 : s + x2 * (100 - osLevel) / osLevel;
      st.plot0[i] = { time: t, value: ub };
      st.plot1[i] = { time: t, value: lb };
      st.plot2[i] = { time: t, value: (ub + lb) / 2 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() }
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
var RSIBands = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RSIBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
