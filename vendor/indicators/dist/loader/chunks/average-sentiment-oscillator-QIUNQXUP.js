import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/average-sentiment-oscillator.ts
var defaultInputs = {
  length: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Bulls", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Bears", color: "#EF5350", lineWidth: 2 }
];
var hlineConfig = [
  { value: 50, options: { color: "#787B86", linestyle: "dashed", title: "Midline" } }
];
var metadata = {
  title: "Average Sentiment Oscillator",
  shortTitle: "ASO",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const bull = new WindowSma(length);
      const bear = new WindowSma(length);
      const s = { bull, bear, bullPlot: [], bearPlot: [], steps: [bull, bear], vars: {}, lists: [], series: [] };
      s.series = [s.bullPlot, s.bearPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rawBull = b.close >= b.open ? 1 : 0;
      const rawBear = b.close < b.open ? 1 : 0;
      const bullV = s.bull.step(rawBull) * 100;
      const bearV = s.bear.step(rawBear) * 100;
      s.bullPlot[i] = { time: b.time, value: i < warmup || bullV == null ? NaN : bullV };
      s.bearPlot[i] = { time: b.time, value: i < warmup || bearV == null ? NaN : bearV };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.bullPlot.slice(), "plot1": s.bearPlot.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.value, options: h.options }))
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
var AverageSentimentOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AverageSentimentOscillator,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
