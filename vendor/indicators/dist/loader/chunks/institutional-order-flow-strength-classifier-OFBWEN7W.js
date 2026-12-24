// src/community/institutional-order-flow-strength-classifier.ts
import {
  ta,
  str,
  color,
  math,
  callsite,
  Series,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  pivotLen: 5,
  maxOBs: 5,
  bullColor: "rgba(8, 153, 129, 0.2)",
  bearColor: "rgba(242, 54, 69, 0.2)",
  hideOverlapped: true,
  showLabels: true,
  showStrongest: true,
  bufferSize: 5
};
var OB_GROUP = "Order Block Settings";
var VIS_GROUP = "Visualization";
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Lookback", defval: 5, min: 2, group: OB_GROUP },
  { id: "maxOBs", type: "int", title: "Max Unmitigated OBs", defval: 5, min: 1, max: 50, group: OB_GROUP },
  { id: "bullColor", type: "color", title: "Bullish OB Color", defval: "rgba(8, 153, 129, 0.2)", group: VIS_GROUP },
  { id: "bearColor", type: "color", title: "Bearish OB Color", defval: "rgba(242, 54, 69, 0.2)", group: VIS_GROUP },
  { id: "hideOverlapped", type: "bool", title: "Hide Overlapped Zones", defval: true, group: VIS_GROUP },
  { id: "showLabels", type: "bool", title: "Show Strength Labels", defval: true, group: VIS_GROUP },
  { id: "showStrongest", type: "bool", title: "Show Strongest OB Plot", defval: true, group: VIS_GROUP },
  { id: "bufferSize", type: "int", title: "Strongest OB Buffer Size", defval: 5, min: 1, max: 100, group: VIS_GROUP }
];
var plotConfig = [
  { id: "plot0", title: "Strongest OB Top", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Strongest OB Bottom", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Strongest OB Median", color: "#2962FF", lineWidth: 2 }
];
var fillConfig = [{ id: "fill0", plot1: "plot0", plot2: "plot1", title: "Strongest OB Zone Fill" }];
var drawingKinds = ["box", "label"];
var metadata = {
  title: "Institutional Order Flow Strength Classifier [LuxAlgo]",
  shortTitle: "LuxAlgo - Institutional Order Flow Strength Classifier",
  overlay: true
};
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var BOX_TEXT = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => b - a >= -EPS;
var ge = (a, b) => a - b >= -EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function calculateStrength(obRange, breakoutDist, relVol) {
  const dispFactor = Math.min(breakoutDist / (obRange * 5), 1);
  const volFactor = Math.min(relVol / 2, 1);
  const score = (dispFactor * 0.6 + volFactor * 0.4) * 100;
  return math.round(score, 1);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const pivotLen = Math.trunc(cfg.pivotLen);
  const maxOBs = Math.trunc(cfg.maxOBs);
  const bufferSize = Math.trunc(cfg.bufferSize);
  const volSMA = ta.sma(new Series(bars, (b) => b.volume ?? NaN), 20).toArray();
  const hiArr = ta.pivothigh(new Series(bars, (b) => b.high), pivotLen, pivotLen).toArray();
  const loArr = ta.pivotlow(new Series(bars, (b) => b.low), pivotLen, pivotLen).toArray();
  const bullCross = callsite.crossover();
  const bearCross = callsite.crossunder();
  resetDrawings({ box: 100, label: 100 });
  const obArray = [];
  let lastHi = NaN;
  let lastLo = NaN;
  let lastHiIdx = NaN;
  let lastLoIdx = NaN;
  let prevAvg = NaN;
  const top = new Array(n).fill(NaN);
  const btm = new Array(n).fill(NaN);
  const mid = new Array(n).fill(NaN);
  const topColors = new Array(n).fill("transparent");
  const midColors = new Array(n).fill("transparent");
  const fillColors = new Array(n).fill("transparent");
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const hi = hiArr[i] ?? NaN;
    const lo = loArr[i] ?? NaN;
    if (!isNaN(hi)) {
      lastHi = hi;
      lastHiIdx = i - pivotLen;
    }
    if (!isNaN(lo)) {
      lastLo = lo;
      lastLoIdx = i - pivotLen;
    }
    const bullBOS = bullCross(b.close, lastHi);
    const bearBOS = bearCross(b.close, lastLo);
    if (bullBOS || bearBOS) {
      const searchLen = i - (bullBOS ? lastHiIdx : lastLoIdx);
      let obTop = NaN;
      let obBtm = NaN;
      let obIdx = NaN;
      let obVol = NaN;
      const step = searchLen >= 1 ? 1 : -1;
      if (bullBOS) {
        let minLow = NaN;
        for (let k = 1; step > 0 ? k <= searchLen : k >= searchLen; k += step) {
          const c = bars[i - k];
          if (c && lt(c.close, c.open)) {
            if (isNaN(minLow) || lt(c.low, minLow)) {
              minLow = c.low;
              obTop = c.high;
              obBtm = c.low;
              obIdx = k;
              obVol = c.volume ?? NaN;
            }
          }
        }
        lastHi = NaN;
      } else {
        let maxHigh = NaN;
        for (let k = 1; step > 0 ? k <= searchLen : k >= searchLen; k += step) {
          const c = bars[i - k];
          if (c && gt(c.close, c.open)) {
            if (isNaN(maxHigh) || gt(c.high, maxHigh)) {
              maxHigh = c.high;
              obTop = c.high;
              obBtm = c.low;
              obIdx = k;
              obVol = c.volume ?? NaN;
            }
          }
        }
        lastLo = NaN;
      }
      if (!isNaN(obIdx)) {
        const obHeight = obTop - obBtm;
        const breakoutDist = bullBOS ? b.close - obTop : obBtm - b.close;
        const avgVol = volSMA[i - obIdx] ?? NaN;
        const strength = calculateStrength(obHeight, breakoutDist, obVol / avgVol);
        obArray.unshift({
          top: obTop,
          bottom: obBtm,
          startTime: bars[i - obIdx].time * toMs,
          strength,
          isBullish: bullBOS,
          boxId: null,
          labelId: null,
          mitigated: false
        });
      }
    }
    for (const ob of obArray) {
      if (!ob.mitigated && (ob.isBullish ? lt(b.low, ob.bottom) : gt(b.high, ob.top)))
        ob.mitigated = true;
    }
    let strongestTop = NaN;
    let strongestBottom = NaN;
    let strongestAvgPrice = NaN;
    let strongestIsBullish = false;
    let maxStrength = -1;
    let checkedCount = 0;
    for (const ob of obArray) {
      if (ob.mitigated)
        continue;
      if (gt(ob.strength, maxStrength)) {
        maxStrength = ob.strength;
        strongestTop = ob.top;
        strongestBottom = ob.bottom;
        strongestAvgPrice = (ob.top + ob.bottom) / 2;
        strongestIsBullish = ob.isBullish;
      }
      checkedCount += 1;
      if (checkedCount >= bufferSize)
        break;
    }
    const plotCol = isNaN(strongestAvgPrice) ? void 0 : strongestIsBullish ? cfg.bullColor : cfg.bearColor;
    const hasChanged = ne(strongestAvgPrice, prevAvg);
    prevAvg = strongestAvgPrice;
    if (cfg.showStrongest) {
      top[i] = strongestTop;
      btm[i] = strongestBottom;
      mid[i] = strongestAvgPrice;
    }
    if (!hasChanged) {
      topColors[i] = String(color.new(plotCol, 70));
      midColors[i] = String(color.new(plotCol, 40));
      fillColors[i] = String(color.new(plotCol, 90));
    }
    if (i === n - 1) {
      let activeCount = 0;
      const occupiedTops = [];
      const occupiedBtms = [];
      for (const ob of obArray) {
        let isOverlapped = false;
        if (!ob.mitigated && cfg.hideOverlapped) {
          for (let j = 0; j < occupiedTops.length; j++) {
            const otherTop = occupiedTops[j];
            const otherBtm = occupiedBtms[j];
            if (le(ob.top, otherTop) && ge(ob.top, otherBtm) || le(ob.bottom, otherTop) && ge(ob.bottom, otherBtm) || ge(ob.top, otherTop) && le(ob.bottom, otherBtm)) {
              isOverlapped = true;
              break;
            }
          }
        }
        if (!ob.mitigated && !isOverlapped && activeCount < maxOBs) {
          activeCount += 1;
          occupiedTops.push(ob.top);
          occupiedBtms.push(ob.bottom);
          const obCol = ob.isBullish ? cfg.bullColor : cfg.bearColor;
          const labelCol = ob.isBullish ? BULL_COLOR : BEAR_COLOR;
          if (ob.boxId === null) {
            ob.boxId = box.new(
              ob.startTime,
              ob.top,
              b.time * toMs,
              ob.bottom,
              obCol,
              void 0,
              "dashed",
              void 0,
              "bar_time",
              obCol,
              void 0,
              void 0,
              BOX_TEXT
            );
          }
          if (cfg.showLabels && ob.labelId === null) {
            ob.labelId = label.new(
              b.time * toMs,
              (ob.top + ob.bottom) / 2,
              str.format("{0}%", ob.strength),
              "bar_time",
              "price",
              "#00000000",
              "label_left",
              labelCol,
              "small",
              "center"
            );
          }
        } else {
          if (ob.boxId !== null) {
            box.delete(ob.boxId);
            ob.boxId = null;
          }
          if (ob.labelId !== null) {
            label.delete(ob.labelId);
            ob.labelId = null;
          }
        }
      }
    }
    if (obArray.length > 100) {
      for (let k = obArray.length - 1; k >= 0; k--) {
        const ob = obArray[k];
        if (ob.mitigated && obArray.length > 50)
          obArray.splice(k, 1);
        else if (obArray.length > 100)
          obArray.pop();
      }
    }
  }
  setDrawingBar(null);
  const pts = (values, colors) => values.map((v, i) => ({
    time: bars[i].time,
    value: Number.isFinite(v) ? v : NaN,
    color: colors[i]
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: pts(top, topColors), plot1: pts(btm, topColors), plot2: pts(mid, midColors) },
    fills: [{ id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Strongest OB Zone Fill" }, colors: fillColors }],
    ...drawingOutputs(bars, toMs === 1 ? "ms" : "s")
  };
}
var InstitutionalOrderFlowStrengthClassifier = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  drawingKinds
};
export {
  InstitutionalOrderFlowStrengthClassifier,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
