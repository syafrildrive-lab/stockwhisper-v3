import {
  mintickOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-price-depth-chart.ts
import { array, str } from "oakscriptjs";
var defaultInputs = {
  showBullMax: true,
  showBullPer: true,
  bullCss: "#089981",
  bullFillCss: "rgba(8, 153, 129, 0.1)",
  showBearMax: true,
  showBearPer: true,
  bearCss: "#F23645",
  bearFillCss: "rgba(242, 54, 69, 0.1)",
  padding: 5
};
var inputConfig = [
  { id: "showBullMax", type: "bool", title: "Bullish Price Highest Volume Location", defval: true, group: "Bullish Elements" },
  { id: "showBullPer", type: "bool", title: "Bullish Volume %", defval: true, group: "Bullish Elements" },
  { id: "bullCss", type: "color", title: "Bullish Prices", defval: "#089981", inline: "bull", group: "Bullish Elements" },
  { id: "bullFillCss", type: "color", title: "Area", defval: "rgba(8, 153, 129, 0.1)", inline: "bull", group: "Bullish Elements" },
  { id: "showBearMax", type: "bool", title: "Bearish Price Highest Volume Location", defval: true, group: "Bearish Elements" },
  { id: "showBearPer", type: "bool", title: "Bearish Volume %", defval: true, group: "Bearish Elements" },
  { id: "bearCss", type: "color", title: "Bearish Prices", defval: "#F23645", inline: "bear", group: "Bearish Elements" },
  { id: "bearFillCss", type: "color", title: "Area", defval: "rgba(242, 54, 69, 0.1)", inline: "bear", group: "Bearish Elements" },
  { id: "padding", type: "float", title: "Volume % Box Padding", defval: 5, min: 0, max: 100, group: "Misc" }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Price Depth Chart [LuxAlgo]",
  shortTitle: "LuxAlgo - Liquidity Price Depth Chart",
  overlay: true
};
var usesVisibleRange = true;
var MAX_LABELS = 500;
var MAX_LINES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { bullCss, bearCss } = cfg;
  const padding = cfg.padding / 100;
  const mintick = mintickOf(chart);
  const boxes = [];
  const polylines = [];
  const lineList = [];
  const newLine = (l) => {
    const o = { ...l, dead: false };
    lineList.push(o);
    if (lineList.length > MAX_LINES + 5) {
      let extra = lineList.length - MAX_LINES;
      for (let k = 0; k < lineList.length && extra > 0; k++) {
        if (lineList[k].kept)
          continue;
        lineList[k].dead = true;
        lineList.splice(k--, 1);
        extra--;
      }
    }
    return o;
  };
  const labelList = [];
  const newLabel = (x, y, textColor) => {
    labelList.push({ x, y, textColor, dead: false });
    if (labelList.length > MAX_LABELS + 5)
      for (const old of labelList.splice(0, labelList.length - MAX_LABELS))
        old.dead = true;
  };
  const maxBullVlvl = newLine({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: bullCss, both: true, kept: true });
  const maxBearVlvl = newLine({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: bearCss, both: true, kept: true });
  const range = visibleRangeOf(bars, chart);
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const { left, right } = range;
  const visible = bars.length > 0 && left <= right && bars[left].time * toMs >= range.leftTime && bars[right].time * toMs <= range.rightTime;
  if (visible) {
    const x1 = left;
    const n = right;
    const first = bars[left];
    let max = first.high;
    let min = first.low;
    let maxBullVol = gt(first.close, first.open) ? first.volume ?? NaN : 0;
    let maxBearVol = lt(first.close, first.open) ? first.volume ?? NaN : 0;
    const bullMap = /* @__PURE__ */ new Map();
    const bearMap = /* @__PURE__ */ new Map();
    for (let i = left; i <= right; i++) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      if (gt(b.close, b.open)) {
        bullMap.set(b.close, volume);
        maxBullVol = Math.max(volume, maxBullVol);
        if (eq(maxBullVol, volume) && cfg.showBullMax) {
          Object.assign(maxBullVlvl, { x1: i, y1: b.close + mintick, x2: i, y2: b.close - mintick });
        }
      } else if (lt(b.close, b.open)) {
        bearMap.set(b.close, volume);
        maxBearVol = Math.max(volume, maxBearVol);
        if (eq(maxBearVol, volume) && cfg.showBearMax) {
          Object.assign(maxBearVlvl, { x1: i, y1: b.close + mintick, x2: i, y2: b.close - mintick });
        }
      }
      max = Math.max(b.high, max);
      min = Math.min(b.low, min);
    }
    const bullSorted = [...bullMap.keys()].sort((a, b) => b - a);
    const bearSorted = [...bearMap.keys()].sort((a, b) => b - a);
    const bullSumv = array.sum([...bullMap.values()]);
    const bearSumv = array.sum([...bearMap.values()]);
    let bullIdx = 0;
    let bearIdx = 0;
    const bullCoordinates = [{ index: x1, price: max }];
    const bearCoordinates = [{ index: n, price: max }];
    for (const element of bullSorted) {
      const v = bullMap.get(element);
      bullIdx += v / bullSumv;
      const point = { index: x1 + Math.trunc(bullIdx * (n - x1) / 2), price: element };
      if (eq(v, maxBullVol) && cfg.showBullMax) {
        newLine({ x1, y1: element, x2: n, y2: element, color: bullCss, both: false, kept: false });
      }
      bullCoordinates.push(point);
      newLabel(point.index, point.price, bullCss);
    }
    for (const element of bearSorted) {
      const v = bearMap.get(element);
      bearIdx += v / bearSumv;
      const point = { index: n - Math.trunc(bearIdx * (n - x1) / 2), price: element };
      if (eq(v, maxBearVol) && cfg.showBearMax) {
        newLine({ x1, y1: element, x2: n, y2: element, color: bearCss, both: false, kept: false });
      }
      bearCoordinates.push(point);
      newLabel(point.index, point.price, bearCss);
    }
    const half = (n - x1) / 2;
    bullCoordinates.push({ index: Math.trunc(x1 + half), price: min }, { index: x1, price: min });
    bearCoordinates.push({ index: Math.trunc(n - half), price: min }, { index: n, price: min });
    const polyline = (points, lineColor, fillColor) => {
      if (points.some((p) => Number.isNaN(p.index) || Number.isNaN(p.price)))
        return;
      polylines.push({ points: points.map((p) => ({ time: bars[p.index].time, price: p.price })), lineColor, fillColor });
    };
    polyline(bullCoordinates, bullCss, cfg.bullFillCss);
    polyline(bearCoordinates, bearCss, cfg.bearFillCss);
    const bottom = min - padding * (max - min);
    const box = (l, r, extra) => {
      if ([l, r, min, bottom].some((x) => Number.isNaN(x)))
        return;
      boxes.push({ time1: bars[Math.trunc(l)].time, price1: min, time2: bars[Math.trunc(r)].time, price2: bottom, ...extra });
    };
    const filled = (css, share) => ({
      borderColor: "transparent",
      bgColor: css,
      textColor: "#FFFFFF",
      text: str.tostring(share * 100, "percent"),
      textSize: "small"
    });
    if (cfg.showBullPer) {
      const bullVper = bullSumv / (bullSumv + bearSumv);
      box(x1, x1 + half, { borderColor: bullCss, bgColor: "transparent" });
      box(x1, x1 + Math.trunc(half * bullVper), filled(bullCss, bullVper));
    }
    if (cfg.showBearPer) {
      const bearVper = bearSumv / (bullSumv + bearSumv);
      box(n - half, n, { borderColor: bearCss, bgColor: "transparent" });
      box(n - Math.trunc(half * bearVper), n, filled(bearCss, bearVper));
    }
  }
  const lines = lineList.filter((l) => !l.dead && ![l.x1, l.y1, l.x2, l.y2].some((x) => Number.isNaN(x))).map((l) => ({
    time1: bars[l.x1].time,
    price1: l.y1,
    time2: bars[l.x2].time,
    price2: l.y2,
    color: l.color,
    style: "dotted",
    ...l.both ? { extend: "both" } : {}
  }));
  const labels = labelList.filter((l) => !l.dead && !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: bars[l.x].time,
    price: l.y,
    text: "\u2022",
    color: "transparent",
    style: "label_center",
    textColor: l.textColor
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    labels,
    lines,
    polylines
  };
}
var LiquidityPriceDepthChart = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquidityPriceDepthChart,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
