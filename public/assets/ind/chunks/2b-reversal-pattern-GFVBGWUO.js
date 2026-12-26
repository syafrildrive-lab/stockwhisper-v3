import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/2b-reversal-pattern.ts
import { ta, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  prd: 20,
  max: 10,
  min: 3,
  bUp: "#6ce5a0",
  bDn: "#f23645",
  pCol: "#00BCD4"
};
var inputConfig = [
  { id: "prd", type: "int", title: "Period", defval: 20, min: 1, tooltip: "Set the pivot period." },
  {
    id: "max",
    type: "int",
    title: "Maximum Break Length",
    defval: 10,
    min: 1,
    tooltip: "Set the maximum bars until the pattern should be completed. This means establishing a limit on the number of bars allowed for the completion of the pattern. A high value returns more signals."
  },
  {
    id: "min",
    type: "int",
    title: "Minimum Break Length",
    defval: 3,
    min: 1,
    tooltip: "Set the minimum bars before the breakout. This means establishing a minimum number of bars that must be completed before the breakout. A low value returns more signals."
  },
  { id: "bUp", type: "color", title: "", defval: "#6ce5a0", inline: "col" },
  { id: "bDn", type: "color", title: "", defval: "#f23645", inline: "col" },
  { id: "pCol", type: "color", title: "", defval: "#00BCD4", inline: "col" }
];
var plotConfig = [];
var metadata = {
  title: "2B Reversal Pattern (Expo)",
  shortTitle: "2B Reversal Pattern (Expo)",
  overlay: true
};
var MAX_LINES = 500;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = Math.trunc(cfg.prd);
  const { max, min, bUp, bDn, pCol } = cfg;
  const pvtHi = ta.pivothigh(new Series(bars, (b) => b.high), prd, prd).toArray();
  const pvtLo = ta.pivotlow(new Series(bars, (b) => b.low), prd, prd).toArray();
  const live = [];
  let active = null;
  const newLine = (x1, y, x2, color, dashed, width) => {
    const o = { x1, x2, y, color, dashed, width, deleted: false };
    live.push(o);
    if (live.length > MAX_LINES + 5) {
      for (let k = 0; k < live.length && live.length > MAX_LINES; ) {
        if (live[k] === active)
          k++;
        else
          live.splice(k, 1)[0].deleted = true;
      }
    }
    return o;
  };
  const del = (l) => {
    if (!l || l.deleted)
      return;
    l.deleted = true;
    live.splice(live.indexOf(l), 1);
  };
  let ph = NaN;
  let pl = NaN;
  let phL = NaN;
  let plL = NaN;
  let bo = NaN;
  let boL = NaN;
  const lines = [];
  let activePrev = null;
  const overPh = callsite.crossover();
  const underPl = callsite.crossunder();
  const underBo = callsite.crossunder();
  const overBo = callsite.crossover();
  const crossBo = callsite.cross();
  const markers = [];
  const upFlags = [];
  const dnFlags = [];
  for (let i = 0; i < n; i++) {
    const { high, low, close, time } = bars[i];
    let breakoutUp = false;
    let breakoutDn = false;
    const hi = pvtHi[i] ?? NaN;
    const lo = pvtLo[i] ?? NaN;
    if (!isNaN(hi) && hi !== 0) {
      ph = bars[i - prd].high;
      phL = i - prd;
    }
    if (!isNaN(lo) && lo !== 0) {
      pl = bars[i - prd].low;
      plL = i - prd;
    }
    if (overPh(close, ph)) {
      bo = low;
      boL = i;
      lines.push(newLine(phL, ph, i, pCol, true, 1));
      ph = NaN;
    }
    if (underPl(close, pl)) {
      bo = high;
      boL = i;
      lines.push(newLine(plL, pl, i, pCol, true, 1));
      pl = NaN;
    }
    const xUnder = underBo(close, bo);
    if (xUnder && i - boL <= max && i - boL >= min) {
      del(active);
      lines.push(newLine(boL, bo, i, bDn, false, 2));
      breakoutDn = true;
      bo = NaN;
    }
    const xOver = overBo(close, bo);
    if (xOver && i - boL <= max && i - boL >= min) {
      del(active);
      lines.push(newLine(boL, bo, i, bUp, false, 2));
      breakoutUp = true;
      bo = NaN;
    }
    if (crossBo(close, bo)) {
      bo = NaN;
      del(lines.pop());
    }
    if (!isNaN(bo)) {
      active = newLine(boL, bo, i, pCol, false, 2);
      del(activePrev);
      if (i - boL > max) {
        bo = NaN;
        del(lines.pop());
        del(active);
      }
    }
    activePrev = active;
    upFlags.push(breakoutUp);
    dnFlags.push(breakoutDn);
    if (breakoutUp && low !== 0) {
      markers.push({ time, position: "belowBar", shape: "triangleUp", color: bUp, size: "small" });
    }
    if (breakoutDn && high !== 0) {
      markers.push({ time, position: "aboveBar", shape: "triangleDown", color: bDn, size: "small" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines: live.map((l) => ({
      time1: bars[l.x1].time,
      price1: l.y,
      time2: bars[l.x2].time,
      price2: l.y,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {},
      ...l.width !== 1 ? { width: l.width } : {}
    })),
    // alertcondition(breakoutup, 'Breakout Up', ...) / alertcondition(breakoutdn, 'Breakout Down', ...)
    alerts: alertStates(alertConditions, bars, [upFlags, dnFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Breakout Up", message: "Breakout Up" },
  { id: "alert1", title: "Breakout Down", message: "Breakout Down" }
];
var TwoBReversalPattern = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TwoBReversalPattern,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
