import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/auto-pitchfork.ts
import { barTime, color } from "oakscriptjs";
var LEVEL_KEYS = ["0_25", "0_382", "0_5", "0_618", "0_75", "1", "1_5", "1_75", "2"];
var LEVEL_DEFAULTS = {
  "0_25": [false, 0.25, "#ffb74d"],
  "0_382": [false, 0.382, "#81c784"],
  "0_5": [true, 0.5, "#4caf50"],
  "0_618": [false, 0.618, "#009688"],
  "0_75": [false, 0.75, "#64b5f6"],
  "1": [true, 1, "#2962ff"],
  "1_5": [false, 1.5, "#9c27b0"],
  "1_75": [false, 1.75, "#e91e63"],
  "2": [false, 2, "#e91e63"]
};
var levelDefaults = Object.fromEntries(
  LEVEL_KEYS.flatMap((k) => {
    const [show, value, css] = LEVEL_DEFAULTS[k];
    return [[`show_${k}`, show], [`value_${k}`, value], [`color_${k}`, css], [`width_${k}`, 1], [`style_${k}`, "Solid"]];
  })
);
var defaultInputs = {
  depth: 10,
  typeP: "Original",
  backgroundTransparency: 85,
  isExtended: false,
  medianColor: "#f44336",
  medianWidth: 1,
  medianStyle: "Solid",
  ...levelDefaults
};
var DEPTH_TOOLTIP = "The minimum number of bars that will be taken into account when calculating the indicator.";
var STYLES = ["Dashed", "Dotted", "Solid"];
var inputConfig = [
  { id: "depth", type: "int", title: "Depth", defval: 10, min: 2, tooltip: DEPTH_TOOLTIP },
  { id: "typeP", type: "string", title: "Type", defval: "Original", options: ["Original", "Schiff", "Modified Schiff", "Inside"] },
  { id: "backgroundTransparency", type: "int", title: "Background Transparency", defval: 85, min: 0, max: 100, display: "data_window" },
  { id: "isExtended", type: "bool", title: "Extend left", defval: false, display: "none" },
  {
    id: "medianColor",
    type: "color",
    title: "Median line\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2004\u2005",
    defval: "#f44336",
    inline: "ML",
    display: "data_window"
  },
  { id: "medianWidth", type: "int", title: "", defval: 1, min: 1, inline: "ML", display: "data_window" },
  { id: "medianStyle", type: "string", title: "", defval: "Solid", options: STYLES, inline: "ML", display: "data_window" },
  ...LEVEL_KEYS.flatMap((k, j) => {
    const [show, value, css] = LEVEL_DEFAULTS[k];
    const inline = `level${j}`;
    const active = `show_${k}`;
    return [
      { id: `show_${k}`, type: "bool", title: "", defval: show, inline, display: "data_window" },
      { id: `value_${k}`, type: "float", title: "", defval: value, min: 0, step: 0.1, inline, display: "data_window", active },
      { id: `color_${k}`, type: "color", title: "", defval: css, inline, display: "data_window", active },
      { id: `width_${k}`, type: "int", title: "", defval: 1, min: 1, inline, display: "data_window", active },
      { id: `style_${k}`, type: "string", title: "", defval: "Solid", options: STYLES, inline, display: "data_window", active }
    ];
  })
];
var plotConfig = [];
var metadata = {
  title: "Auto Pitchfork",
  shortTitle: "Auto Pitchfork",
  overlay: true
};
var avg = (a, b) => (a + b) / 2;
function zigZagUpdate(pivots, bars, i, settingsDepth) {
  const depth = Math.max(2, Math.floor(settingsDepth / 2));
  if (i + 1 < depth * 2 + 1)
    return false;
  const findPivotPoint = (isHigh) => {
    const pivotIdx = i - depth;
    if (pivotIdx < depth)
      return null;
    const pivotPrice = isHigh ? bars[pivotIdx].high : bars[pivotIdx].low;
    for (let k = pivotIdx + 1; k <= i; k++) {
      if (isHigh ? bars[k].high > pivotPrice : bars[k].low < pivotPrice)
        return null;
    }
    for (let k = pivotIdx - depth; k < pivotIdx; k++) {
      if (isHigh ? bars[k].high >= pivotPrice : bars[k].low <= pivotPrice)
        return null;
    }
    return { index: i - depth, price: pivotPrice };
  };
  const newPivotPointFound = (isHigh, point) => {
    const count = pivots.length;
    if (count === 0) {
      pivots.push({ isHigh, start: point, end: point });
      return true;
    }
    const last = pivots[count - 1];
    if (last.isHigh === isHigh) {
      const isMoreExtreme = isHigh ? point.price > last.end.price : point.price < last.end.price;
      if (isMoreExtreme) {
        pivots[count - 1] = { isHigh: last.isHigh, start: count === 1 ? point : last.start, end: point };
        return true;
      }
    } else {
      const dev = 100 * (point.price - last.end.price) / Math.abs(last.end.price);
      const threshold = 0;
      const meetsThreshold = last.isHigh ? dev <= -threshold : dev >= threshold;
      if (meetsThreshold) {
        pivots.push({ isHigh, start: last.end, end: point });
        return true;
      }
    }
    return false;
  };
  const tryFindPivot = (isHigh) => {
    const point = findPivotPoint(isHigh);
    if (!point)
      return false;
    return newPivotPointFound(isHigh, point);
  };
  let somethingChanged = tryFindPivot(true);
  somethingChanged = tryFindPivot(false) || somethingChanged;
  return somethingChanged;
}
function draw(cfg, bars, result, P0, P1, P2) {
  const extendLine = cfg.isExtended ? "both" : "right";
  const time = (index) => barTime(bars, index);
  const styleOf = (s) => s === "Solid" ? "solid" : s === "Dotted" ? "dotted" : "dashed";
  const drawLine = (start, end, css, width, style, extend) => {
    const l = {
      time1: time(start.index),
      price1: start.price,
      time2: time(end.index),
      price2: end.price,
      color: css,
      width,
      style: styleOf(style),
      extend
    };
    result.lines.push(l);
    return l;
  };
  const calcOffsetPrice = (start, end) => (start.price - end.price) * 0.5 / Math.abs(start.index - end.index - 0.5);
  let startMedian;
  const endMedian = { index: Math.floor(avg(P1.index, P2.index)), price: avg(P1.price, P2.price) };
  const needOffsetEndMedianPrice = (P2.index - P1.index) % 2 !== 0;
  if (cfg.typeP === "Original") {
    startMedian = { ...P0 };
    endMedian.price += needOffsetEndMedianPrice ? calcOffsetPrice(startMedian, endMedian) : 0;
  } else if (cfg.typeP === "Schiff") {
    startMedian = { ...P0 };
    startMedian.price = avg(P1.price, P0.price);
    endMedian.price += needOffsetEndMedianPrice ? calcOffsetPrice(startMedian, endMedian) : 0;
  } else if (cfg.typeP === "Modified Schiff") {
    startMedian = { index: Math.floor(avg(P1.index, P0.index)), price: avg(P1.price, P0.price) };
    const offsetPrice = calcOffsetPrice(startMedian, endMedian);
    startMedian.price += (P0.index - P1.index) % 2 !== 0 ? offsetPrice : 0;
    endMedian.price += needOffsetEndMedianPrice ? offsetPrice : 0;
  } else {
    startMedian = { ...P2 };
    const slopeInside = (avg(P1.price, P0.price) - P2.price) / (avg(P1.index, P0.index) - P2.index);
    startMedian.price = slopeInside * (startMedian.index - avg(P1.index, P2.index)) + endMedian.price;
    endMedian.price -= needOffsetEndMedianPrice ? calcOffsetPrice(startMedian, endMedian) : 0;
  }
  const { medianColor, medianWidth, medianStyle } = cfg;
  if (cfg.typeP === "Inside")
    drawLine(endMedian, startMedian, medianColor, medianWidth, medianStyle, extendLine);
  else
    drawLine(startMedian, endMedian, medianColor, medianWidth, medianStyle, extendLine);
  drawLine(P1, P2, medianColor, medianWidth, medianStyle, "none");
  if (cfg.typeP !== "Original")
    drawLine(P0, P1, medianColor, medianWidth, medianStyle, "none");
  if (cfg.typeP === "Inside") {
    drawLine({ index: Math.round(avg(P1.index, P0.index)), price: avg(P1.price, P0.price) }, P2, medianColor, medianWidth, medianStyle, "none");
  }
  const drawLevel = (iDiff, pDiff, level, slopeMedian, css, width, style) => {
    const iEndMedian = (P1.index + P2.index) / 2;
    const pEndMedian = (P1.price + P2.price) / 2;
    const isSlopeUp = P1.price - P2.price > 1e-10;
    const temp = iEndMedian + (isSlopeUp ? iDiff : -iDiff) * level;
    const start = { index: Math.ceil(temp), price: pEndMedian - pDiff * level };
    const end = { index: start.index + 1, price: slopeMedian * (start.index + 1 - temp) + start.price };
    const isIntBarIndex = temp - Math.ceil(temp);
    const offset = Math.abs(isIntBarIndex) <= 1e-10 ? 0 : (start.price - end.price) * isIntBarIndex / (temp - end.index);
    start.price -= offset;
    return drawLine(start, end, css, width, style, extendLine);
  };
  let other1 = null;
  let other2 = null;
  for (const k of LEVEL_KEYS) {
    if (!cfg[`show_${k}`])
      continue;
    const level = cfg[`value_${k}`];
    const css = cfg[`color_${k}`];
    const width = cfg[`width_${k}`];
    const style = cfg[`style_${k}`];
    const iDiff = Math.abs(P1.index - P2.index) / 2;
    const pDiff = Math.abs(P1.price - P2.price) / 2;
    const slopeMedian = (endMedian.price - startMedian.price) / (endMedian.index - startMedian.index);
    const lineId1 = drawLevel(-iDiff, -pDiff, level, slopeMedian, css, width, style);
    const lineId2 = drawLevel(iDiff, pDiff, level, slopeMedian, css, width, style);
    const fill = color.new(css, cfg.backgroundTransparency);
    if (other1 && other2) {
      result.linefills.push({ line1: lineId1, line2: other1, color: fill });
      result.linefills.push({ line1: lineId2, line2: other2, color: fill });
    } else {
      result.linefills.push({ line1: lineId1, line2: lineId2, color: fill });
    }
    other1 = lineId1;
    other2 = lineId2;
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      return { steps: [], lists: [], series: [], vars: { pivots: [], lastP: null, prevP: null, prev2P: null } };
    },
    bar(s, i, bars) {
      const v = s.vars;
      if (!zigZagUpdate(v.pivots, bars, i, cfg.depth))
        return;
      const pivots = v.pivots;
      const count = pivots.length;
      if (count > 1) {
        const p = pivots[count - 2];
        const start = count - 2 === 0 ? p.end : p.start;
        v.lastP = { index: p.end.index, price: p.end.price };
        v.prevP = { index: start.index, price: start.price };
        if (count > 2) {
          const p2 = pivots[count - 3];
          const start2 = count - 3 === 0 ? p2.end : p2.start;
          v.prev2P = { index: start2.index, price: start2.price };
        }
      }
    },
    copyVars: (v) => ({ ...v, pivots: v.pivots.slice() }),
    result(s, bars) {
      const result = {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: [],
        linefills: []
      };
      const { lastP, prevP, prev2P } = s.vars;
      if (!lastP || !prevP || !prev2P)
        return result;
      draw(cfg, bars, result, prev2P, prevP, lastP);
      return result;
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var AutoPitchfork = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AutoPitchfork,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
