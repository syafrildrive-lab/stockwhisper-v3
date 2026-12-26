import {
  foregroundColorOf,
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/reversal-probability-zone-levels.ts
import { ta, array, color, math, Series } from "oakscriptjs";
var GREEN_70 = "rgba(8, 153, 129, 0.7)";
var RED_70 = "rgba(242, 54, 69, 0.7)";
var defaultInputs = {
  length: 20,
  maxPivots: 1e3,
  normalizeData: false,
  percentile25: true,
  percentile25Data: 25,
  percentile25Style: "Dotted",
  percentile25ColorBull: GREEN_70,
  percentile25ColorBear: RED_70,
  percentile25Size: 12,
  percentile50: true,
  percentile50Data: 50,
  percentile50Style: "Dashed",
  percentile50ColorBull: GREEN_70,
  percentile50ColorBear: RED_70,
  percentile50Size: 12,
  percentile75: true,
  percentile75Data: 75,
  percentile75Style: "Dashed",
  percentile75ColorBull: GREEN_70,
  percentile75ColorBear: RED_70,
  percentile75Size: 12,
  percentile90: true,
  percentile90Data: 90,
  percentile90Style: "Solid",
  percentile90ColorBull: GREEN_70,
  percentile90ColorBear: RED_70,
  percentile90Size: 12,
  noOverlap: true,
  onlyLast: false,
  marks: true,
  bullishColor: "rgba(8, 153, 129, 0.1)",
  bearishColor: "rgba(242, 54, 69, 0.1)"
};
var EM = "\u2003";
var PERCENTILE_GROUP = `${EM.repeat(5)}PERCENTILE${EM.repeat(5)}STYLE${EM.repeat(7)}COLORS/SIZE`;
var STYLE_GROUP = "STYLE";
var STYLE_OPTIONS = ["Dotted", "Dashed", "Solid"];
var percentileInputs = (p, style) => [
  { id: `percentile${p}`, type: "bool", title: "", defval: true, inline: String(p), group: PERCENTILE_GROUP },
  { id: `percentile${p}Data`, type: "int", title: "", defval: p, min: 10, max: 90, inline: String(p), group: PERCENTILE_GROUP },
  { id: `percentile${p}Style`, type: "string", title: "", defval: style, options: STYLE_OPTIONS, inline: String(p), group: PERCENTILE_GROUP },
  { id: `percentile${p}ColorBull`, type: "color", title: "", defval: GREEN_70, inline: String(p), group: PERCENTILE_GROUP },
  { id: `percentile${p}ColorBear`, type: "color", title: "", defval: RED_70, inline: String(p), group: PERCENTILE_GROUP },
  { id: `percentile${p}Size`, type: "int", title: "", defval: 12, inline: String(p), group: PERCENTILE_GROUP }
];
var inputConfig = [
  { id: "length", type: "int", title: "Swing Length", defval: 20 },
  { id: "maxPivots", type: "int", title: "Maximum Reversals", defval: 1e3, min: 5 },
  { id: "normalizeData", type: "bool", title: "Normalize Data", defval: false },
  ...percentileInputs(25, "Dotted"),
  ...percentileInputs(50, "Dashed"),
  ...percentileInputs(75, "Dashed"),
  ...percentileInputs(90, "Solid"),
  { id: "noOverlap", type: "bool", title: "No Overlapping Zones", defval: true, group: STYLE_GROUP },
  { id: "onlyLast", type: "bool", title: "Show Only Last Zone", defval: false, group: STYLE_GROUP },
  { id: "marks", type: "bool", title: "Show Marks", defval: true, group: STYLE_GROUP },
  { id: "bullishColor", type: "color", title: "", defval: "rgba(8, 153, 129, 0.1)", inline: "colors", group: STYLE_GROUP },
  { id: "bearishColor", type: "color", title: "", defval: "rgba(242, 54, 69, 0.1)", inline: "colors", group: STYLE_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Reversal Probability Zone & Levels [LuxAlgo]",
  shortTitle: "LuxAlgo - Reversal Probability Zone & Levels",
  overlay: true
};
var MAX_OBJECTS = 500;
var HIGH = 1;
var LOW = -1;
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var gt = (a, b) => a - b > EPS;
var pmax = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const maxPivots = Math.trunc(cfg.maxPivots);
  const normalize = cfg.normalizeData;
  const mintick = mintickOf(chart);
  const markColor = String(color.new(foregroundColorOf(chart), 80));
  const roundToMintick = (v) => Number.isNaN(v) ? NaN : math.round_to_mintick(v, mintick);
  const levels = [25, 50, 75, 90].map((p) => ({
    on: cfg[`percentile${p}`],
    data: Math.trunc(cfg[`percentile${p}Data`]),
    style: cfg[`percentile${p}Style`].toLowerCase(),
    bull: cfg[`percentile${p}ColorBull`],
    bear: cfg[`percentile${p}ColorBear`],
    size: Math.trunc(cfg[`percentile${p}Size`])
  }));
  const maxPercentile = Math.max(...levels.map((l) => l.on ? l.data : 0));
  const bodyMax = bars.map((b) => Math.max(b.close, b.open));
  const bodyMin = bars.map((b) => Math.min(b.close, b.open));
  const upperArr = ta.highest(Series.fromArray(bars, bodyMax), length).toArray();
  const lowerArr = ta.lowest(Series.fromArray(bars, bodyMin), length).toArray();
  const lines = [];
  const boxes = [];
  const labels = [];
  const limit = (list) => {
    if (list.length <= MAX_OBJECTS + 5)
      return;
    while (list.length > MAX_OBJECTS)
      list.shift().deleted = true;
  };
  const create = (list, o) => {
    list.push(o);
    limit(list);
    return o;
  };
  const remove = (list, o) => {
    if (o.deleted)
      return;
    o.deleted = true;
    list.splice(list.indexOf(o), 1);
  };
  const bullish = { prices: [], bars: [] };
  const bearish = { prices: [], bars: [] };
  let zoneBox = null;
  let zoneLabels = [];
  let zoneLines = [];
  let pivotPrice = NaN;
  let pivotBar = NaN;
  let pivotBias = NaN;
  let currentPrice = NaN;
  let currentBar = NaN;
  let bias = NaN;
  let lastPrice = NaN;
  let lastBar = NaN;
  let started = false;
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (i === 0) {
      zoneBox = create(boxes, { left: 0, top: b.high, right: 0, bottom: b.low, bg: "#2962FF", border: "#2962FF", deleted: false });
    }
    if (i === n - 1 && !lastConfirmed)
      continue;
    if (!started) {
      started = true;
      currentPrice = b.close;
      currentBar = i;
      lastPrice = b.close;
      lastBar = i;
    }
    const upper = upperArr[i] ?? NaN;
    const lower = lowerArr[i] ?? NaN;
    const prevBias = bias;
    bias = eq(bodyMax[i], upper) ? HIGH : eq(bodyMin[i], lower) ? LOW : bias;
    let newPivot = false;
    if (ne(bias, prevBias)) {
      newPivot = true;
      pivotPrice = currentPrice;
      pivotBar = currentBar;
      pivotBias = bias === LOW ? HIGH : LOW;
      currentPrice = bias === HIGH ? upper : lower;
      currentBar = i;
    } else {
      const before = currentPrice;
      currentPrice = bias === HIGH ? pmax(upper, currentPrice) : pmin(lower, currentPrice);
      currentBar = ne(currentPrice, before) ? i : currentBar;
    }
    const isBullish = gt(pivotPrice, lastPrice);
    const priceDelta = Math.abs(pivotPrice - lastPrice) / (normalize ? lastPrice : 1);
    const barsDelta = pivotBar - lastBar;
    if (newPivot && !Number.isNaN(barsDelta) && barsDelta !== 0 && Number.isFinite(priceDelta)) {
      const side2 = isBullish ? bullish : bearish;
      side2.prices.push(priceDelta);
      side2.bars.push(barsDelta);
      lastPrice = pivotPrice;
      lastBar = pivotBar;
      if (side2.prices.length > maxPivots) {
        side2.prices.shift();
        side2.bars.shift();
      }
    }
    if (!newPivot)
      continue;
    const pivotHigh = pivotBias === HIGH;
    const sign = pivotHigh ? -1 : 1;
    const side = pivotHigh ? bearish : bullish;
    array.sort(side.prices);
    array.sort(side.bars);
    const maxPrices = array.percentile_nearest_rank(side.prices, maxPercentile);
    const maxBars = array.percentile_nearest_rank(side.bars, maxPercentile);
    const offsetOf = (move) => sign * (normalize ? roundToMintick(pivotPrice * move) : move);
    if (cfg.noOverlap && !cfg.onlyLast) {
      if (zoneBox && !zoneBox.deleted && zoneBox.right > pivotBar)
        zoneBox.right = pivotBar;
      for (const l of zoneLabels)
        if (!l.deleted && l.x > pivotBar)
          remove(labels, l);
      for (const l of zoneLines)
        if (!l.deleted && l.x2 > pivotBar)
          remove(lines, l);
    }
    if (cfg.onlyLast) {
      if (zoneBox)
        remove(boxes, zoneBox);
      for (const l of zoneLabels)
        remove(labels, l);
      for (const l of zoneLines)
        remove(lines, l);
    }
    zoneBox = create(boxes, {
      left: pivotBar,
      top: pivotPrice,
      right: pivotBar + maxBars,
      bottom: pivotPrice + offsetOf(maxPrices),
      bg: pivotHigh ? cfg.bearishColor : cfg.bullishColor,
      border: null,
      deleted: false
    });
    zoneLabels = [];
    zoneLines = [];
    for (const level of levels) {
      if (!level.on)
        continue;
      const pricePercentile = array.percentile_nearest_rank(side.prices, level.data);
      const barPercentile = array.percentile_nearest_rank(side.bars, level.data);
      const css = pivotHigh ? level.bear : level.bull;
      const tag = `${level.data}th`;
      const y = pivotPrice + offsetOf(pricePercentile);
      zoneLines.push(create(lines, {
        x1: pivotBar,
        y1: y,
        x2: pivotBar + maxBars,
        y2: y,
        color: css,
        style: level.style,
        deleted: false
      }));
      zoneLines.push(create(lines, {
        x1: pivotBar + barPercentile,
        y1: pivotPrice,
        x2: pivotBar + barPercentile,
        y2: pivotPrice + offsetOf(maxPrices),
        color: css,
        style: level.style,
        deleted: false
      }));
      zoneLabels.push(create(labels, {
        x: pivotBar + maxBars,
        y,
        text: tag,
        textColor: css,
        style: "label_left",
        size: level.size,
        deleted: false
      }));
      zoneLabels.push(create(labels, {
        x: pivotBar + barPercentile,
        y: pivotPrice,
        text: tag,
        textColor: css,
        style: pivotHigh ? "label_down" : "label_up",
        size: level.size,
        deleted: false
      }));
    }
    if (cfg.marks) {
      create(labels, {
        x: pivotBar,
        y: pivotPrice,
        text: "\u2022",
        textColor: markColor,
        style: pivotBias === HIGH ? "label_down" : "label_up",
        size: 18,
        deleted: false
      });
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (...v) => v.every((x) => !Number.isNaN(x));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // an object with an na coordinate is not drawn
    boxes: boxes.filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: b.bg ?? "transparent",
      borderColor: b.border ?? "transparent"
    })),
    lines: lines.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: l.color,
      ...l.style !== "solid" ? { style: l.style } : {}
    })),
    labels: labels.filter((l) => drawn(l.x, l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: "transparent",
      textColor: l.textColor,
      style: l.style,
      size: l.size
    }))
  };
}
var ReversalProbabilityZoneLevels = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ReversalProbabilityZoneLevels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
