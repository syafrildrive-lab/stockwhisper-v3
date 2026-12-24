// src/standard/mcginley-dynamic.ts
import { getSourceSeries, ta } from "oakscriptjs";
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 14, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "McGinley Dynamic", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "McGinley Dynamic",
  shortTitle: "McGinley Dynamic",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { length } = { ...defaultInputs, ...inputs };
  const sourceArr = getSourceSeries(bars, "close").toArray().map((v) => v ?? NaN);
  const ema = ta.ema(getSourceSeries(bars, "close"), length).toArray().map((v) => v ?? NaN);
  const mdArr = new Array(bars.length);
  let prev = NaN;
  for (let i = 0; i < bars.length; i++) {
    const s0 = sourceArr[i];
    prev = Number.isNaN(prev) ? ema[i] : prev + (s0 - prev) / (length * Math.pow(s0 / prev, 4));
    mdArr[i] = prev;
  }
  const plotData = mdArr.map((value, i) => ({
    time: bars[i].time,
    value: Number.isFinite(value) ? value : NaN
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plotData }
  };
}
var McGinleyDynamic = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  McGinleyDynamic,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
