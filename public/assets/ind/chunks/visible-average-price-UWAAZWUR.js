import {
  visibleRangeOf
} from "./chunk-H55OUSQC.js";

// src/standard/visible-average-price.ts
import { array, getSource } from "oakscriptjs";
var defaultInputs = {
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Avg Price", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Visible Average Price",
  shortTitle: "Avg Price",
  overlay: true
};
var usesVisibleRange = true;
var PLOT_OFFSET = -1e5;
function calculate(bars, inputs = {}, chart) {
  const { src } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const { leftTime, rightTime } = visibleRangeOf(bars, chart);
  const srcVals = array.new_float();
  const values = getSource(bars, src);
  bars.forEach((b, i) => {
    const t = b.time * toMs;
    if (t >= leftTime && t <= rightTime)
      array.unshift(srcVals, values[i]);
  });
  const last = n > 0 ? array.avg(srcVals) : NaN;
  const shownBar = n - 1 + PLOT_OFFSET;
  const plot0 = bars.map((b, j) => ({ time: b.time, value: j === shownBar ? last : NaN }));
  const lines = [];
  if (Number.isFinite(last)) {
    lines.push({
      time1: bars[0].time,
      price1: last,
      time2: bars[n - 1].time,
      price2: last,
      color: "#787B86",
      width: 1,
      style: "dashed",
      extend: "both"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    lines
  };
}
var VisibleAveragePrice = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  usesVisibleRange
};
export {
  VisibleAveragePrice,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
