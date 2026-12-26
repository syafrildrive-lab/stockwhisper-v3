import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/colored-volume.ts
var defaultInputs = {
  lookback: 10,
  showMA: false,
  lengthMA: 20
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback", defval: 10, min: 1 },
  { id: "showMA", type: "bool", title: "Show MA", defval: false },
  { id: "lengthMA", type: "int", title: "MA Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: "#787B86", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume MA", color: "#800000", lineWidth: 2 }
];
var metadata = {
  title: "Colored Volume Bars",
  shortTitle: "CVolBars",
  overlay: false
};
function study(inputs) {
  const { lookback, showMA, lengthMA } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(lengthMA);
      const s = { sma, data: [], maData: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.series = [s.data, s.maData];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const vol = bar.volume ?? 0;
      if (i < lookback) {
        s.data[i] = { time: bar.time, value: vol, color: "#808080" };
      } else {
        const prevClose = bars[i - lookback].close;
        const prevVol = bars[i - lookback].volume ?? 0;
        const priceUp = bar.close > prevClose;
        const volUp = vol > prevVol;
        let color;
        if (priceUp && volUp)
          color = "#00FF00";
        else if (!priceUp && volUp)
          color = "#FF0000";
        else if (priceUp && !volUp)
          color = "#0000FF";
        else if (!priceUp && !volUp)
          color = "#FFA500";
        else
          color = "#808080";
        s.data[i] = { time: bar.time, value: vol, color };
      }
      s.maData[i] = { time: bar.time, value: showMA ? s.sma.step(vol) : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.data.slice(), "plot1": s.maData.slice() }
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
var ColoredVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ColoredVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
