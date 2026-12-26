import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scalpmap-ema-pivot-targets.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  version: 0.5,
  pivotLookback: 5,
  pivotWideLookback: 20,
  pivotMinSwing: 10
};
var GROUP_PIVOTS = "Pivot Targets";
var inputConfig = [
  { id: "version", type: "float", title: "Version", defval: 0.5 },
  { id: "pivotLookback", type: "int", title: "Tight Close Lookback", defval: 5, min: 1, group: GROUP_PIVOTS },
  { id: "pivotWideLookback", type: "int", title: "Wide Wick Lookback", defval: 20, min: 1, group: GROUP_PIVOTS },
  { id: "pivotMinSwing", type: "float", title: "Minimum Swing Distance", defval: 10, min: 0, step: 0.25, group: GROUP_PIVOTS }
];
var COLOR_EMA = "#ffb000";
var COLOR_RESISTANCE = "#5ab8ff";
var COLOR_SUPPORT = "#ff8b73";
var plotConfig = [
  { id: "plot0", title: "EMA34", color: COLOR_EMA, lineWidth: 2 },
  ...[1, 2, 3, 4, 5].map((k) => ({
    id: `plot${k}`,
    title: `Pivot H${k}`,
    color: COLOR_RESISTANCE,
    lineWidth: 1,
    style: "linebr"
  })),
  ...[1, 2, 3, 4, 5].map((k) => ({
    id: `plot${k + 5}`,
    title: `Pivot L${k}`,
    color: COLOR_SUPPORT,
    lineWidth: 1,
    style: "linebr"
  }))
];
var metadata = {
  title: "ScalpMap - EMA Pivot Targets",
  shortTitle: "ScalpMap",
  overlay: true
};
var TARGET_COUNT = 5;
var MAX_KEEP = 50;
var EXT_STEP_FLOOR_PTS = 5;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
var nz = (x) => Number.isNaN(x) ? 0 : x;
function study(inputs) {
  const { pivotLookback, pivotWideLookback, pivotMinSwing } = { ...defaultInputs, ...inputs };
  const isRetired = (p) => p.strikes >= 2;
  const isHighSide = (p) => !p.lastAbove;
  const trimPivots = (pivots) => {
    while (pivots.length > MAX_KEEP)
      pivots.pop();
  };
  return {
    init() {
      const s = {
        ema34: taStep.ema(34),
        plots: Array.from({ length: 11 }, () => []),
        steps: [],
        vars: {
          procBars: [],
          highPivots: [],
          lowPivots: [],
          trHistory: [],
          pid: 0,
          lastStep: EXT_STEP_FLOOR_PTS,
          prevTargets: new Array(10).fill(NaN)
        },
        lists: [],
        series: []
      };
      s.steps = [s.ema34];
      s.series = s.plots;
      return s;
    },
    bar(s, bi, bars) {
      const v = s.vars;
      const { procBars, highPivots, lowPivots, trHistory, prevTargets } = v;
      let relAboveIds = [];
      let relAbovePrices = [];
      let relAboveDists = [];
      let relBelowIds = [];
      let relBelowPrices = [];
      let relBelowDists = [];
      const passInArray = (price, pivots) => {
        for (const p of pivots) {
          if (!isRetired(p) && lt(Math.abs(p.price - price), pivotMinSwing))
            return false;
        }
        return true;
      };
      const pass = (price) => passInArray(price, highPivots) && passInArray(price, lowPivots);
      const processStrikes = (pivots, closeValue) => {
        for (const p of pivots) {
          if (!isRetired(p)) {
            const aboveNow = gt(closeValue, p.price);
            const belowNow = lt(closeValue, p.price);
            if ((aboveNow || belowNow) && aboveNow !== p.lastAbove)
              p.strikes += 1;
            if (aboveNow)
              p.lastAbove = true;
            else if (belowNow)
              p.lastAbove = false;
          }
        }
      };
      const processLayer = (lookback, useWick, closeValue) => {
        const i = procBars.length - lookback - 1;
        if (i >= lookback) {
          const cand = procBars[i];
          const candHigh = useWick ? cand.h : cand.c;
          const candLow = useWick ? cand.l : cand.c;
          let isHigh = true;
          let isLow = true;
          for (let k = 1; k <= lookback; k++) {
            const leftBar = procBars[i - k];
            const rightBar = procBars[i + k];
            const leftHigh = useWick ? leftBar.h : leftBar.c;
            const rightHigh = useWick ? rightBar.h : rightBar.c;
            const leftLow = useWick ? leftBar.l : leftBar.c;
            const rightLow = useWick ? rightBar.l : rightBar.c;
            if (ge(leftHigh, candHigh) || ge(rightHigh, candHigh))
              isHigh = false;
            if (le(leftLow, candLow) || le(rightLow, candLow))
              isLow = false;
          }
          const passHigh = pass(candHigh);
          const passLow = pass(candLow);
          if (isHigh && passHigh) {
            v.pid += 1;
            highPivots.unshift({ id: v.pid, price: candHigh, strikes: 0, lastAbove: gt(closeValue, candHigh), isExtension: false });
            trimPivots(highPivots);
          }
          if (isLow && passLow) {
            v.pid += 1;
            lowPivots.unshift({ id: v.pid, price: candLow, strikes: 0, lastAbove: gt(closeValue, candLow), isExtension: false });
            trimPivots(lowPivots);
          }
        }
      };
      const processExtensionSide = (highSide, closeValue, atrValue) => {
        const sign = highSide ? 1 : -1;
        let anchor = NaN;
        let count = 0;
        for (const pivots of [highPivots, lowPivots]) {
          for (const p of pivots) {
            if (!isRetired(p) && isHighSide(p) === highSide) {
              count += 1;
              if (!p.isExtension) {
                if (Number.isNaN(anchor) || gt(sign * p.price, sign * anchor))
                  anchor = p.price;
              }
            }
          }
        }
        if (Number.isNaN(anchor)) {
          anchor = closeValue;
          count = 0;
        }
        const step = Math.max(nz(atrValue), EXT_STEP_FLOOR_PTS);
        for (let k = 1; k <= 60; k++) {
          if (count >= TARGET_COUNT)
            break;
          const extensionPrice = anchor + sign * step * k;
          if (pass(extensionPrice)) {
            v.pid += 1;
            const entry = { id: v.pid, price: extensionPrice, strikes: 0, lastAbove: gt(closeValue, extensionPrice), isExtension: true };
            if (highSide) {
              highPivots.unshift(entry);
              trimPivots(highPivots);
            } else {
              lowPivots.unshift(entry);
              trimPivots(lowPivots);
            }
            count += 1;
          }
        }
      };
      const insertSorted = (id, price, dist, ids, prices, dists) => {
        let inserted = false;
        const m = dists.length;
        for (let i = 0; i < m; i++) {
          if (!inserted && lt(dist, dists[i])) {
            ids.splice(i, 0, id);
            prices.splice(i, 0, price);
            dists.splice(i, 0, dist);
            inserted = true;
          }
        }
        if (!inserted) {
          ids.push(id);
          prices.push(price);
          dists.push(dist);
        }
        while (dists.length > TARGET_COUNT) {
          ids.pop();
          prices.pop();
          dists.pop();
        }
      };
      const fillSide = (prices, refPrice, sign, step) => {
        const have = prices.length;
        if (have < TARGET_COUNT) {
          const base = have > 0 ? prices[have - 1] : refPrice;
          const st = Math.max(nz(step), EXT_STEP_FLOOR_PTS);
          for (let k = 1; k <= TARGET_COUNT - have; k++)
            prices.push(base + sign * st * k);
        }
      };
      const routeRelevant = (p, refPrice) => {
        if (!isRetired(p)) {
          const dist = Math.abs(p.price - refPrice);
          if (gt(p.price, refPrice))
            insertSorted(p.id, p.price, dist, relAboveIds, relAbovePrices, relAboveDists);
          else
            insertSorted(p.id, p.price, dist, relBelowIds, relBelowPrices, relBelowDists);
        }
      };
      const buildRelevantBothSides = (refPrice) => {
        relAboveIds = [];
        relAbovePrices = [];
        relAboveDists = [];
        relBelowIds = [];
        relBelowPrices = [];
        relBelowDists = [];
        for (const p of highPivots)
          routeRelevant(p, refPrice);
        for (const p of lowPivots)
          routeRelevant(p, refPrice);
        fillSide(relAbovePrices, refPrice, 1, v.lastStep);
        fillSide(relBelowPrices, refPrice, -1, v.lastStep);
      };
      const targetPrice = (prices, index) => prices.length > index ? prices[index] : NaN;
      const bar = bars[bi];
      if (bi > 0) {
        const h1 = bars[bi - 1].high;
        const l1 = bars[bi - 1].low;
        const previousTr = bi > 1 ? Math.max(h1 - l1, Math.max(Math.abs(h1 - bars[bi - 2].close), Math.abs(l1 - bars[bi - 2].close))) : h1 - l1;
        trHistory.push(previousTr);
        if (trHistory.length > 50)
          trHistory.shift();
        const m = trHistory.length;
        const kk = Math.min(14, m);
        let total = 0;
        if (kk > 0)
          for (let i = m - kk; i <= m - 1; i++)
            total = total + trHistory[i];
        const atr14 = kk > 0 ? total / kk : 0;
        v.lastStep = Math.max(nz(atr14), EXT_STEP_FLOOR_PTS);
        const close1 = bars[bi - 1].close;
        processStrikes(highPivots, close1);
        processStrikes(lowPivots, close1);
        procBars.push({ c: close1, h: h1, l: l1 });
        const maxLookback = Math.max(pivotLookback, pivotWideLookback);
        while (procBars.length > maxLookback * 2 + 60)
          procBars.shift();
        processLayer(pivotLookback, false, close1);
        processLayer(pivotWideLookback, true, close1);
        processExtensionSide(true, close1, atr14);
        processExtensionSide(false, close1, atr14);
      }
      buildRelevantBothSides(bar.close);
      const targets = [
        ...[0, 1, 2, 3, 4].map((k) => targetPrice(relAbovePrices, k)),
        ...[0, 1, 2, 3, 4].map((k) => targetPrice(relBelowPrices, k))
      ];
      s.plots[0][bi] = { time: bar.time, value: s.ema34.step(bar.close) ?? NaN, color: COLOR_EMA };
      for (let k = 0; k < 10; k++) {
        const cur = targets[k];
        const prev = prevTargets[k];
        const value = !Number.isNaN(cur) && !Number.isNaN(prev) && ne(cur, prev) ? NaN : cur;
        s.plots[k + 1][bi] = { time: bar.time, value, color: k < 5 ? COLOR_RESISTANCE : COLOR_SUPPORT };
        prevTargets[k] = cur;
      }
    },
    copyVars: (v) => ({
      procBars: v.procBars.slice(),
      highPivots: v.highPivots.map((p) => ({ ...p })),
      lowPivots: v.lowPivots.map((p) => ({ ...p })),
      trHistory: v.trHistory.slice(),
      pid: v.pid,
      lastStep: v.lastStep,
      prevTargets: v.prevTargets.slice()
    }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var ScalpmapEmaPivotTargets = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ScalpmapEmaPivotTargets,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
