import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/impulse-macd.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lengthMA: 34,
  lengthSignal: 9,
  ebc: false
};
var inputConfig = [
  { id: "lengthMA", type: "int", title: "Length MA", defval: 34, min: 1 },
  { id: "lengthSignal", type: "int", title: "Length Signal", defval: 9, min: 1 },
  { id: "ebc", type: "bool", title: "Enable bar colors", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "ImpulseMACD", color: "#2962FF", lineWidth: 2, style: "histogram" },
  { id: "plot1", title: "Signal", color: "#800000", lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: "#0000FF", lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "Impulse MACD",
  shortTitle: "IMACD",
  overlay: false
};
function study(inputs) {
  const { lengthMA, lengthSignal, ebc } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hi = taStep.rma(lengthMA);
      const lo = taStep.rma(lengthMA);
      const ema1 = taStep.ema(lengthMA);
      const ema2 = taStep.ema(lengthMA);
      const s = {
        hi,
        lo,
        ema1,
        ema2,
        mdArr: [],
        mdPlot: [],
        sbPlot: [],
        shPlot: [],
        barColors: [],
        steps: [hi, lo, ema1, ema2],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.mdArr, s.mdPlot, s.sbPlot, s.shPlot, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = (b.high + b.low + b.close) / 3;
      const h = s.hi.step(b.high);
      const l = s.lo.step(b.low);
      const e1 = s.ema1.step(src);
      const e2 = s.ema2.step(e1);
      const m = e1 + (e1 - e2);
      let md;
      if (isNaN(m) || isNaN(h) || isNaN(l))
        md = NaN;
      else if (m > h)
        md = m - h;
      else if (m < l)
        md = m - l;
      else
        md = 0;
      s.mdArr[i] = md;
      let sb;
      if (i < lengthSignal - 1 || isNaN(md)) {
        sb = NaN;
      } else {
        let sum = 0;
        let count = 0;
        for (let j = 0; j < lengthSignal; j++) {
          const v = s.mdArr[i - j];
          if (!isNaN(v)) {
            sum += v;
            count++;
          }
        }
        sb = count > 0 ? sum / count : NaN;
      }
      const sh = isNaN(md) || isNaN(sb) ? NaN : md - sb;
      const color = src > m ? src > h ? "#00FF00" : "#008000" : src < l ? "#FF0000" : "#FF7F00";
      s.mdPlot[i] = { time, value: isNaN(md) ? NaN : md, color };
      s.sbPlot[i] = { time, value: isNaN(sb) ? NaN : sb };
      s.shPlot[i] = { time, value: isNaN(sh) ? NaN : sh };
      if (ebc)
        s.barColors[i] = { id: "barcolor0", time, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.mdPlot.slice(), "plot1": s.sbPlot.slice(), "plot2": s.shPlot.slice() },
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } }],
        barColors: ebc ? s.barColors.slice() : []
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
var ImpulseMACD = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ImpulseMACD,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
