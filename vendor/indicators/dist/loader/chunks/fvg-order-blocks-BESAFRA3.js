import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/fvg-order-blocks.ts
import { ta, str, color, Series } from "oakscriptjs";
var defaultInputs = {
  filter: 0.5,
  showFvg: true,
  boxAmount: 6,
  showBroken: false,
  showSignal: false,
  bullColor: "#14BE94",
  bearColor: "rgb(194, 25, 25)"
};
var inputConfig = [
  { id: "filter", type: "float", title: "Filter Gaps by %", defval: 0.5, min: 0, max: 100, step: 0.1 },
  { id: "showFvg", type: "bool", title: "Fair Value Gaps", defval: true, inline: "1" },
  { id: "boxAmount", type: "int", title: "Blocks Amount", defval: 6 },
  { id: "showBroken", type: "bool", title: "Broken Blocks", defval: false },
  { id: "showSignal", type: "bool", title: "Order Blocks Signals", defval: false },
  { id: "bullColor", type: "color", title: "Color +/-", defval: "#14BE94", inline: "2" },
  { id: "bearColor", type: "color", title: "", defval: "rgb(194, 25, 25)", inline: "2" }
];
var plotConfig = [];
var metadata = {
  title: "FVG Order Blocks [BigBeluga]",
  shortTitle: "FVG Order Blocks [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LABELS = 50;
var LOOKBACK = 2e3;
var NA_COLOR = "rgba(0, 0, 0, 0)";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const atr = A(ta.atr(bars, 200));
  const filtUp = bars.map((b, i) => (b.low - H(i - 2)) / b.low * 100);
  const filtDn = bars.map((b, i) => (L(i - 2) - b.high) / L(i - 2) * 100);
  const maxUp = A(ta.highest(Series.fromArray(bars, filtUp), 200));
  const maxDn = A(ta.highest(Series.fromArray(bars, filtDn), 200));
  const allBoxes = [];
  const newBox = (b) => {
    const box = { ...b, deleted: false };
    allBoxes.push(box);
    if (allBoxes.length > MAX_BOXES + 5) {
      for (const old of allBoxes.splice(0, allBoxes.length - MAX_BOXES))
        old.deleted = true;
    }
    return box;
  };
  const deleteBox = (b) => {
    if (!b || b.deleted)
      return;
    b.deleted = true;
    allBoxes.splice(allBoxes.indexOf(b), 1);
  };
  const top = (b) => b && !b.deleted ? b.top : NaN;
  const bottom = (b) => b && !b.deleted ? b.bottom : NaN;
  let labels = [];
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_LABELS + 5)
      labels = labels.slice(labels.length - MAX_LABELS);
  };
  const fg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const fg90 = color.new(fg, 90);
  const fg70 = color.new(fg, 70);
  const brokenBg = String(color.new(fg, 85));
  const bullBg = color.new(cfg.bullColor, 70);
  const bearBg = color.new(cfg.bearColor, 70);
  const boxes1 = new Array(10).fill(null);
  const boxes2 = new Array(10).fill(null);
  let isBullGap = false;
  let isBearGap = false;
  for (let i = 0; i < n; i++) {
    const high = bars[i].high;
    const low = bars[i].low;
    if ((i < last || lastConfirmed) && last - i < LOOKBACK) {
      isBullGap = lt(H(i - 2), low) && lt(H(i - 2), H(i - 1)) && lt(L(i - 2), low) && gt(filtUp[i], cfg.filter);
      isBearGap = gt(L(i - 2), high) && gt(L(i - 2), L(i - 1)) && gt(H(i - 2), high) && gt(filtDn[i], cfg.filter);
    }
    if (isBullGap) {
      const text = str.tostring(filtUp[i], "percent");
      if (cfg.showFvg) {
        newBox({
          left: i - 1,
          top: low,
          right: i + 5,
          bottom: H(i - 2),
          borderColor: "transparent",
          borderWidth: 0,
          bgColor: String(color.from_gradient(filtUp[i], 0, maxUp[i], fg90, fg70)),
          text
        });
      }
      boxes1.push(newBox({
        left: i - 1,
        top: H(i - 2),
        right: last,
        bottom: H(i - 2) - atr[i],
        borderColor: cfg.bullColor,
        borderWidth: 1,
        bgColor: String(color.from_gradient(filtUp[i], 0, maxUp[i], NA_COLOR, bullBg)),
        text,
        textSize: "small",
        textHAlign: "right"
      }));
    }
    if (isBearGap) {
      const text = str.tostring(filtDn[i], "percent");
      if (cfg.showFvg) {
        newBox({
          left: i - 1,
          top: L(i - 2),
          right: i + 5,
          bottom: high,
          borderColor: "transparent",
          borderWidth: 0,
          bgColor: String(color.from_gradient(filtDn[i], 0, maxDn[i], fg90, fg70)),
          text: "-" + text
        });
      }
      boxes2.push(newBox({
        left: i - 1,
        top: L(i - 2) + atr[i],
        right: last,
        bottom: L(i - 2),
        borderColor: cfg.bearColor,
        borderWidth: 1,
        bgColor: String(color.from_gradient(filtDn[i], 0, maxDn[i], NA_COLOR, bearBg)),
        text,
        textSize: "small",
        textHAlign: "right"
      }));
    }
    if (i === last) {
      for (const b of boxes1)
        if (b && !b.deleted)
          b.right = i + 15;
      for (const b of boxes2)
        if (b && !b.deleted)
          b.right = i + 15;
    }
    for (let k = 0; k < boxes1.length; k++) {
      const b = boxes1[k];
      if (lt(high, bottom(b))) {
        b.borderWidth = 0;
        b.bgColor = brokenBg;
        if (!cfg.showBroken) {
          deleteBox(b);
          boxes1.splice(boxes1.indexOf(b), 1);
        }
      }
      if (gt(low, top(b)) && le(L(i - 1), top(b)) && !isBullGap && cfg.showSignal) {
        newLabel({ time: bars[i - 1].time, price: L(i - 1), text: "\uFE3D", color: "transparent", textColor: cfg.bullColor, style: "label_up" });
      }
      for (let j = 0; j < boxes1.length; j++) {
        const top1 = top(boxes1[j]);
        if (lt(top1, top(b)) && gt(top1, bottom(b))) {
          deleteBox(b);
          boxes1.splice(boxes1.indexOf(b), 1);
        }
      }
    }
    for (let k = 0; k < boxes2.length; k++) {
      const b = boxes2[k];
      if (gt(low, top(b))) {
        b.borderWidth = 0;
        b.bgColor = brokenBg;
        if (!cfg.showBroken) {
          deleteBox(b);
          boxes2.splice(boxes2.indexOf(b), 1);
        }
      }
      if (lt(high, bottom(b)) && ge(H(i - 1), bottom(b)) && !isBearGap && cfg.showSignal) {
        newLabel({ time: bars[i - 1].time, price: H(i - 1), text: "\uFE40", color: "transparent", textColor: cfg.bearColor, style: "label_down" });
      }
      for (let j = 0; j < boxes2.length; j++) {
        const top1 = top(boxes2[j]);
        if (lt(top1, top(b)) && gt(top1, bottom(b))) {
          deleteBox(b);
          boxes2.splice(boxes2.indexOf(b), 1);
        }
      }
    }
    if (boxes1.length >= cfg.boxAmount)
      deleteBox(boxes1.shift() ?? null);
    if (boxes2.length >= cfg.boxAmount)
      deleteBox(boxes2.shift() ?? null);
  }
  const interval = barInterval(bars);
  const boxes = [];
  for (const b of allBoxes) {
    if (isNaN(b.top) || isNaN(b.bottom) || b.left < 0)
      continue;
    boxes.push({
      time1: barTime(bars, b.left, interval),
      price1: b.top,
      time2: barTime(bars, b.right, interval),
      price2: b.bottom,
      bgColor: b.bgColor,
      borderColor: b.borderColor,
      borderWidth: b.borderWidth,
      text: b.text,
      textColor: fg,
      ...b.textSize ? { textSize: b.textSize } : {},
      ...b.textHAlign ? { textHAlign: b.textHAlign } : {}
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    labels
  };
}
var FvgOrderBlocks = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FvgOrderBlocks,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
