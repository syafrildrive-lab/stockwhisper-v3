import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-momentum-oscillator.ts
var defaultInputs = {
  firstLength: 35,
  secondLength: 20,
  signalLength: 10
};
var inputConfig = [
  { id: "firstLength", type: "int", title: "1st Smoothing", defval: 35, min: 1 },
  { id: "secondLength", type: "int", title: "2nd Smoothing", defval: 20, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "PMO", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#EF5350", lineWidth: 1 },
  { id: "plot2", title: "Histogram", color: "#787B86", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Price Momentum Oscillator",
  shortTitle: "PMO",
  overlay: false
};
function study(inputs) {
  const { firstLength, secondLength, signalLength } = { ...defaultInputs, ...inputs };
  const alpha1 = 2 / firstLength;
  const alpha2 = 2 / secondLength;
  const alpha3 = 2 / signalLength;
  const warmup = firstLength;
  return {
    init() {
      const s = {
        rocMA: [],
        pmo: [],
        signal: [],
        pmoData: [],
        signalData: [],
        histo: [],
        fillColors: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.rocMA, s.pmo, s.signal, s.pmoData, s.signalData, s.histo, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const roc = i > 0 && bars[i - 1].close !== 0 ? (bars[i].close - bars[i - 1].close) / bars[i - 1].close * 100 : 0;
      const rocMA = i === 0 ? roc : s.rocMA[i - 1] + (roc - s.rocMA[i - 1]) * alpha1;
      s.rocMA[i] = rocMA;
      const rocMA10 = 10 * rocMA;
      const pmo = i === 0 ? rocMA10 : s.pmo[i - 1] + (rocMA10 - s.pmo[i - 1]) * alpha2;
      s.pmo[i] = pmo;
      const signal = i === 0 ? pmo : s.signal[i - 1] + (pmo - s.signal[i - 1]) * alpha3;
      s.signal[i] = signal;
      s.pmoData[i] = { time, value: i < warmup ? NaN : pmo };
      s.signalData[i] = { time, value: i < warmup ? NaN : signal };
      if (i < warmup) {
        s.histo[i] = { time, value: NaN };
        s.fillColors[i] = "rgba(0,0,0,0)";
        return;
      }
      const d = pmo - signal;
      const dPrev = i > 0 ? s.pmo[i - 1] - s.signal[i - 1] : 0;
      let color;
      if (d > 0) {
        color = d > dPrev ? "#00E676" : "#26A69A";
      } else {
        color = d < dPrev ? "#EF5350" : "#FF9800";
      }
      s.histo[i] = { time, value: d, color };
      s.fillColors[i] = pmo > signal ? "rgba(38,166,154,0.2)" : "rgba(239,83,80,0.2)";
      s.barColors.push({ time, color });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.pmoData.slice(), "plot1": s.signalData.slice(), "plot2": s.histo.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: "rgba(38,166,154,0.2)" }, colors: s.fillColors.slice() }],
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dotted", title: "Zero" } },
          { value: 2.5, options: { color: "#787B86", linestyle: "dashed", title: "OB Level" } },
          { value: -2.5, options: { color: "#787B86", linestyle: "dashed", title: "OS Level" } }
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
var PriceMomentumOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PriceMomentumOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
