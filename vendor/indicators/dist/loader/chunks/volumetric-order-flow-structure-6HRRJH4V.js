import {
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/volumetric-order-flow-structure.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  pivotLen: 3,
  volLookback: 20,
  maxObs: 5,
  boxTransparency: 80,
  hideOverlapping: false,
  showManipulation: true,
  manipSize: 1
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Length", defval: 3, min: 1, group: "Detection" },
  { id: "volLookback", type: "int", title: "Volume Lookback", defval: 20, min: 1, group: "Detection" },
  { id: "maxObs", type: "int", title: "Max Recent Blocks", defval: 5, min: 1, group: "Visuals" },
  { id: "boxTransparency", type: "int", title: "Base Transparency", defval: 80, min: 0, max: 100, group: "Visuals" },
  { id: "hideOverlapping", type: "bool", title: "Hide Overlapping Blocks", defval: false, group: "Visuals" },
  { id: "showManipulation", type: "bool", title: "Show Manipulation Bubbles", defval: true, group: "Manipulation" },
  { id: "manipSize", type: "float", title: "Bubble Sensitivity", defval: 1, min: 0.1, group: "Manipulation" }
];
var plotConfig = [];
var drawingKinds = ["box", "label"];
var metadata = {
  title: "Volumetric Order Flow Structure [LuxAlgo]",
  shortTitle: "LuxAlgo - Volumetric Order Flow Structure",
  overlay: true
};
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var POC_COLOR = "#ff9800";
var NA_COLOR = "transparent";
var WHITE = "#FFFFFF";
var ROWS = 15;
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => a - b <= 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const pivotLen = Math.trunc(cfg.pivotLen);
  const maxObs = Math.trunc(cfg.maxObs);
  const boxTransparency = Math.trunc(cfg.boxTransparency);
  const { hideOverlapping, showManipulation, manipSize } = cfg;
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const mintick = mintickOf(chart);
  const fg = foregroundColorOf(chart);
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ box: 500, line: 500, label: 500 });
  if (n === 0)
    return base;
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const A = (s) => s.toArray().map(num);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const open = bars.map((b) => b.open);
  const close = bars.map((b) => b.close);
  const volume = bars.map((b) => num(b.volume));
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.high), pivotLen, pivotLen));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.low), pivotLen, pivotLen));
  const atr = A(ta.atr(bars, 14));
  const maxVolLookback = A(ta.highest(new Series(bars, (b) => num(b.volume)), 200));
  const formatVolume = (vol) => {
    if (ge(vol, 1e6))
      return `${str.tostring(vol / 1e6, "#.###")}M`;
    if (ge(vol, 1e3))
      return `${str.tostring(vol / 1e3, "#.###")}K`;
    return str.tostring(vol, "#");
  };
  let trend = 0;
  const activeObs = [];
  let lastPh = NaN;
  let lastPhIdx = NaN;
  let lastPl = NaN;
  let lastPlIdx = NaN;
  const crossUp = callsite.crossover();
  const crossDn = callsite.crossunder();
  const deleteOb = (ob) => {
    for (const b of ob.profileBoxes)
      box.delete(b);
    for (const b of ob.histBoxes)
      box.delete(b);
    for (const l of ob.manipBubbles)
      label.delete(l);
    for (const l of ob.manipTexts)
      label.delete(l);
  };
  const drawStructure = (i, startIdx, level, labelText, css, isBullish) => {
    const k = startIdx;
    const pHigh = high[k];
    const pLow = low[k];
    const pOpen = open[k];
    const pClose = close[k];
    const pVol = volume[k];
    const range = Math.max(mintick, high[i] - low[i]);
    let deltaPct = isBullish ? (close[i] - low[i]) / range : (high[i] - close[i]) / range;
    if (!Number.isFinite(deltaPct))
      deltaPct = 0.5;
    const overlapping = [];
    if (hideOverlapping && activeObs.length > 0) {
      for (let j = 0; j < activeObs.length; j++) {
        const ob = activeObs[j];
        if (lt(pLow, ob.high) && gt(pHigh, ob.low))
          overlapping.push(j);
      }
    }
    let shouldDraw = true;
    if (overlapping.length > 0) {
      for (const idx of overlapping) {
        if (le(pVol, activeObs[idx].volume)) {
          shouldDraw = false;
          break;
        }
      }
      if (shouldDraw) {
        overlapping.sort((a2, b) => b - a2);
        for (const idx of overlapping) {
          deleteOb(activeObs[idx]);
          activeObs.splice(idx, 1);
        }
      }
    }
    if (!shouldDraw)
      return;
    const dist = i - startIdx;
    const fillEnd = startIdx + Math.round(dist * Math.max(0.1, deltaPct));
    const a = atr[i] * 0.05;
    const h = Number.isNaN(a) ? mintick * 15 : a;
    box.new(
      startIdx,
      level + h,
      i,
      level - h,
      NA_COLOR,
      void 0,
      void 0,
      void 0,
      void 0,
      String(color.new(css, 92)),
      "",
      void 0,
      WHITE
    );
    box.new(
      startIdx,
      level + h * 1.5,
      fillEnd,
      level - h * 1.5,
      NA_COLOR,
      void 0,
      void 0,
      void 0,
      void 0,
      String(color.new(css, 80)),
      "",
      void 0,
      WHITE
    );
    box.new(
      startIdx,
      level + h * 0.8,
      fillEnd,
      level - h * 0.8,
      NA_COLOR,
      void 0,
      void 0,
      void 0,
      void 0,
      String(color.new(css, 20)),
      "",
      void 0,
      WHITE
    );
    const labelY = isBullish ? level + h * 2 : level - h * 2;
    label.new(
      Math.round((startIdx + i) / 2),
      labelY,
      labelText,
      "bar_index",
      "price",
      "#00000000",
      isBullish ? "label_down" : "label_up",
      css,
      "tiny"
    );
    const baseLine = i + 11;
    const rowStep = (pHigh - pLow) / ROWS;
    const bodyMax = Math.max(pOpen, pClose);
    const bodyMin = Math.min(pOpen, pClose);
    const inBody = (y) => le(y, bodyMax) && ge(y, bodyMin);
    const boxes = [];
    const histBoxes = [];
    const weights = [];
    let maxWeight = 0;
    let pocIndex = -1;
    for (let r = 0; r < ROWS; r++) {
      const distFromMid = Math.abs(r - ROWS / 2);
      let w = Math.trunc(Math.max(2, 12 - distFromMid * 1.5));
      const rTop = pHigh - r * rowStep;
      const rBtm = rTop - rowStep;
      if (inBody(rTop) || inBody(rBtm))
        w += 5;
      weights.push(w);
      if (w > maxWeight) {
        maxWeight = w;
        pocIndex = r;
      }
    }
    for (let r = 0; r < ROWS; r++) {
      const rTop = pHigh - r * rowStep;
      const rBtm = rTop - rowStep;
      const w = weights[r];
      const transp = boxTransparency + (inBody(rTop) ? 0 : 10);
      boxes.push(box.new(
        startIdx,
        rTop,
        i + 10,
        rBtm,
        NA_COLOR,
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(css, Math.min(100, transp))),
        "",
        void 0,
        WHITE
      ));
      const barColor = r === pocIndex ? POC_COLOR : css;
      histBoxes.push(box.new(
        baseLine,
        rTop,
        baseLine + w,
        rBtm,
        NA_COLOR,
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(barColor, 50)),
        "",
        void 0,
        WHITE
      ));
    }
    activeObs.push({
      profileBoxes: boxes,
      histBoxes,
      high: pHigh,
      low: pLow,
      volume: pVol,
      isBullish,
      rowWeights: weights,
      manipBubbles: [],
      manipTexts: []
    });
    if (activeObs.length > maxObs)
      deleteOb(activeObs.shift());
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (!Number.isNaN(ph[i])) {
      lastPh = ph[i];
      lastPhIdx = i - pivotLen;
    }
    if (!Number.isNaN(pl[i])) {
      lastPl = pl[i];
      lastPlIdx = i - pivotLen;
    }
    if (activeObs.length > 0) {
      for (let j = activeObs.length - 1; j >= 0; j--) {
        const ob = activeObs[j];
        const mitigated = ob.isBullish ? lt(close[i], ob.low) : gt(close[i], ob.high);
        if (mitigated) {
          deleteOb(ob);
          activeObs.splice(j, 1);
        } else {
          const baseLine = i + 11;
          const rowStep = (ob.high - ob.low) / 15;
          for (const b of ob.profileBoxes)
            box.set_right(b, i + 10);
          for (let r = 0; r <= 14; r++) {
            const rTop = ob.high - r * rowStep;
            const rBtm = rTop - rowStep;
            const hBox = ob.histBoxes[r];
            box.set_lefttop(hBox, baseLine, rTop);
            box.set_rightbottom(hBox, baseLine + ob.rowWeights[r], rBtm);
          }
          if (showManipulation) {
            const raidHigh = !ob.isBullish && gt(high[i], ob.high) && le(close[i], ob.high);
            const raidLow = ob.isBullish && lt(low[i], ob.low) && ge(close[i], ob.low);
            if (raidHigh || raidLow) {
              const v = volume[i];
              const s = v / maxVolLookback[i] * manipSize;
              const mSize = gt(s, 0.8) ? "huge" : gt(s, 0.6) ? "large" : gt(s, 0.4) ? "normal" : gt(s, 0.2) ? "small" : "tiny";
              const y = raidHigh ? high[i] : low[i];
              const mBubble = label.new(
                i,
                y,
                "",
                "bar_index",
                "price",
                String(color.new(raidHigh ? BEAR_COLOR : BULL_COLOR, 30)),
                "circle",
                void 0,
                mSize
              );
              const mText = label.new(
                i,
                y,
                formatVolume(v),
                "bar_index",
                "price",
                "#00000000",
                raidHigh ? "label_down" : "label_up",
                fg,
                "small"
              );
              ob.manipBubbles.push(mBubble);
              ob.manipTexts.push(mText);
            }
          }
        }
      }
    }
    const isCrossover = crossUp(close[i], lastPh);
    const isCrossunder = crossDn(close[i], lastPl);
    if (!Number.isNaN(lastPh) && isCrossover) {
      drawStructure(i, lastPhIdx, lastPh, trend === -1 ? "CHoCH" : "BOS", BULL_COLOR, true);
      trend = 1;
      lastPh = NaN;
    }
    if (!Number.isNaN(lastPl) && isCrossunder) {
      drawStructure(i, lastPlIdx, lastPl, trend === 1 ? "CHoCH" : "BOS", BEAR_COLOR, false);
      trend = -1;
      lastPl = NaN;
    }
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var VolumetricOrderFlowStructure = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  VolumetricOrderFlowStructure,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
