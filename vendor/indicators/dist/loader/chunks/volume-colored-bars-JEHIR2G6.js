import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-colored-bars.ts
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "MA Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: "#787B86", lineWidth: 4, style: "columns" }
];
var metadata = {
  title: "Volume Colored Bars",
  shortTitle: "VCBars",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(length);
      const s = { sma, plot0: [], barColors: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const vol = bar.volume ?? 0;
      const avg = s.sma.step(vol) ?? 0;
      const isUp = bar.close > bar.open;
      const isAboveAvg = vol > avg;
      let color;
      if (isUp && isAboveAvg)
        color = "#26A69A";
      else if (isUp && !isAboveAvg)
        color = "#80CBC4";
      else if (!isUp && isAboveAvg)
        color = "#EF5350";
      else
        color = "#EF9A9A";
      s.plot0[i] = { time: bar.time, value: vol, color };
      let barColor;
      if (!isUp && vol > avg * 1.5)
        barColor = "#800000";
      else if (!isUp && vol >= avg * 0.5 && vol <= avg * 1.5)
        barColor = "#FF0000";
      else if (!isUp && vol < avg * 0.5)
        barColor = "#FF9800";
      else if (isUp && vol > avg * 1.5)
        barColor = "#006400";
      else if (isUp && vol >= avg * 0.5 && vol <= avg * 1.5)
        barColor = "#00FF00";
      else if (isUp && vol < avg * 0.5)
        barColor = "#7FFFD4";
      else
        barColor = "#787B86";
      s.barColors[i] = { time: bar.time, color: barColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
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
var VolumeColoredBars = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeColoredBars,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
