import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/standard/gaps.ts
import {
  ta,
  box,
  table,
  compare,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  Series
} from "oakscriptjs";
var defaultInputs = {
  closeGapsPartially: false,
  boxLimit: 15,
  minimalDeviation: 30,
  limitBoxLength: false,
  boxLengthLimit: 300,
  colorUpBorder: "#4CAF50",
  // color.new(color.green, 85) as an input default: alpha 0.15, byte 38
  colorUpBackground: "#4CAF5026",
  colorDownBorder: "#F23645",
  // color.new(color.red, 85)
  colorDownBackground: "#F2364526"
};
var MINIMAL_DEVIATION_TOOLTIP = "Specifies the minimal size of detected gaps, as a percentage of the average high-low range for the last 14 bars.";
var COLOR_GROUP = "Border and fill colors";
var inputConfig = [
  { id: "closeGapsPartially", type: "bool", title: "Close Gaps Partially", defval: false, display: "data_window" },
  { id: "boxLimit", type: "int", title: "Max Number of Gaps", defval: 15, min: 1, max: 500, display: "data_window" },
  { id: "minimalDeviation", type: "float", title: "Minimal Deviation (%)", defval: 30, min: 1, max: 100, tooltip: MINIMAL_DEVIATION_TOOLTIP, display: "data_window" },
  { id: "limitBoxLength", type: "bool", title: "Limit Max Gap Trail Length (bars)", defval: false, inline: "Length Limit", display: "data_window" },
  { id: "boxLengthLimit", type: "int", title: "", defval: 300, min: 1, inline: "Length Limit", display: "data_window", active: "limitBoxLength" },
  { id: "colorUpBorder", type: "color", title: "Up Gaps", defval: "#4CAF50", inline: "Gap Up", group: COLOR_GROUP, display: "data_window" },
  { id: "colorUpBackground", type: "color", title: "", defval: "#4CAF5026", inline: "Gap Up", group: COLOR_GROUP, display: "data_window" },
  { id: "colorDownBorder", type: "color", title: "Down Gaps", defval: "#F23645", inline: "Gap Down", group: COLOR_GROUP, display: "data_window" },
  { id: "colorDownBackground", type: "color", title: "", defval: "#F2364526", inline: "Gap Down", group: COLOR_GROUP, display: "data_window" }
];
var plotConfig = [];
var metadata = {
  title: "Gaps",
  shortTitle: "Gaps",
  overlay: true
};
var MAX_BOXES = 500;
var BOX_TEXT_COLOR = "#FFFFFF";
var NO_GAP_TEXT = "No gaps found on the current chart. \n The cause could be that some exchanges align the open of new bars on the close of the previous one, resulting in charts with no gaps. Alternatively, your Minimal Deviation might be too high.";
var alertConditions = [
  { id: "alert0", title: "New Gap Appeared", message: "A new gap has appeared." },
  { id: "alert1", title: "Gap Closed", message: "A gap was closed." }
];
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const range = ta.sma(new Series(bars, (b) => b.high - b.low), 14).toArray();
  const minimalDeviation = range.map((v) => {
    const d = cfg.minimalDeviation / 100 * (v ?? NaN);
    return Number.isNaN(d) ? 0 : d;
  });
  resetDrawings({ box: MAX_BOXES });
  const allGaps = [];
  const last = (g) => g.boxes[g.boxes.length - 1];
  const lastConfirmedHistory = lastBarConfirmedOf(chart) ? n - 1 : n - 2;
  let infoTableMade = false;
  const opened = new Array(n).fill(false);
  const closed = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const { high, low } = bars[i];
    const fullClose = (gap) => {
      closed[i] = true;
      const activeBox = last(gap);
      box.set_extend(activeBox, "none");
      gap.isActive = false;
      if (cfg.closeGapsPartially)
        box.delete(activeBox);
    };
    const partialClose = (gap) => {
      const activeBox = last(gap);
      box.set_extend(activeBox, "none");
      const top = gap.isBull ? box.get_top(activeBox) : low;
      const bottom = gap.isBull ? high : box.get_bottom(activeBox);
      gap.boxes.push(box.new(
        i,
        top,
        i,
        bottom,
        gap.isBull ? cfg.colorDownBorder : cfg.colorUpBorder,
        void 0,
        void 0,
        void 0,
        void 0,
        gap.isBull ? cfg.colorDownBackground : cfg.colorUpBackground,
        void 0,
        void 0,
        BOX_TEXT_COLOR
      ));
    };
    for (const gap of allGaps) {
      if (!gap.isActive)
        continue;
      const activeBox = last(gap);
      const top = box.get_top(activeBox);
      const bot = box.get_bottom(activeBox);
      const isBull = gap.isBull;
      box.set_right(activeBox, i);
      if (compare.gt(high, bot) && isBull || compare.lt(low, top) && !isBull) {
        if (cfg.closeGapsPartially)
          partialClose(gap);
        else
          fullClose(gap);
      }
      const forceClose = cfg.limitBoxLength && i - box.get_left(activeBox) >= cfg.boxLengthLimit;
      if (compare.gt(high, top) && isBull || compare.lt(low, bot) && !isBull || forceClose) {
        fullClose(gap);
      }
    }
    const prev = i > 0 ? bars[i - 1] : void 0;
    const prevLow = prev ? prev.low : NaN;
    const prevHigh = prev ? prev.high : NaN;
    const isGapDown = compare.lt(high, prevLow) && compare.ge(prevLow - high, minimalDeviation[i]);
    const isGapUp = compare.gt(low, prevHigh) && compare.ge(low - prevHigh, minimalDeviation[i]);
    if (isGapDown || isGapUp) {
      opened[i] = true;
      const newBox = box.new(
        i - 1,
        isGapDown ? prevLow : low,
        i,
        isGapDown ? high : prevHigh,
        isGapDown ? cfg.colorDownBorder : cfg.colorUpBorder,
        void 0,
        void 0,
        "right",
        void 0,
        isGapDown ? cfg.colorDownBackground : cfg.colorUpBackground,
        void 0,
        void 0,
        BOX_TEXT_COLOR
      );
      allGaps.push({ isActive: true, isBull: isGapDown, boxes: [newBox] });
      if (allGaps.length > cfg.boxLimit) {
        for (const b of allGaps.shift().boxes)
          box.delete(b);
      }
    }
    if (i === lastConfirmedHistory && allGaps.length === 0) {
      if (!infoTableMade) {
        const infoTable = table.new("bottom_right", 1, 1);
        table.cell(
          infoTable,
          0,
          0,
          NO_GAP_TEXT,
          void 0,
          void 0,
          backgroundColorOf(chart),
          void 0,
          void 0,
          "auto",
          foregroundColorOf(chart)
        );
        infoTableMade = true;
      }
    }
  }
  setDrawingBar(null);
  const { boxes = [], tables = [] } = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    tables,
    alerts: alertStates(alertConditions, bars, [opened, closed])
  };
}
var Gaps = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  Gaps,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
