import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-structure-order-flow.ts
import {
  ta,
  str,
  color,
  array,
  Series,
  line,
  box,
  label,
  polyline,
  table,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var POC_COLOR = "#ff9800";
var DATA = "#DBDBDB";
var HEADERS = "#808080";
var BACKGROUND = "#161616";
var BORDERS = "#2E2E2E";
var BINS_COUNT = 150;
var BOX_TEXT = "#FFFFFF";
var defaultInputs = {
  lookbackInput: 300,
  weightedInput: false,
  vaPercentInput: 70,
  smoothingInput: 3,
  showHeatmapInput: true,
  heatmapTranspInput: 40,
  showPriceDeltaInput: true,
  priceDeltaIntensityInput: 50,
  priceDeltaWidthInput: 100,
  deltaEmaLenInput: 5,
  showPocInput: true,
  showVoidInput: true,
  showVaInput: true,
  curveResolutionInput: 2,
  curvesOffsetInput: 100,
  bullColorInput: BULL_COLOR,
  bearColorInput: BEAR_COLOR,
  showBubblesInput: true,
  volThresholdInput: 2,
  bubbleMinSize: "tiny",
  bubbleMaxSize: "large",
  showDashInput: true,
  dashPosInput: "Top Right",
  dashSizeInput: "Small"
};
var G1 = "Volume Profile Settings";
var G2 = "Visualization";
var G3 = "Dashboard";
var G4 = "Unusual Volume Bubbles";
var G_DELTA = "Volume Delta Backdrop";
var inputConfig = [
  { id: "lookbackInput", type: "int", title: "Lookback Period", defval: 300, min: 50, group: G1 },
  { id: "weightedInput", type: "bool", title: "Weight Recent Volume", defval: false, group: G1 },
  { id: "vaPercentInput", type: "float", title: "Value Area %", defval: 70, min: 1, max: 100, step: 5, group: G1 },
  { id: "smoothingInput", type: "int", title: "Profile Smoothing", defval: 3, min: 0, max: 10, group: G1 },
  { id: "showHeatmapInput", type: "bool", title: "Show Heatmap", defval: true, group: G2 },
  { id: "heatmapTranspInput", type: "int", title: "Heatmap Transparency", defval: 40, min: 0, max: 100, group: G2 },
  { id: "showPriceDeltaInput", type: "bool", title: "Show Volume Delta Panel", defval: true, group: G_DELTA },
  { id: "priceDeltaIntensityInput", type: "int", title: "Delta Intensity", defval: 50, min: 0, max: 100, group: G_DELTA },
  { id: "priceDeltaWidthInput", type: "int", title: "Delta Panel Width", defval: 100, min: 10, max: 300, group: G_DELTA },
  { id: "deltaEmaLenInput", type: "int", title: "Delta Smoothing Length", defval: 5, min: 1, group: G_DELTA },
  { id: "showPocInput", type: "bool", title: "Show Point of Control (POC)", defval: true, group: G2 },
  { id: "showVoidInput", type: "bool", title: "Highlight Widest Void", defval: true, group: G2 },
  { id: "showVaInput", type: "bool", title: "Show Value Area (VAH/VAL)", defval: true, group: G2 },
  { id: "curveResolutionInput", type: "int", title: "Curve Resolution (Sampling)", defval: 2, min: 1, max: 10, group: G2 },
  { id: "curvesOffsetInput", type: "int", title: "Curves X-Offset (Future Bars)", defval: 100, min: 20, group: G2 },
  { id: "bullColorInput", type: "color", title: "Lower Depth Color", defval: BULL_COLOR, group: G2, inline: "c1" },
  { id: "bearColorInput", type: "color", title: "Upper Depth Color", defval: BEAR_COLOR, group: G2, inline: "c1" },
  { id: "showBubblesInput", type: "bool", title: "Show Bubbles", defval: true, group: G4 },
  {
    id: "volThresholdInput",
    type: "float",
    title: "Sensitivity (Z-Score)",
    defval: 2,
    min: 0.5,
    max: 10,
    step: 0.5,
    group: G4,
    tooltip: "Standard deviations above mean volume to trigger a bubble."
  },
  {
    id: "bubbleMinSize",
    type: "string",
    title: "Min Bubble Size",
    defval: "tiny",
    options: ["tiny", "small", "normal"],
    group: G4,
    inline: "sz"
  },
  {
    id: "bubbleMaxSize",
    type: "string",
    title: "Max Bubble Size",
    defval: "large",
    options: ["small", "normal", "large", "huge"],
    group: G4,
    inline: "sz"
  },
  { id: "showDashInput", type: "bool", title: "Show Dashboard", defval: true, group: G3 },
  {
    id: "dashPosInput",
    type: "string",
    title: "Position",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: G3
  },
  { id: "dashSizeInput", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], group: G3 }
];
var plotConfig = [];
var drawingKinds = ["box", "line", "label", "polyline", "table"];
var alertConditions = [
  { id: "alert0", title: "Unusual Volume Detected", message: "Extreme volume spike detected on {{ticker}}" }
];
var metadata = {
  title: "Liquidity Structure & Order Flow [LuxAlgo]",
  shortTitle: "LuxAlgo - Liquidity Structure & Order Flow",
  overlay: true
};
var MAX_OBJECTS = 500;
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => a - b <= 1e-10;
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var nz = (v) => Number.isNaN(v) ? 0 : v;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const lookback = Math.trunc(cfg.lookbackInput);
  const smoothing = Math.trunc(cfg.smoothingInput);
  const offset = Math.trunc(cfg.curvesOffsetInput);
  const resolution = Math.trunc(cfg.curveResolutionInput);
  const thr = cfg.volThresholdInput;
  const bull = cfg.bullColorInput;
  const bear = cfg.bearColorInput;
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const mintick = mintickOf(chart);
  const dashPos = { "Top Right": "top_right", "Bottom Right": "bottom_right", "Bottom Left": "bottom_left" }[cfg.dashPosInput];
  const dashSize = { Tiny: "tiny", Small: "small", Normal: "normal" }[cfg.dashSizeInput];
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const volume = bars.map((b) => num(b.volume));
  const volS = Series.fromArray(bars, volume);
  const volMa = ta.sma(volS, 200).toArray().map(num);
  const volStd = ta.stdev(volS, 200).toArray().map(num);
  const unusual = volume.map((v, i) => gt(v, volMa[i] + thr * volStd[i]));
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    alerts: alertStates(alertConditions, bars, [unusual])
  };
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  if (n === 0)
    return base;
  const highs = ta.highest(new Series(bars, (b) => b.high), lookback).toArray().map(num);
  const lows = ta.lowest(new Series(bars, (b) => b.low), lookback).toArray().map(num);
  const rawBarDelta = bars.map((b) => gt(b.close, b.open) ? num(b.volume) : lt(b.close, b.open) ? -num(b.volume) : 0);
  const smoothDelta = ta.ema(Series.fromArray(bars, rawBarDelta), Math.trunc(cfg.deltaEmaLenInput)).toArray().map(num);
  const L = n - 1;
  setDrawingBar(L, true);
  const at = (a, k) => k >= 0 && k < a.length ? a[k] : NaN;
  const closes = bars.map((b) => b.close);
  const opens = bars.map((b) => b.open);
  const hiArr = bars.map((b) => b.high);
  const loArr = bars.map((b) => b.low);
  const hi = highs[L];
  const lo = lows[L];
  const priceRange = hi - lo;
  const mid = (hi + lo) / 2;
  const binStep = priceRange / BINS_COUNT;
  const rawBins = new Array(BINS_COUNT).fill(0);
  const smoothBins = new Array(BINS_COUNT).fill(0);
  const dProfile = new Array(BINS_COUNT).fill(0);
  let buyAgg = 0, sellAgg = 0;
  for (let i = 0; i <= lookback - 1; i++) {
    const w = cfg.weightedInput ? 1 - i / lookback : 1;
    const p = at(closes, L - i);
    const v = nz(at(volume, L - i)) * w;
    if (gt(at(closes, L - i), at(opens, L - i)))
      buyAgg += v;
    else if (lt(at(closes, L - i), at(opens, L - i)))
      sellAgg += v;
    const bIdx = Math.min(BINS_COUNT - 1, Math.max(0, Math.trunc((p - lo) / binStep)));
    rawBins[bIdx] = rawBins[bIdx] + v;
    dProfile[bIdx] = dProfile[bIdx] + at(smoothDelta, L - i);
  }
  for (let k = 0; k <= BINS_COUNT - 1; k++) {
    let sum = 0, wSum = 0;
    for (let s = -smoothing; s <= smoothing; s++) {
      const idx = k + s;
      if (idx >= 0 && idx < BINS_COUNT) {
        const sw = 1 / (1 + Math.abs(s));
        sum += rawBins[idx] * sw;
        wSum += sw;
      }
    }
    smoothBins[k] = sum / wSum;
  }
  const maxVol = array.max(array.from(...smoothBins));
  const totalVol = array.sum(array.from(...rawBins));
  const pocIdx = array.indexof(array.from(...smoothBins), maxVol);
  const pocPrice = lo + binStep * pocIdx + binStep / 2;
  const vThres = maxVol * 0.15;
  let lVoidStart = 0, lVoidEnd = 0, cVoidStart = -1, mVoidLen = 0;
  for (let k = 0; k <= BINS_COUNT - 1; k++) {
    if (lt(smoothBins[k], vThres)) {
      if (cVoidStart === -1)
        cVoidStart = k;
      const len = k - cVoidStart + 1;
      if (len > mVoidLen) {
        mVoidLen = len;
        lVoidStart = cVoidStart;
        lVoidEnd = k;
      }
    } else {
      cVoidStart = -1;
    }
  }
  const voidTop = lo + (lVoidEnd + 1) * binStep;
  const voidBot = lo + lVoidStart * binStep;
  const voidMid = (voidTop + voidBot) / 2;
  const vaTarget = totalVol * (cfg.vaPercentInput / 100);
  let curVaVol = at(smoothBins, pocIdx);
  let upIdx = pocIdx, dnIdx = pocIdx;
  while (lt(curVaVol, vaTarget) && (upIdx < BINS_COUNT - 1 || dnIdx > 0)) {
    const uV = upIdx < BINS_COUNT - 1 ? smoothBins[upIdx + 1] : 0;
    const dV = dnIdx > 0 ? smoothBins[dnIdx - 1] : 0;
    if (ge(uV, dV) && upIdx < BINS_COUNT - 1) {
      upIdx += 1;
      curVaVol += uV;
    } else if (dnIdx > 0) {
      dnIdx -= 1;
      curVaVol += dV;
    } else {
      break;
    }
  }
  const vah = lo + (upIdx + 1) * binStep;
  const val = lo + dnIdx * binStep;
  let upperVolTotal = 0, lowerVolTotal = 0;
  for (let k = 0; k <= BINS_COUNT - 1; k++) {
    if (ge(lo + k * binStep, mid))
      upperVolTotal += smoothBins[k];
    else
      lowerVolTotal += smoothBins[k];
  }
  const upperPerc = upperVolTotal / totalVol * 100;
  const lowerPerc = lowerVolTotal / totalVol * 100;
  const deltaAgg = buyAgg - sellAgg;
  const skewRatio = upperVolTotal / Math.max(0.1, lowerVolTotal);
  const close = closes[L];
  const distToPoc = (close - pocPrice) / close * 100;
  const rangeLoc = (close - lo) / Math.max(1e-4, priceRange) * 100;
  let maxCum = 0, tempCum = 0;
  const midBin = Math.trunc(BINS_COUNT / 2);
  for (let k = 0; k <= BINS_COUNT - 1; k++) {
    tempCum += smoothBins[k] / maxVol;
    if (k === midBin || k === BINS_COUNT - 1) {
      maxCum = Math.max(maxCum, tempCum);
      tempCum = 0;
    }
  }
  const scaleFactor = offset * 0.9 / Math.max(0.1, maxCum);
  const curveX = new Array(BINS_COUNT).fill(L + offset);
  for (let k = midBin; k <= BINS_COUNT - 1; k++) {
    let localCum = 0;
    for (let s = midBin; s <= k; s++)
      localCum += smoothBins[s] / maxVol;
    curveX[k] = L + offset - localCum * scaleFactor;
  }
  for (let k = midBin - 1; k >= 0; k--) {
    let localCum = 0;
    for (let s = k; s <= midBin - 1; s++)
      localCum += smoothBins[s] / maxVol;
    curveX[k] = L + offset - localCum * scaleFactor;
  }
  if (cfg.showPriceDeltaInput) {
    let maxD = 0;
    for (const dVal of dProfile)
      maxD = Math.max(maxD, Math.abs(dVal));
    const intensity = cfg.priceDeltaIntensityInput;
    for (let k = 0; k <= BINS_COUNT - 1; k++) {
      const dVal = dProfile[k];
      const bBot = lo + binStep * k;
      const bTop = bBot + binStep;
      if (gt(Math.abs(dVal), 0) && ge(bBot, val) && le(bTop, vah)) {
        const norm = maxD > 0 ? Math.abs(dVal) / maxD : 0;
        const baseCol = ge(dVal, 0) ? BULL_COLOR : BEAR_COLOR;
        const transp = 100 - Math.trunc(norm * (intensity / 100) * 85);
        const dCol = String(color.new(baseCol, transp));
        const xLimit = Math.trunc(curveX[k]);
        if (xLimit > L) {
          box.new(
            L,
            bTop,
            xLimit,
            bBot,
            "transparent",
            void 0,
            void 0,
            void 0,
            void 0,
            dCol,
            void 0,
            void 0,
            BOX_TEXT
          );
        }
      }
    }
  }
  if (cfg.showHeatmapInput) {
    const tr = cfg.heatmapTranspInput;
    for (let k = 0; k <= BINS_COUNT - 1; k++) {
      const norm = smoothBins[k] / maxVol;
      if (gt(norm, 0.01)) {
        const bBot = lo + binStep * k;
        const bTop = bBot + binStep;
        const dyTr = Math.trunc(tr + (100 - tr) * (1 - Math.pow(norm, 0.7)));
        const bCl = gt(bBot + binStep / 2, mid) ? bear : bull;
        box.new(
          L - lookback,
          bTop,
          L,
          bBot,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(bCl, dyTr)),
          void 0,
          void 0,
          BOX_TEXT
        );
      }
    }
    box.new(
      L - lookback,
      hi,
      L,
      lo,
      String(color.new(fg, 70)),
      void 0,
      "dotted",
      void 0,
      void 0,
      "transparent",
      void 0,
      void 0,
      BOX_TEXT
    );
  }
  if (cfg.showBubblesInput) {
    const bearBaseY = hi + priceRange * 0.08;
    const bullBaseY = lo - priceRange * 0.08;
    const laneGap = priceRange * 0.06;
    const bearLanesX = [1e10, 1e10, 1e10];
    const bullLanesX = [1e10, 1e10, 1e10];
    for (let i = 0; i <= lookback - 1; i++) {
      const j = L - i;
      const v = nz(at(volume, j));
      const ma = nz(at(volMa, j));
      const sd = nz(at(volStd, j));
      const z = sd > 0 ? (v - ma) / sd : 0;
      const rvol = ma > 0 ? v / ma : 0;
      if (ge(z, thr) && gt(rvol, 1.5)) {
        const isBull = gt(at(closes, j), at(opens, j));
        const baseCol = isBull ? bull : bear;
        const x = j;
        const clearance = ge(z, thr + 5) ? 14 : ge(z, thr + 3) ? 10 : 6;
        let lane = 0;
        const activeLanesX = isBull ? bullLanesX : bearLanesX;
        let foundLane = false;
        for (let l = 0; l <= 2; l++) {
          if (ge(activeLanesX[l] - x, clearance)) {
            lane = l;
            activeLanesX[l] = x;
            foundLane = true;
            break;
          }
        }
        if (!foundLane) {
          lane = array.indexof(array.from(...activeLanesX), Math.max(...activeLanesX));
          activeLanesX[lane] = x;
        }
        const targetY = isBull ? bullBaseY - lane * laneGap : bearBaseY + lane * laneGap;
        const startY = isBull ? at(loArr, j) : at(hiArr, j);
        line.new(x, startY, x, targetY, "bar_index", "none", String(color.new(baseCol, 75)), "dashed", 1);
        const bSize = lt(z, thr + 1) ? "tiny" : lt(z, thr + 3) ? "small" : lt(z, thr + 5) ? "normal" : lt(z, thr + 7) ? "large" : "huge";
        const normZ = Math.min(1, (z - thr) / 6);
        const bCol = String(color.new(baseCol, 20 + Math.trunc((1 - normZ) * 60)));
        const volTxt = ge(z, thr + 3) ? str.tostring(nz(at(volume, j)), "volume") : "";
        if (ge(z, thr + 4)) {
          label.new(x, targetY, "", "bar_index", "price", String(color.new(baseCol, 85)), "circle", void 0, "huge");
        }
        label.new(
          x,
          targetY,
          volTxt,
          "bar_index",
          "price",
          bCol,
          volTxt !== "" ? "label_center" : "circle",
          color.white,
          bSize
        );
      }
    }
  }
  const boxEnd = L;
  const drawEnd = L + offset;
  if (cfg.showPocInput) {
    line.new(L - lookback, pocPrice, boxEnd, pocPrice, "bar_index", "none", String(color.new(POC_COLOR, 85)), "solid", 10);
    line.new(L - lookback, pocPrice, boxEnd, pocPrice, "bar_index", "none", String(color.new(POC_COLOR, 60)), "solid", 4);
    line.new(L - lookback, pocPrice, boxEnd, pocPrice, "bar_index", "none", POC_COLOR, "solid", 1);
    label.new(boxEnd + 2, pocPrice, "POC", "bar_index", "price", POC_COLOR, "label_left", color.white, "small");
  }
  if (cfg.showVoidInput) {
    box.new(
      L + 2,
      voidTop,
      L + 6,
      voidBot,
      String(color.new(fg, 70)),
      void 0,
      void 0,
      void 0,
      void 0,
      String(color.new(fg, 90)),
      void 0,
      void 0,
      BOX_TEXT
    );
    label.new(L + 6, voidMid, "Void", "bar_index", "price", String(color.new(fg, 30)), "label_left", bg, "small");
  }
  if (cfg.showVaInput) {
    line.new(boxEnd, vah, drawEnd, vah, "bar_index", "none", bear, "dotted");
    line.new(boxEnd, val, drawEnd, val, "bar_index", "none", bull, "dotted");
  }
  line.new(boxEnd, mid, drawEnd, mid, "bar_index", "none", String(color.new(fg, 70)), "dotted");
  const cpSf = [], cpBf = [];
  const cpSl = [], cpBl = [];
  cpSf.push(chartPoint.from_index(L + offset, mid));
  for (let k = midBin; k <= BINS_COUNT - 1; k += resolution) {
    const p = chartPoint.from_index(Math.trunc(curveX[k]), lo + binStep * k + binStep / 2);
    cpSf.push(p);
    cpSl.push(p);
  }
  cpSf.push(chartPoint.from_index(L + offset, hi));
  cpBf.push(chartPoint.from_index(L + offset, mid));
  for (let i = 0; i <= midBin - 1; i += resolution) {
    const k = midBin - 1 - i;
    const p = chartPoint.from_index(Math.trunc(curveX[k]), lo + binStep * k + binStep / 2);
    cpBf.push(p);
    cpBl.push(p);
  }
  cpBf.push(chartPoint.from_index(L + offset, lo));
  polyline.new(cpSf, false, true, "bar_index", "transparent", String(color.new(bear, 80)));
  polyline.new(cpBf, false, true, "bar_index", "transparent", String(color.new(bull, 80)));
  polyline.new(cpSl, false, false, "bar_index", bear, void 0, void 0, 2);
  polyline.new(cpBl, false, false, "bar_index", bull, void 0, void 0, 2);
  const xHeatmapEnd = L;
  const xSpine = L + offset;
  const xMid = L + offset / 2;
  const xUpperTip = curveX[BINS_COUNT - 1];
  const xLowerTip = curveX[0];
  const labelXUp = eq(upperVolTotal, 0) || ge(xUpperTip, xSpine) ? xHeatmapEnd : le(xUpperTip, xMid) ? xMid : xUpperTip;
  const labelXDn = eq(lowerVolTotal, 0) || ge(xLowerTip, xSpine) ? xHeatmapEnd : le(xLowerTip, xMid) ? xMid : xLowerTip;
  label.new(
    Math.trunc(labelXUp),
    hi,
    `Upper Vol: ${str.tostring(upperVolTotal, "volume")}`,
    "bar_index",
    "price",
    bear,
    eq(labelXUp, xMid) ? "label_down" : "label_right",
    color.white,
    "small"
  );
  label.new(
    Math.trunc(labelXDn),
    lo,
    `Lower Vol: ${str.tostring(lowerVolTotal, "volume")}`,
    "bar_index",
    "price",
    bull,
    eq(labelXDn, xMid) ? "label_up" : "label_right",
    color.white,
    "small"
  );
  if (cfg.showDashInput) {
    const dash = table.new(dashPos, 2, 13, BACKGROUND, BORDERS, 1);
    const cell = (col, row, txt, c = "#FFFFFF", halign = "right") => table.cell(dash, col, row, txt, void 0, void 0, c, halign, void 0, dashSize);
    const divider = (row, lastCol) => {
      table.merge_cells(dash, 0, row, lastCol, row);
      cell(0, row, "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501", BORDERS, "center");
    };
    const pct = (x) => `${str.tostring(x, "#.##")}%`;
    table.merge_cells(dash, 0, 0, 1, 0);
    cell(0, 0, "Liquidity Depth", DATA, "center");
    divider(1, 1);
    cell(0, 2, "POC Price", HEADERS, "left");
    cell(1, 2, str.tostring(pocPrice, "mintick", mintick), DATA);
    cell(0, 3, "Dist. to POC", HEADERS, "left");
    cell(1, 3, pct(distToPoc), DATA);
    cell(0, 4, "VA Range", HEADERS, "left");
    cell(1, 4, `${str.tostring(val, "mintick", mintick)} - ${str.tostring(vah, "mintick", mintick)}`, DATA);
    divider(5, 1);
    cell(0, 6, "Mass Skew", HEADERS, "left");
    cell(1, 6, `${str.tostring(skewRatio, "#.##")}x`, DATA);
    cell(0, 7, "Upper Mass", bear, "left");
    cell(1, 7, pct(upperPerc), DATA);
    cell(0, 8, "Lower Mass", bull, "left");
    cell(1, 8, pct(lowerPerc), DATA);
    divider(9, 1);
    cell(0, 10, "Agg. Delta", HEADERS, "left");
    cell(1, 10, str.tostring(deltaAgg, "volume"), ge(deltaAgg, 0) ? BULL_COLOR : BEAR_COLOR);
    cell(0, 11, "Range Loc.", HEADERS, "left");
    cell(1, 11, pct(rangeLoc), DATA);
    cell(0, 12, "Total Volume", HEADERS, "left");
    cell(1, 12, str.tostring(totalVol, "volume"), DATA);
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var LiquidityStructureOrderFlow = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions
};
export {
  LiquidityStructureOrderFlow,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
