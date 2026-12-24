import {
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/standard/pivot-points-high-low.ts
import {
  ta,
  str,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  Series
} from "oakscriptjs";
var defaultInputs = {
  leftLenH: 10,
  rightLenH: 10,
  textColorH: "#363A45",
  labelColorH: "#FFFFFF",
  leftLenL: 10,
  rightLenL: 10,
  textColorL: "#363A45",
  labelColorL: "#FFFFFF"
};
var LENGTH_GROUP = "LENGTH LEFT / RIGHT";
var COLOR_GROUP = "Text Color / Label Color";
var inputConfig = [
  { id: "leftLenH", type: "int", title: "Pivot High", defval: 10, min: 1, inline: "Pivot High", group: LENGTH_GROUP },
  { id: "rightLenH", type: "int", title: "/", defval: 10, min: 1, inline: "Pivot High", group: LENGTH_GROUP },
  { id: "textColorH", type: "color", title: "Pivot High", defval: "#363A45", inline: "Pivot High", group: COLOR_GROUP },
  { id: "labelColorH", type: "color", title: "", defval: "#FFFFFF", inline: "Pivot High", group: COLOR_GROUP },
  { id: "leftLenL", type: "int", title: "Pivot Low", defval: 10, min: 1, inline: "Pivot Low", group: LENGTH_GROUP },
  { id: "rightLenL", type: "int", title: "/", defval: 10, min: 1, inline: "Pivot Low", group: LENGTH_GROUP },
  { id: "textColorL", type: "color", title: "Pivot Low", defval: "#363A45", inline: "Pivot Low", group: COLOR_GROUP },
  { id: "labelColorL", type: "color", title: "", defval: "#FFFFFF", inline: "Pivot Low", group: COLOR_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Pivot Points High Low",
  shortTitle: "Pivots HL",
  overlay: true
};
var MAX_LABELS = 500;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), cfg.leftLenH, cfg.rightLenH).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), cfg.leftLenL, cfg.rightLenL).toArray();
  resetDrawings({ label: MAX_LABELS });
  const drawLabel = (i, offset, pivot, style, color, textColor) => {
    if (pivot == null || !Number.isFinite(pivot))
      return;
    label.new(i - offset, pivot, str.tostring(pivot, "mintick", mintick), "bar_index", "price", color, style, textColor);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    drawLabel(i, cfg.rightLenH, ph[i], "label_down", cfg.labelColorH, cfg.textColorH);
    drawLabel(i, cfg.rightLenL, pl[i], "label_up", cfg.labelColorL, cfg.textColorL);
  }
  setDrawingBar(null);
  const { labels = [] } = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    labels
  };
}
var PivotPointsHighLow = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PivotPointsHighLow,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
