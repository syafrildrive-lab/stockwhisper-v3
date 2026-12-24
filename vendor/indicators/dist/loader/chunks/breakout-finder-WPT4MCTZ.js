import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/breakout-finder.ts
import { ta, Series, callsite, compare } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Breakout", message: "Breakout" },
  { id: "alert1", title: "Breakdown", message: "Breakdown" },
  { id: "alert2", title: "Breakout or Breakdown", message: "Breakout or Breakdown" }
];
var defaultInputs = {
  prd: 5,
  boLen: 200,
  cwidthu: 3,
  mintest: 2,
  bocolorup: "#2196F3",
  bocolordown: "#FF5252",
  lstyle: "sol"
};
var inputConfig = [
  { id: "prd", type: "int", title: "Period", defval: 5, min: 2 },
  { id: "boLen", type: "int", title: "Max Breakout Length", defval: 200, min: 30, max: 300 },
  { id: "cwidthu", type: "float", title: "Threshold Rate %", defval: 3, min: 1, max: 10 },
  { id: "mintest", type: "int", title: "Minimum Number of Tests", defval: 2, min: 1 },
  { id: "bocolorup", type: "color", title: "Breakout Colors", defval: "#2196F3", inline: "bocol" },
  { id: "bocolordown", type: "color", title: "", defval: "#FF5252", inline: "bocol" },
  { id: "lstyle", type: "string", title: "Line Style", defval: "sol", options: ["sol", "dsh", "dot"] }
];
var plotConfig = [];
var metadata = {
  title: "Breakout Finder",
  shortTitle: "BF",
  overlay: true
};
var MAX_LINES = 400;
var LINE_STYLE = { sol: "solid", dsh: "dashed", dot: "dotted" };
function pineRange(a, b) {
  const out = [];
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function get(arr, i) {
  if (i < 0 || i >= arr.length)
    throw new Error(`Index ${i} is out of bounds, array size is ${arr.length}`);
  return arr[i];
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const { prd, mintest, bocolorup, bocolordown } = cfg;
  const boLen = cfg.boLen;
  const cwidthu = cfg.cwidthu / 100;
  const style = LINE_STYLE[cfg.lstyle];
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const ph = A(ta.pivothigh(highS, prd, prd));
  const pl = A(ta.pivotlow(lowS, prd, prd));
  const highestPrd = A(ta.highest(highS, prd));
  const lowestPrd = A(ta.lowest(lowS, prd));
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const phval = [];
  const phloc = [];
  const plval = [];
  const plloc = [];
  const markers = [];
  const breakoutFlags = new Array(n).fill(false);
  const breakdownFlags = new Array(n).fill(false);
  const live = [];
  const newLine = (x1, y1, x2, y2, color) => {
    live.push({ x1, y1, x2, y2, color });
    if (live.length > MAX_LINES + 5)
      live.splice(0, live.length - MAX_LINES);
  };
  for (let i = 0; i < n; i++) {
    const { open, close } = bars[i];
    const lll = Math.max(Math.min(i, 300), 1);
    const h_ = highestSite(bars[i].high, lll);
    const l_ = lowestSite(bars[i].low, lll);
    const chwidth = (h_ - l_) * cwidthu;
    if (!Number.isNaN(ph[i]) && ph[i] !== 0) {
      phval.unshift(ph[i]);
      phloc.unshift(i - prd);
      if (phval.length > 1) {
        for (const x of pineRange(phloc.length - 1, 1)) {
          if (i - get(phloc, x) > boLen) {
            phloc.pop();
            phval.pop();
          }
        }
      }
    }
    if (!Number.isNaN(pl[i]) && pl[i] !== 0) {
      plval.unshift(pl[i]);
      plloc.unshift(i - prd);
      if (plval.length > 1) {
        for (const x of pineRange(plloc.length - 1, 1)) {
          if (i - get(plloc, x) > boLen) {
            plloc.pop();
            plval.pop();
          }
        }
      }
    }
    let bomax = NaN;
    let bostart = i;
    let num = 0;
    const hgst = i > 0 ? highestPrd[i - 1] : NaN;
    if (phval.length >= mintest && compare.gt(close, open) && compare.gt(close, hgst)) {
      bomax = get(phval, 0);
      let xx = 0;
      for (const x of pineRange(0, phval.length - 1)) {
        if (compare.ge(get(phval, x), close))
          break;
        xx = x;
        bomax = Math.max(bomax, get(phval, x));
      }
      if (xx >= mintest && compare.le(open, bomax)) {
        for (const x of pineRange(0, xx)) {
          if (compare.le(get(phval, x), bomax) && compare.ge(get(phval, x), bomax - chwidth)) {
            num += 1;
            bostart = get(phloc, x);
          }
        }
        if (num < mintest || compare.ge(hgst, bomax))
          bomax = NaN;
      }
    }
    const breakout = !Number.isNaN(bomax) && num >= mintest;
    breakoutFlags[i] = breakout;
    if (breakout) {
      newLine(i, bomax, bostart, bomax, bocolorup);
      newLine(i, bomax - chwidth, bostart, bomax - chwidth, bocolorup);
      newLine(bostart, bomax - chwidth, bostart, bomax, bocolorup);
      newLine(i, bomax - chwidth, i, bomax, bocolorup);
      markers.push({ time: bars[i].time, position: "belowBar", shape: "triangleUp", color: bocolorup, size: "small" });
    }
    let bomin = NaN;
    bostart = i;
    let num1 = 0;
    const lwst = i > 0 ? lowestPrd[i - 1] : NaN;
    if (plval.length >= mintest && compare.lt(close, open) && compare.lt(close, lwst)) {
      bomin = get(plval, 0);
      let xx = 0;
      for (const x of pineRange(0, plval.length - 1)) {
        if (compare.le(get(plval, x), close))
          break;
        xx = x;
        bomin = Math.min(bomin, get(plval, x));
      }
      if (xx >= mintest && compare.ge(open, bomin)) {
        for (const x of pineRange(0, xx)) {
          if (compare.ge(get(plval, x), bomin) && compare.le(get(plval, x), bomin + chwidth)) {
            num1 += 1;
            bostart = get(plloc, x);
          }
        }
        if (num1 < mintest || compare.le(lwst, bomin))
          bomin = NaN;
      }
    }
    const breakdown = !Number.isNaN(bomin) && num1 >= mintest;
    breakdownFlags[i] = breakdown;
    if (breakdown) {
      newLine(i, bomin, bostart, bomin, bocolordown);
      newLine(i, bomin + chwidth, bostart, bomin + chwidth, bocolordown);
      newLine(bostart, bomin + chwidth, bostart, bomin, bocolordown);
      newLine(i, bomin + chwidth, i, bomin, bocolordown);
      markers.push({ time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: bocolordown, size: "small" });
    }
  }
  const lines = [];
  for (const l of live) {
    if (!Number.isFinite(l.y1) || !Number.isFinite(l.y2))
      continue;
    lines.push({ time1: bars[l.x1].time, price1: l.y1, time2: bars[l.x2].time, price2: l.y2, color: l.color, style });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines,
    // alertcondition(breakout, "Breakout") / (breakdown, "Breakdown") / (breakout or breakdown, ...)
    alerts: alertStates(alertConditions, bars, [breakoutFlags, breakdownFlags, breakoutFlags.map((f, i) => f || breakdownFlags[i])])
  };
}
var BreakoutFinder = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BreakoutFinder,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
