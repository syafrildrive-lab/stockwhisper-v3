import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/wedge-and-flag-finder.ts
import { ta, callsite, Series } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  wedgeSize: 5,
  theme: "Dark",
  avoidOverlap: true,
  drawZigzag: true,
  showZigZag1: true,
  zigzag1Length: 5,
  showZigZag2: true,
  zigzag2Length: 8,
  showZigZag3: true,
  zigzag3Length: 13,
  showZigZag4: true,
  zigzag4Length: 21,
  allowFlag: true,
  allowWedge: true,
  applyAngleDiff: false,
  minAngleDiff: 5,
  maxAngleDiff: 20,
  applyAngleLimit: false,
  minAngleRange: 10,
  maxAngleRange: 60,
  alertOnBarCompletion: true
};
var inputConfig = [
  // Pine options = [5, 6]
  { id: "wedgeSize", type: "int", title: "Wedge Length", defval: 5, min: 5, max: 6, group: "Generic", tooltip: "Defines how many pivots a wedge should comply. Options are 5 and 6 with 5 being default" },
  {
    id: "theme",
    type: "string",
    title: "Theme",
    defval: "Dark",
    options: ["Light", "Dark"],
    group: "Generic",
    tooltip: "Chart theme settings. Line and label colors are generted based on the theme settings. If dark theme is selected, lighter colors are used and if light theme is selected, darker colors are used."
  },
  {
    id: "avoidOverlap",
    type: "bool",
    title: "Suppress Overlap",
    defval: true,
    group: "Generic",
    tooltip: "Avoids plotting wedge if there is an existing wedge at starting point. This does not avoid nesting wedges (Wedge within wedge)"
  },
  { id: "drawZigzag", type: "bool", title: "Draw Zigzag", defval: true, group: "Generic", tooltip: "Draw zigzag lines and mark pivots within wedge" },
  { id: "showZigZag1", type: "bool", title: "L1", defval: true, group: "Zigzag", inline: "z1" },
  { id: "zigzag1Length", type: "int", title: "", defval: 5, min: 3, step: 5, group: "Zigzag", inline: "z1" },
  { id: "showZigZag2", type: "bool", title: "L2", defval: true, group: "Zigzag", inline: "z1" },
  { id: "zigzag2Length", type: "int", title: "", defval: 8, min: 3, step: 5, group: "Zigzag", inline: "z1" },
  { id: "showZigZag3", type: "bool", title: "L3", defval: true, group: "Zigzag", inline: "z2" },
  { id: "zigzag3Length", type: "int", title: "", defval: 13, min: 3, step: 5, group: "Zigzag", inline: "z2" },
  { id: "showZigZag4", type: "bool", title: "L4", defval: true, group: "Zigzag", inline: "z2" },
  { id: "zigzag4Length", type: "int", title: "", defval: 21, min: 3, step: 5, group: "Zigzag", inline: "z2" },
  { id: "allowFlag", type: "bool", title: "Flag", defval: true, group: "Patterns", inline: "p" },
  { id: "allowWedge", type: "bool", title: "Wedge", defval: true, group: "Patterns", inline: "p" },
  { id: "applyAngleDiff", type: "bool", title: "Angle Difference", defval: false, inline: "ad", group: "Angles" },
  { id: "minAngleDiff", type: "int", title: "", defval: 5, min: 0, max: 10, step: 5, inline: "ad", group: "Angles" },
  { id: "maxAngleDiff", type: "int", title: "", defval: 20, min: 10, max: 90, step: 5, inline: "ad", group: "Angles", tooltip: "Show patterns where angle between trend lines falls under the selected range" },
  { id: "applyAngleLimit", type: "bool", title: "Angle Range    ", defval: false, inline: "ar", group: "Angles" },
  { id: "minAngleRange", type: "int", title: "", defval: 10, min: 0, max: 20, step: 5, inline: "ar", group: "Angles" },
  { id: "maxAngleRange", type: "int", title: "", defval: 60, min: 20, max: 90, step: 5, inline: "ar", group: "Angles", tooltip: "Show patterns where at least one of the trend line is within the given angle range" },
  { id: "alertOnBarCompletion", type: "bool", title: "Alert only after the confirmation of the bar", defval: true, group: "Alert", tooltip: "Avoids repainting due to real time bar updates" }
];
var plotConfig = [];
var metadata = {
  title: "Wedge and Flag Finder (Multi - zigzag)",
  shortTitle: "Wedge and Flag Finder (Multi - zigzag)",
  overlay: true
};
var MAX_OBJECTS = 500;
var NUMBER_OF_PIVOTS = 20;
var MAX_PATTERNS_REFERENCE = 10;
var BLUE = "#2962FF";
var BLACK = "#363A45";
var rgb = (r, g, b) => `rgb(${r}, ${g}, ${b})`;
var DARK_THEME = [
  rgb(251, 244, 109),
  rgb(141, 186, 81),
  rgb(74, 159, 245),
  rgb(255, 153, 140),
  rgb(255, 149, 0),
  rgb(0, 234, 211),
  rgb(167, 153, 183),
  rgb(255, 210, 113),
  rgb(119, 217, 112),
  rgb(95, 129, 228),
  rgb(235, 146, 190),
  rgb(198, 139, 89),
  rgb(200, 149, 149),
  rgb(196, 182, 182),
  rgb(255, 190, 15),
  rgb(192, 226, 24),
  rgb(153, 140, 235),
  rgb(206, 31, 107),
  rgb(251, 54, 64),
  rgb(194, 255, 217),
  rgb(255, 219, 197),
  rgb(121, 180, 183)
];
var LIGHT_THEME = [
  rgb(61, 86, 178),
  rgb(57, 163, 136),
  rgb(250, 30, 14),
  rgb(169, 51, 58),
  rgb(225, 87, 138),
  rgb(62, 124, 23),
  rgb(244, 164, 66),
  rgb(134, 72, 121),
  rgb(113, 159, 176),
  rgb(170, 46, 230),
  rgb(161, 37, 104),
  rgb(189, 32, 0),
  rgb(16, 86, 82),
  rgb(200, 92, 92),
  rgb(63, 51, 81),
  rgb(114, 106, 149),
  rgb(171, 109, 35),
  rgb(247, 136, 18),
  rgb(51, 71, 86),
  rgb(12, 123, 147),
  rgb(195, 43, 173)
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
var priceAt = (l, x) => l.y1 + (l.y2 - l.y1) * (x - l.x1) / (l.x2 - l.x1);
function trendSeries(pivots, firstIndex, lastIndex) {
  const startIndex = firstIndex;
  const endIndex = Math.min(pivots.length, lastIndex);
  const trendIndexes = [];
  if (startIndex + 1 < endIndex) {
    const first = pivots[startIndex];
    const dir = gt(first, pivots[startIndex + 1]) ? 1 : -1;
    let min = pivots.slice(startIndex, endIndex);
    while (min.length > 1) {
      const peak = dir === 1 ? Math.min(...min) : Math.max(...min);
      let peakIndex = -1;
      for (let k = min.length - 1; k >= 0; k--) {
        if (eq(min[k], peak)) {
          peakIndex = k;
          break;
        }
      }
      min = pivots.slice(startIndex, startIndex + peakIndex);
      const reversePeak = min.length === 0 ? NaN : dir === 1 ? Math.max(...min) : Math.min(...min);
      if (eq(reversePeak, first))
        trendIndexes.push(startIndex + peakIndex);
    }
  }
  return trendIndexes;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const alertCalls = [];
  const n = bars.length;
  const wedgeSize = cfg.wedgeSize;
  const themeColors = cfg.theme === "Dark" ? [...DARK_THEME] : [...LIGHT_THEME];
  const lines = [];
  const labels = [];
  const newLine = (x1, y1, x2, y2, color) => {
    const l = { x1, y1, x2, y2, color, deleted: false };
    lines.push(l);
    if (lines.length > MAX_OBJECTS + 5)
      for (const old of lines.splice(0, lines.length - MAX_OBJECTS))
        old.deleted = true;
    return l;
  };
  const deleteLine = (l) => {
    if (l.deleted)
      return;
    l.deleted = true;
    lines.splice(lines.indexOf(l), 1);
  };
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_OBJECTS + 5)
      labels.splice(0, labels.length - MAX_OBJECTS);
  };
  const aBarArray = [];
  const bBarArray = [];
  const cBarArray = [];
  const dBarArray = [];
  const eBarArray = [];
  const fBarArray = [];
  const unshift = (arr, val, maxItems) => {
    arr.unshift(val);
    while (arr.length > maxItems)
      arr.pop();
  };
  const tr = bars.map((b, i) => i === 0 ? NaN : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)));
  const angle = (site, i, a, b, loopback) => 180 / Math.PI * Math.atan((a - b) / (2 * site(i, tr[i], loopback + 1) / (loopback + 1)));
  const addNewWedge = (a, b, c, d, e, f, aBar, bBar, cBar, dBar, eBar, fBar, zgColor) => {
    const dir = gt(a, b) ? 1 : -1;
    unshift(fBarArray, fBar, MAX_PATTERNS_REFERENCE);
    unshift(aBarArray, aBar, MAX_PATTERNS_REFERENCE);
    unshift(bBarArray, bBar, MAX_PATTERNS_REFERENCE);
    unshift(cBarArray, cBar, MAX_PATTERNS_REFERENCE);
    unshift(dBarArray, dBar, MAX_PATTERNS_REFERENCE);
    unshift(eBarArray, eBar, MAX_PATTERNS_REFERENCE);
    if (!cfg.drawZigzag)
      return;
    newLine(bBar, b, aBar, a, BLUE);
    newLine(cBar, c, bBar, b, BLUE);
    newLine(dBar, d, cBar, c, BLUE);
    newLine(eBar, e, dBar, d, BLUE);
    const mark = (x, y, text, above) => newLabel({ x, y, text, style: "none", yloc: above ? "abovebar" : "belowbar", color: BLUE, textColor: zgColor });
    mark(aBar, a, "5", dir > 0);
    mark(bBar, b, "4", dir < 0);
    mark(cBar, c, "3", dir > 0);
    mark(dBar, d, "2", dir < 0);
    mark(eBar, e, "1", dir > 0);
    if (wedgeSize === 6) {
      newLine(fBar, f, eBar, e, BLUE);
      mark(fBar, f, "0", dir < 0);
    }
  };
  const findWedge = (i, sites, a, b, c, d, e, f, aBar, bBar, cBar, dBar, eBar, fBar, zigzagpivots, zigzagpivotbars, fIndex) => {
    const six = wedgeSize === 6;
    const lastPivot = six ? f : e;
    const lastPivotBar = six ? fBar : eBar;
    const llastPivot = six ? e : d;
    for (let k = 0; k < aBarArray.length; k++) {
      const commonPivots = (aBarArray[k] === aBar ? 1 : 0) + (bBarArray[k] === bBar ? 1 : 0) + (cBarArray[k] === cBar ? 1 : 0) + (dBarArray[k] === dBar ? 1 : 0) + (eBarArray[k] === eBar ? 1 : 0) + (six && fBarArray[k] === fBar ? 1 : 0);
      if (commonPivots >= 2 || cfg.avoidOverlap && lastPivotBar < aBarArray[k] && lastPivotBar > fBarArray[k])
        return;
    }
    const aRatio = Math.abs(a - b) / Math.abs(b - c);
    const bRatio = Math.abs(b - c) / Math.abs(c - d);
    const cRatio = Math.abs(c - d) / Math.abs(d - e);
    const dRatio = Math.abs(d - e) / Math.abs(e - f);
    const zgColor = themeColors.pop();
    const l1t = newLine(eBar, e, aBar, a, zgColor);
    const l2t = newLine(six ? fBar : dBar, six ? f : d, bBar, b, zgColor);
    const startBar = Math.min(l2t.x1, l1t.x1);
    const endBar = l1t.x2;
    const l1Start = priceAt(l1t, startBar);
    const l1End = priceAt(l1t, endBar);
    const l2Start = priceAt(l2t, startBar);
    const l2End = priceAt(l2t, endBar);
    Object.assign(l1t, { x1: startBar, y1: l1Start, x2: endBar, y2: l1End });
    Object.assign(l2t, { x1: startBar, y1: l2Start, x2: endBar, y2: l2End });
    const l1Angle = angle(sites.l1, i, l1End, l1Start, endBar - startBar);
    const l2Angle = angle(sites.l2, i, l2End, l2Start, endBar - startBar);
    const l1Diff = Math.abs(l1Start - l1End);
    const l2Diff = Math.abs(l2Start - l2End);
    const isType1Wedge = ge(aRatio, 1) && lt(bRatio, 1) && ge(cRatio, 1) && (lt(dRatio, 1) || wedgeSize === 5) && lt(l1Diff, l2Diff);
    const isType2Wedge = lt(aRatio, 1) && ge(bRatio, 1) && lt(cRatio, 1) && (ge(dRatio, 1) || wedgeSize === 5) && gt(l1Diff, l2Diff);
    const angleDiff = Math.abs(l1Angle - l2Angle);
    const angleDiffInRange = ge(angleDiff, cfg.minAngleDiff) && le(angleDiff, cfg.maxAngleDiff) || !cfg.applyAngleDiff;
    const angleInRange = ge(Math.max(Math.abs(l1Angle), Math.abs(l2Angle)), cfg.minAngleRange) && le(Math.min(Math.abs(l1Angle), Math.abs(l2Angle)), cfg.maxAngleRange) || !cfg.applyAngleLimit;
    let isWedge = (isType1Wedge || isType2Wedge) && angleDiffInRange && angleInRange;
    let deleteDrawing = true;
    if (isWedge) {
      for (let k = aBar; aBar <= lastPivotBar ? k <= lastPivotBar : k >= lastPivotBar; k += aBar <= lastPivotBar ? 1 : -1) {
        const l = bars[k].low;
        const h = bars[k].high;
        const l1Price = priceAt(l1t, k);
        const l2Price = priceAt(l2t, k);
        if (lt(h, Math.min(l1Price, l2Price)) || gt(l, Math.max(l1Price, l2Price)) || k === cBar && (gt(l1Price, h) || lt(l1Price, l)) || k === dBar && (gt(l2Price, h) || lt(l2Price, l))) {
          isWedge = false;
          break;
        }
      }
    }
    if (isWedge) {
      const xIndexes = trendSeries(zigzagpivots, fIndex, zigzagpivots.length);
      if (xIndexes.length === 0)
        throw new Error("Index -1 is out of bounds, array size is 0");
      let isFlag = false;
      for (let k = xIndexes.length - 1; k >= 0; k--) {
        const xIndex = xIndexes[k];
        const x = zigzagpivots[xIndex];
        const xBar = zigzagpivotbars[xIndex];
        const flagRatio = Math.abs(lastPivot - priceAt(six ? l1t : l2t, lastPivotBar)) / Math.abs(x - lastPivot);
        const other = six ? b : a;
        isFlag = lt(flagRatio, 0.618) && eq((lastPivot - x) / Math.abs(lastPivot - x), (lastPivot - other) / Math.abs(lastPivot - other));
        if (isFlag && cfg.allowFlag) {
          newLine(xBar, x, lastPivotBar, lastPivot, zgColor);
          newLabel({ x: xBar, y: x, text: "Flag", style: gt(x, lastPivot) ? "label_down" : "label_up", yloc: "price", color: zgColor, textColor: BLACK });
          break;
        }
      }
      if (!isFlag && cfg.allowWedge) {
        newLabel({ x: fBar, y: f, text: "Wedge", style: gt(lastPivot, llastPivot) ? "label_down" : "label_up", yloc: "price", color: zgColor, textColor: BLACK });
      }
      deleteDrawing = !(isFlag && cfg.allowFlag || !isFlag && cfg.allowWedge);
      if (!deleteDrawing) {
        addNewWedge(a, b, c, d, e, f, aBar, bBar, cBar, dBar, eBar, fBar, zgColor);
        alertCalls.push({
          time: bars[i].time,
          message: `New ${isFlag ? "Flag" : "Wedge"} pattern found`,
          freq: cfg.alertOnBarCompletion ? "once_per_bar_close" : "once_per_bar"
        });
      }
      themeColors.unshift(zgColor);
    }
    if (deleteDrawing) {
      deleteLine(l1t);
      deleteLine(l2t);
      themeColors.push(zgColor);
    }
  };
  const scanPatterns = (i, sites, startIndex, newPivot, z, lastABar) => {
    const length = z.pivots.length;
    if (!(length >= startIndex + 6 && newPivot))
      return lastABar;
    const aBar = z.bars[startIndex];
    if (aBar === lastABar)
      return lastABar;
    const at = (k) => z.pivots[startIndex + k];
    const barAt = (k) => z.bars[startIndex + k];
    const six = wedgeSize === 6;
    findWedge(
      i,
      sites,
      at(0),
      at(1),
      at(2),
      at(3),
      at(4),
      six ? at(5) : at(4),
      aBar,
      barAt(1),
      barAt(2),
      barAt(3),
      barAt(4),
      six ? barAt(5) : barAt(4),
      z.pivots,
      z.bars,
      startIndex + wedgeSize - 1
    );
    return aBar;
  };
  const addNewPivot = (z, value, bar, dir) => {
    let newDir = dir;
    if (z.pivots.length >= 2)
      newDir = gt(dir * value, dir * z.pivots[1]) ? dir * 2 : dir;
    z.pivots.unshift(value);
    z.bars.unshift(bar);
    z.dirs.unshift(newDir);
    if (z.pivots.length > NUMBER_OF_PIVOTS) {
      z.pivots.pop();
      z.bars.pop();
      z.dirs.pop();
    }
  };
  const zigzagCore = (z, phigh, plow, bar) => {
    let pDir = 1;
    let newZG = false;
    const doubleZG = truthy(phigh) && truthy(plow);
    if (z.pivots.length >= 1) {
      pDir = z.dirs[0];
      pDir = pDir % 2 === 0 ? pDir / 2 : pDir;
    }
    if ((pDir === 1 && truthy(phigh) || pDir === -1 && truthy(plow)) && z.pivots.length >= 1) {
      const pivot = z.pivots.shift();
      const pivotbar = z.bars.shift();
      const pivotdir = z.dirs.shift();
      const value = pDir === 1 ? phigh : plow;
      const useNewValues = gt(value * pivotdir, pivot * pivotdir);
      newZG = newZG || useNewValues;
      addNewPivot(z, useNewValues ? value : pivot, useNewValues ? bar : pivotbar, pDir);
    }
    if (pDir === 1 && truthy(plow) || pDir === -1 && truthy(phigh)) {
      newZG = true;
      addNewPivot(z, pDir === 1 ? plow : phigh, bar, pDir === 1 ? -1 : 1);
    }
    return [newZG, doubleZG];
  };
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const levels = [
    { show: cfg.showZigZag1, length: cfg.zigzag1Length },
    { show: cfg.showZigZag2, length: cfg.zigzag2Length },
    { show: cfg.showZigZag3, length: cfg.zigzag3Length },
    { show: cfg.showZigZag4, length: cfg.zigzag4Length }
  ].filter((l) => l.show).map((l) => ({
    // pivots(): the bar is the highest / lowest of the last `length` bars
    hb: ta.highestbars(highS, l.length).toArray(),
    lb: ta.lowestbars(lowS, l.length).toArray(),
    z: { pivots: [], bars: [], dirs: [] },
    lastABar: 0,
    double: { l1: callsite.sum(), l2: callsite.sum() },
    single: { l1: callsite.sum(), l2: callsite.sum() }
  }));
  for (let i = 0; i < n; i++) {
    for (const lv of levels) {
      const phigh = lv.hb[i] === 0 ? bars[i].high : NaN;
      const plow = lv.lb[i] === 0 ? bars[i].low : NaN;
      const [newPivot, doublePivot] = zigzagCore(lv.z, phigh, plow, i);
      lv.lastABar = scanPatterns(i, lv.double, 1, doublePivot, lv.z, lv.lastABar);
      lv.lastABar = scanPatterns(i, lv.single, 0, newPivot, lv.z, lv.lastABar);
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lines.map((l) => ({ time1: T(l.x1), price1: l.y1, time2: T(l.x2), price2: l.y2, color: l.color })),
    labels: labels.map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: l.textColor,
      style: l.style,
      ...l.yloc !== "price" ? { yloc: l.yloc } : {}
    })),
    alertCalls
  };
}
var WedgeAndFlagFinder = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  WedgeAndFlagFinder,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
