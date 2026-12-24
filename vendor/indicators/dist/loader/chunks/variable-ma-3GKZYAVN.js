import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/variable-ma.ts
var defaultInputs = {
  length: 6,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 6, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "VMA", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Variable Moving Average",
  shortTitle: "VMA",
  overlay: true
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const k = 2 / (length + 1);
  const invLen = 1 / length;
  const warmup = length * 3;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        srcArr: [],
        vmaArr: [],
        plot0: [],
        barColors: [],
        steps: [],
        vars: { pdmS: 0, mdmS: 0, prevVMA: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.srcArr, s.vmaArr, s.plot0];
      return s;
    },
    bar(st, i, bars) {
      const v = st.vars;
      const srcV = value(bars[i]);
      st.srcArr[i] = srcV;
      const sv = srcV ?? 0;
      const sPrev = i > 0 ? st.srcArr[i - 1] ?? 0 : sv;
      const pdm = Math.max(sv - sPrev, 0);
      const mdm = Math.max(sPrev - sv, 0);
      let vmaV;
      if (i === 0) {
        v.pdmS = pdm;
        v.mdmS = mdm;
        v.prevVMA = sv;
        vmaV = sv;
      } else {
        v.pdmS = v.pdmS * (1 - invLen) + pdm * invLen;
        v.mdmS = v.mdmS * (1 - invLen) + mdm * invLen;
        const sumDM = v.pdmS + v.mdmS;
        const pdi = sumDM !== 0 ? v.pdmS / sumDM : 0;
        const mdi = sumDM !== 0 ? v.mdmS / sumDM : 0;
        const sumDI = pdi + mdi;
        const vI = sumDI !== 0 ? Math.abs(pdi - mdi) / sumDI : 0;
        vmaV = k * vI * sv + (1 - k * vI) * v.prevVMA;
        v.prevVMA = vmaV;
      }
      st.vmaArr[i] = vmaV;
      const time = bars[i].time;
      if (i < warmup) {
        st.plot0[i] = { time, value: NaN };
        return;
      }
      const prev = st.vmaArr[i - 1];
      let color;
      if (vmaV > prev)
        color = "#26A69A";
      else if (vmaV < prev)
        color = "#EF5350";
      else
        color = "#9C27B0";
      st.plot0[i] = { time, value: vmaV, color };
      if (vmaV > prev)
        st.barColors.push({ time, color: "#26A69A" });
      else if (vmaV < prev)
        st.barColors.push({ time, color: "#EF5350" });
      else
        st.barColors.push({ time, color: "#2196F3" });
    },
    result(st) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": st.plot0.slice() },
        barColors: st.barColors.slice()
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
var VariableMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VariableMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
