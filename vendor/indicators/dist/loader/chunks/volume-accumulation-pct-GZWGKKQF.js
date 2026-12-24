import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-accumulation-pct.ts
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "VA%", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "VAPI Histogram", color: "#787B86", lineWidth: 4, style: "histogram" },
  { id: "plotU", title: "DummyU", color: "#787B86", lineWidth: 1 },
  { id: "plotL", title: "DummyL", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Volume Accumulation Percentage",
  shortTitle: "VA%",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const smaVA = new WindowSma(length);
      const smaVol = new WindowSma(length);
      const s = {
        smaVA,
        smaVol,
        vaValues: [],
        plot0: [],
        plot1: [],
        plotU: [],
        plotL: [],
        steps: [smaVA, smaVol],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.vaValues, s.plot0, s.plot1, s.plotU, s.plotL];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const range = b.high - b.low;
      const vol = b.volume ?? 0;
      const va = range > 0 ? vol * (b.close - b.low - (b.high - b.close)) / range : 0;
      const smaVA = s.smaVA.step(va);
      const smaVol = s.smaVol.step(vol);
      const v = i < warmup || isNaN(smaVA) || isNaN(smaVol) || smaVol === 0 ? NaN : smaVA / smaVol * 100;
      s.vaValues[i] = v;
      s.plot0[i] = { time, value: isNaN(v) ? NaN : v };
      s.plot1[i] = { time, value: isNaN(v) ? NaN : v, color: v >= 0 ? "#787B86" : "#787B86" };
      if (isNaN(v)) {
        s.plotU[i] = { time, value: NaN };
        s.plotL[i] = { time, value: NaN };
      } else {
        const prev = i > 0 ? s.vaValues[i - 1] : 0;
        s.plotU[i] = { time, value: v < 0 ? 0 : v === 0 ? prev : v };
        s.plotL[i] = { time, value: v > 0 ? 0 : v === 0 ? prev : v };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plotU": s.plotU.slice(), "plotL": s.plotL.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ],
        fills: [
          { plot1: "plotU", plot2: "plot1", options: { color: "rgba(255, 0, 0, 0.5)" } },
          { plot1: "plotL", plot2: "plot1", options: { color: "rgba(0, 255, 0, 0.5)" } }
        ]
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
var VolumeAccumulationPct = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeAccumulationPct,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
