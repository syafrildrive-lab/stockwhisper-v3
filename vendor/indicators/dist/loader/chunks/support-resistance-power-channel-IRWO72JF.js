import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/support-resistance-power-channel.ts
import { taStep, str, color, compare } from "oakscriptjs";
var defaultInputs = {
  length: 130,
  extend: 30,
  topColor: "#E040FB",
  bottomColor: "#00E676"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 130 },
  { id: "extend", type: "int", title: "extend", defval: 30, min: 20, max: 100 },
  { id: "topColor", type: "color", title: "Top", defval: "#E040FB", inline: "col" },
  { id: "bottomColor", type: "color", title: "Bottom", defval: "#00E676", inline: "col" }
];
var plotConfig = [];
var metadata = {
  title: "Support and Resistance Power Channel [ChartPrime]",
  shortTitle: "S&R Power [ChartPrime]",
  overlay: true
};
var MAX_LABELS = 12;
var GRAY = "#787B86";
function study(inputs) {
  return {
    init() {
      const atr = taStep.atr(200);
      const s = { atr, atrs: [], steps: [atr], vars: {}, lists: [], series: [] };
      s.series = [s.atrs];
      return s;
    },
    bar(s, i, bars) {
      s.atrs[i] = s.atr.step(bars[i].high, bars[i].low, bars[i].close);
    },
    // the drawings of the last bar (barstate.islast), from the last `length` bars
    result: (s, bars, chart) => lastBar(bars, inputs, chart, s.atrs)
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
function lastBar(bars, inputs, chart, atrs) {
  const FG_COLOR = foregroundColorOf(chart);
  const { length, extend, topColor, bottomColor } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const labels = [];
  const lines = [];
  const boxes = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    labels,
    lines,
    boxes
  });
  if (n === 0)
    return result();
  const last = n - 1;
  const interval = barInterval(bars);
  const timeOf = (index) => barTime(bars, index, interval);
  const drawn = (...v) => v.every(Number.isFinite);
  const addLabel = (index, label) => {
    labels.push({ time: timeOf(index), ...label });
    if (labels.length > MAX_LABELS + 5)
      labels.splice(0, labels.length - MAX_LABELS);
  };
  const hi = (i) => last - i >= 0 ? bars[last - i].high : NaN;
  const lo = (i) => last - i >= 0 ? bars[last - i].low : NaN;
  let max = NaN;
  let min = NaN;
  for (let i = 0; i < length; i++) {
    if (!Number.isNaN(hi(i)) && !(max >= hi(i)))
      max = hi(i);
    if (!Number.isNaN(lo(i)) && !(min <= lo(i)))
      min = lo(i);
  }
  const mid = (max + min) / 2;
  addLabel(last + extend + 15, { price: max, text: str.tostring(max, "\u{1F845} #.##"), color: "transparent", style: "label_center", textColor: FG_COLOR });
  addLabel(last + extend + 15, { price: min, text: str.tostring(min, "\u{1F847} #.##"), color: "transparent", style: "label_center", textColor: FG_COLOR });
  addLabel(last + extend, { price: mid, text: str.tostring(mid, "\u{1F846} #.##"), color: "transparent", style: "label_left", textColor: GRAY });
  if (drawn(timeOf(last - length), mid)) {
    lines.push({ time1: timeOf(last - length), price1: mid, time2: timeOf(last + extend), price2: mid, color: GRAY, style: "dotted" });
  }
  let indexOfMax = -1;
  let indexOfMin = -1;
  for (let i = 0; i < length; i++) {
    if (indexOfMax < 0 && compare.eq(hi(i), max))
      indexOfMax = i;
    if (indexOfMin < 0 && compare.eq(lo(i), min))
      indexOfMin = i;
  }
  addLabel(last - indexOfMax, { price: max, text: "\u2716", color: "transparent", textColor: topColor, size: "normal", style: "label_center" });
  addLabel(last - indexOfMin, { price: min, text: "\u2716", color: "transparent", textColor: bottomColor, size: "normal", style: "label_center" });
  const atr = (atrs[last] ?? NaN) * 0.5;
  const left = timeOf(last - length);
  if (drawn(left, max + atr)) {
    lines.push({ time1: left, price1: max + atr, time2: timeOf(last + extend + 30), price2: max + atr, color: topColor, style: "solid" });
  }
  if (drawn(left, min - atr)) {
    lines.push({ time1: left, price1: min - atr, time2: timeOf(last + extend + 30), price2: min - atr, color: bottomColor, style: "solid" });
  }
  let buy = 0;
  let sell = 0;
  for (let i = 0; i < length && last - i >= 0; i++) {
    const b = bars[last - i];
    if (compare.gt(b.close, b.open))
      buy++;
    if (compare.lt(b.close, b.open))
      sell++;
  }
  const zone = (top2, bottom, base, text) => {
    if (!drawn(left, top2, bottom))
      return;
    boxes.push({
      time1: left,
      price1: top2,
      time2: timeOf(last + extend),
      price2: bottom,
      borderColor: "transparent",
      bgColor: String(color.new(base, 80)),
      text,
      textColor: FG_COLOR,
      textHAlign: "left",
      textSize: "normal"
    });
  };
  zone(max + atr, max - atr, topColor, str.tostring(sell, "            Sell Power: #"));
  zone(min + atr, min - atr, bottomColor, str.tostring(buy, "            Buy Power: #"));
  const top = min + atr;
  const bot = max - atr;
  for (let i = 0; i < length; i++) {
    const low1 = lo(i);
    const low2 = lo(i > 0 ? i + 1 : i);
    const high1 = hi(i);
    const high2 = hi(i > 0 ? i + 1 : i);
    if (compare.gt(low1, top) && compare.le(low2, top)) {
      addLabel(last - i, { price: low2, text: "\u25C8", textColor: bottomColor, color: "transparent", style: "label_up", size: "large" });
    }
    if (compare.lt(high1, bot) && compare.ge(high2, bot)) {
      addLabel(last - i, { price: high2, text: "\u25C8", textColor: topColor, color: "transparent", style: "label_down", size: "large" });
    }
  }
  const visible = labels.filter((l) => drawn(l.time, l.price));
  labels.length = 0;
  labels.push(...visible);
  return result();
}
var SupportResistancePowerChannel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SupportResistancePowerChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
