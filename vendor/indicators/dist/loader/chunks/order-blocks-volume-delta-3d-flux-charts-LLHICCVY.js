import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  foregroundColorOf,
  mintickOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/order-blocks-volume-delta-3d-flux-charts.ts
import {
  ta,
  Series,
  color,
  math,
  str,
  timeframe,
  box,
  label,
  polyline,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  swingLen: 5,
  bullObColor: "rgba(8, 153, 129, 0.45)",
  bearObColor: "rgba(242, 54, 69, 0.45)",
  invMethod: "Wick",
  showNearestX: 3,
  extendZones: 10,
  showRetestLbl: true,
  hideInvalid: true,
  vdEnable: true,
  vdBullColor: "rgba(8, 153, 129, 0.35)",
  vdBearColor: "rgba(242, 54, 69, 0.35)",
  vd3D: true,
  vd3DDepth: 5,
  displayStyle: "Vertical",
  vdTfIn: "",
  showTotalVol: true,
  showDeltaPct: true,
  vdTextColor: "#FFFFFF",
  alBullOB: true,
  alBearOB: true,
  alBullRetest: true,
  alBearRetest: true
};
var G_OB = "ORDER BLOCKS";
var G_VD = "VOLUME DELTA";
var G_AL = "ALERTS";
var inputConfig = [
  { id: "swingLen", type: "int", title: "Swing Length", defval: 5, min: 1, group: G_OB, inline: "sw", display: "none" },
  { id: "bullObColor", type: "color", title: "", defval: "rgba(8, 153, 129, 0.45)", group: G_OB, inline: "sw" },
  { id: "bearObColor", type: "color", title: "", defval: "rgba(242, 54, 69, 0.45)", group: G_OB, inline: "sw" },
  { id: "invMethod", type: "string", title: "Invalidation", defval: "Wick", options: ["Wick", "Close"], group: G_OB, display: "none" },
  { id: "showNearestX", type: "int", title: "Show Nearest", defval: 3, min: 1, max: 20, group: G_OB, display: "none" },
  {
    id: "extendZones",
    type: "int",
    title: "Extend Zones",
    defval: 10,
    min: 0,
    group: G_OB,
    tooltip: "This will extend the zones by X candles.",
    display: "none"
  },
  { id: "showRetestLbl", type: "bool", title: "Retest Labels", defval: true, group: G_OB, inline: "tog" },
  { id: "hideInvalid", type: "bool", title: "Hide Invalidated Zones", defval: true, group: G_OB, inline: "tog" },
  { id: "vdEnable", type: "bool", title: "Enable", defval: true, group: G_VD, inline: "vd" },
  { id: "vdBullColor", type: "color", title: "", defval: "rgba(8, 153, 129, 0.35)", group: G_VD, inline: "vd" },
  { id: "vdBearColor", type: "color", title: "", defval: "rgba(242, 54, 69, 0.35)", group: G_VD, inline: "vd" },
  { id: "vd3D", type: "bool", title: "3D", defval: true, group: G_VD, inline: "3d", tooltip: "Adds 3D-style depth faces." },
  { id: "vd3DDepth", type: "int", title: "", defval: 5, min: 1, max: 5, group: G_VD, inline: "3d", display: "none" },
  {
    id: "displayStyle",
    type: "string",
    title: "Display Style",
    defval: "Vertical",
    options: ["Vertical", "Horizontal"],
    group: G_VD,
    tooltip: "Horizontal: split shown top/bottom.\nVertical: split shown left/right across the zone.",
    display: "none"
  },
  {
    id: "vdTfIn",
    type: "timeframe",
    title: "Volume Delta Timeframe",
    defval: "",
    group: G_VD,
    tooltip: "Lower timeframe used to estimate delta"
  },
  {
    id: "showTotalVol",
    type: "bool",
    title: "Display Total Volume",
    defval: true,
    group: G_VD,
    inline: "vd2",
    tooltip: "Displays total volume (Bull+Bear) from the active delta source."
  },
  {
    id: "showDeltaPct",
    type: "bool",
    title: "Show Delta %",
    defval: true,
    group: G_VD,
    inline: "vd2",
    tooltip: "Shows bullish vs bearish volume split.\nIf selected TF is lower than chart TF, uses LTF data; otherwise uses chart TF."
  },
  { id: "vdTextColor", type: "color", title: "", defval: "#FFFFFF", group: G_VD, inline: "vd2" },
  { id: "alBullOB", type: "bool", title: "Bullish Order Block", defval: true, group: G_AL, inline: "oba" },
  { id: "alBearOB", type: "bool", title: "Bearish Order Block", defval: true, group: G_AL, inline: "oba" },
  { id: "alBullRetest", type: "bool", title: "Bullish OB Retest", defval: true, group: G_AL, inline: "obr" },
  { id: "alBearRetest", type: "bool", title: "Bearish OB Retest", defval: true, group: G_AL, inline: "obr" }
];
var plotConfig = [];
var usesVisibleRange = true;
var metadata = {
  title: "Order Blocks Volume Delta 3D | Flux Charts",
  shortTitle: "Order Blocks Volume Delta 3D | Flux Charts",
  overlay: true
};
var LIMITS = { box: 500, label: 500, line: 500, polyline: 100 };
var MAX_STORED_OBS = 50;
var RETEST_SIZE = 4;
var N_BINS = 40;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  if (cfg.vdTfIn.trim() !== "" && chartTf !== "" && timeframe.in_seconds(cfg.vdTfIn) > timeframe.in_seconds(chartTf)) {
    throw new Error(`The chart's timeframe must be greater or equal to the \`${cfg.vdTfIn}\` timeframe used with \`request.security_lower_tf()\`.`);
  }
  const swingLen = cfg.swingLen;
  const mintick = mintickOf(chart);
  const fg = foregroundColorOf(chart);
  const o = bars.map((b) => b.open);
  const h = bars.map((b) => b.high);
  const l = bars.map((b) => b.low);
  const c = bars.map((b) => b.close);
  const vTot = bars.map((b) => b.volume ?? NaN);
  const vBull = bars.map((b, i) => gt(b.close, b.open) ? vTot[i] : 0);
  const vBear = bars.map((b, i) => lt(b.close, b.open) ? vTot[i] : 0);
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), swingLen, swingLen).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), swingLen, swingLen).toArray();
  const dayAtr = ta.atr(bars, 14).toArray();
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const leftVisTime = visibleRangeOf(bars, chart).leftTime;
  const mostTouchedPrice = (i, fromIdx, toIdx, nBins) => {
    const span = toIdx - fromIdx;
    if (isNaN(fromIdx) || isNaN(toIdx) || span <= 0)
      return NaN;
    let minP = 1e10;
    let maxP = -1e10;
    for (let idx = fromIdx; idx <= toIdx; idx++) {
      if (i - idx < 0)
        continue;
      const lo = l[idx];
      const hi = h[idx];
      if (isNaN(lo) || isNaN(hi))
        continue;
      if (lt(lo, minP))
        minP = lo;
      if (gt(hi, maxP))
        maxP = hi;
    }
    if (!lt(minP, maxP))
      return NaN;
    let step = (maxP - minP) / nBins;
    step = le(step, 0) ? mintick : step;
    const diffCnt = new Array(nBins).fill(0);
    const clamp = (b) => b < 0 ? 0 : b > nBins - 1 ? nBins - 1 : b;
    for (let idx = fromIdx; idx <= toIdx; idx++) {
      if (i - idx < 0)
        continue;
      const lo2 = l[idx];
      const hi2 = h[idx];
      if (isNaN(lo2) || isNaN(hi2))
        continue;
      const sBin = clamp(Math.floor((lo2 - minP) / step));
      const eBin = clamp(Math.floor((hi2 - minP) / step));
      diffCnt[sBin] += 1;
      if (eBin + 1 < nBins)
        diffCnt[eBin + 1] -= 1;
    }
    let bestBin = 0;
    let bestCnt = 0;
    let runCnt = 0;
    for (let k = 0; k < nBins; k++) {
      runCnt += diffCnt[k];
      if (gt(runCnt, bestCnt)) {
        bestCnt = runCnt;
        bestBin = k;
      }
    }
    return minP + (bestBin + 0.5) * step;
  };
  const pocVolume = (i, fromIdx, toIdx) => {
    const poc = mostTouchedPrice(i, fromIdx, toIdx, N_BINS);
    let touches = 0;
    let totVol = 0;
    let bullVol = 0;
    let bearVol = 0;
    const span = toIdx - fromIdx;
    if (!isNaN(poc) && span >= 0) {
      for (let step = 0; step <= span; step++) {
        const idx = toIdx - step;
        if (i - idx < 0)
          continue;
        const lo = l[idx];
        const hi = h[idx];
        if (!isNaN(lo) && !isNaN(hi) && le(lo, poc) && ge(hi, poc)) {
          touches += 1;
          if (!isNaN(vTot[idx]))
            totVol += vTot[idx];
          if (!isNaN(vBull[idx]))
            bullVol += vBull[idx];
          if (!isNaN(vBear[idx]))
            bearVol += vBear[idx];
        }
      }
    }
    return { poc, touches, totVol, bullVol, bearVol };
  };
  const hasGapBetween = (i, anchorIdx, bosIdx, isBull) => {
    const fromIdx = Math.min(anchorIdx, bosIdx);
    const toIdx = Math.max(anchorIdx, bosIdx);
    if (toIdx - fromIdx < 1)
      return false;
    for (let absIdx = fromIdx + 1; absIdx <= toIdx; absIdx++) {
      if (i - absIdx < 0)
        continue;
      const hiPrev = h[absIdx - 1];
      const loPrev = l[absIdx - 1];
      const hiNow = h[absIdx];
      const loNow = l[absIdx];
      if (isNaN(hiPrev) || isNaN(loPrev) || isNaN(hiNow) || isNaN(loNow))
        continue;
      if (isBull ? gt(loNow, hiPrev) : lt(hiNow, loPrev))
        return true;
    }
    return false;
  };
  const obs = [];
  const obRetests = [];
  let lastBullRetestBar = NaN;
  let lastBearRetestBar = NaN;
  let shPrice = NaN;
  let shIdx = NaN;
  let slPrice = NaN;
  let slIdx = NaN;
  let prevBosBearNow = false;
  let prevBosBullNow = false;
  let prevShIdx = NaN;
  let prevSlIdx = NaN;
  let leftVisIdx = NaN;
  const pruneObs = (i) => {
    const minLeft = Math.max(0, i - 4999);
    for (let k = obs.length - 1; k >= 0; k--) {
      if (obs[k].leftIndex < minLeft)
        obs.splice(k, 1);
    }
    while (obs.length > MAX_STORED_OBS) {
      let removed = false;
      for (let j = obs.length - 1; j >= 0; j--) {
        if (!obs[j].active) {
          obs.splice(j, 1);
          removed = true;
          break;
        }
      }
      if (!removed && obs.length > 0)
        obs.pop();
    }
  };
  const addObFromPoc = (i, baseIdx, top, bottom, isBull, tot, bVol, createdIdx) => {
    const hasDelta = gt(tot, 0);
    const bullPct = hasDelta ? math.round(bVol / tot * 100) : 50;
    const bearPct = hasDelta ? 100 - bullPct : 50;
    obs.unshift({
      leftIndex: baseIdx,
      createdIndex: createdIdx,
      top,
      bottom,
      isBull,
      active: true,
      invalidIndex: NaN,
      totalVol: tot,
      bullPct,
      bearPct,
      hasDelta
    });
    pruneObs(i);
  };
  const obOverlapsActive = (zoneTop, zoneBottom) => {
    const zTop = Math.max(zoneTop, zoneBottom);
    const zBot = Math.min(zoneTop, zoneBottom);
    for (const ob of obs) {
      if (!ob.active)
        continue;
      const oTop = Math.max(ob.top, ob.bottom);
      const oBot = Math.min(ob.top, ob.bottom);
      if (ge(zTop, oBot) && le(zBot, oTop))
        return true;
    }
    return false;
  };
  const bestIndex = (i, fromIdx, toIdx, poc, isBull) => {
    const span = toIdx - fromIdx;
    let best = NaN;
    let run = NaN;
    if (span >= 0) {
      for (let step = 0; step <= span; step++) {
        const idx = toIdx - step;
        if (i - idx < 0)
          continue;
        const lo = l[idx];
        const hi = h[idx];
        if (isNaN(lo) || isNaN(hi))
          continue;
        if (isBull) {
          run = isNaN(run) ? lo : Math.min(run, lo);
          if (le(lo, poc) && ge(hi, poc) && eq(lo, run))
            best = idx;
        } else {
          run = isNaN(run) ? hi : Math.max(run, hi);
          if (le(lo, poc) && ge(hi, poc) && eq(hi, run))
            best = idx;
        }
      }
    }
    return best;
  };
  const onBos = (i, fromIdx, isBull) => {
    const bosIdx = i - 1;
    const toIdx = bosIdx;
    const v = pocVolume(i, fromIdx, toIdx);
    if (isNaN(v.poc) || v.touches <= 0 || isNaN(fromIdx))
      return false;
    const best = bestIndex(i, fromIdx, toIdx, v.poc, isBull);
    const gapLeg = !isNaN(best) ? hasGapBetween(i, best, bosIdx, isBull) : false;
    if (isNaN(best) || gapLeg)
      return false;
    const top = h[best];
    const bottom = l[best];
    if (obOverlapsActive(top, bottom))
      return false;
    addObFromPoc(i, best, top, bottom, isBull, v.totVol, v.bullVol, bosIdx);
    return true;
  };
  const newBullFlags = [], newBearFlags = [];
  const bullRetestFlags = [], bearRetestFlags = [];
  const alertCalls = [];
  resetDrawings(LIMITS);
  let allBoxes = [];
  let allPolys = [];
  let allLabels = [];
  const isVert = cfg.displayStyle === "Vertical";
  const bullCol = cfg.vdEnable ? cfg.vdBullColor : cfg.bullObColor;
  const bearCol = cfg.vdEnable ? cfg.vdBearColor : cfg.bearObColor;
  const vd3D = cfg.vd3D && cfg.vdEnable;
  const showTotalVol = cfg.showTotalVol && cfg.vdEnable;
  const showDeltaPct = cfg.showDeltaPct && cfg.vdEnable;
  const polyLine = String(color.new(fg, 90));
  const bullFace = String(color.new(bullCol, 70));
  const bearFace = String(color.new(bearCol, 70));
  const drawPoly = (pts, fill) => {
    if (pts.length > 0)
      allPolys.unshift(polyline.new(pts, false, false, "bar_index", polyLine, fill));
  };
  const sideBox = (x, btm, top, depthY, widthX) => [
    chartPoint.from_index(x, btm),
    chartPoint.from_index(x, top),
    chartPoint.from_index(x + widthX, top + depthY),
    chartPoint.from_index(x + widthX, btm + depthY),
    chartPoint.from_index(x, btm)
  ];
  const topFace = (x1, x2, yT, depthY, widthX) => [
    chartPoint.from_index(x2 + widthX, yT + depthY),
    chartPoint.from_index(x2, yT),
    chartPoint.from_index(x1, yT),
    chartPoint.from_index(x1 + widthX, yT + depthY),
    chartPoint.from_index(x2 + widthX, yT + depthY)
  ];
  const obRightIndex = (i, ob) => {
    const activeRight = i + cfg.extendZones;
    if (ob.active)
      return activeRight;
    return isNaN(ob.invalidIndex) ? activeRight : ob.invalidIndex;
  };
  const drawZoneAndVolume = (i, ob) => {
    const baseCol = ob.isBull ? bullCol : bearCol;
    const faded = ob.active ? baseCol : String(color.new(baseCol, 85));
    const minBar = i - 4999;
    const xL = Math.max(ob.leftIndex, minBar);
    const xR = Math.max(obRightIndex(i, ob), xL);
    allBoxes.unshift(box.new(
      xL,
      ob.top,
      xR,
      ob.bottom,
      "transparent",
      0,
      "solid",
      "none",
      "bar_index",
      faded,
      "",
      "auto",
      "#FFFFFF"
    ));
    if (!(cfg.vdEnable && ob.hasDelta))
      return;
    const widthX = cfg.vd3DDepth;
    const yT = ob.top;
    const yB = ob.bottom;
    const hgt = yT - yB;
    const bullTxt = showDeltaPct ? str.tostring(ob.bullPct) + "%" : "";
    const bearTxt = showDeltaPct ? str.tostring(ob.bearPct) + "%" : "";
    if (showTotalVol) {
      const cx = Math.max(xR - 1, xL);
      allLabels.unshift(label.new(
        cx,
        yB + hgt * 0.25,
        str.tostring(ob.totalVol, "volume"),
        "bar_index",
        "price",
        "#ffffff00",
        "label_right",
        cfg.vdTextColor,
        "small",
        void 0,
        void 0,
        void 0,
        true
      ));
    }
    const fillBox = (left, top, right, bottom, bg, text) => box.new(left, top, right, bottom, void 0, 0, void 0, void 0, "bar_index", bg, text, "small", cfg.vdTextColor);
    if (isVert) {
      let splitX = xL + Math.trunc((xR - xL) * (ob.bullPct / 100));
      splitX = xR - xL >= 2 ? Math.max(xL + 1, Math.min(xR - 1, splitX)) : xL;
      allBoxes.unshift(fillBox(xL, yT, splitX, yB, bullCol, bullTxt));
      allBoxes.unshift(fillBox(splitX, yT, xR, yB, bearCol, bearTxt));
    } else {
      const midY = yB + hgt * (ob.bullPct / 100);
      allBoxes.unshift(fillBox(xL, midY, xR, yB, bullCol, bullTxt));
      allBoxes.unshift(fillBox(xL, yT, xR, midY, bearCol, bearTxt));
    }
    if (!vd3D)
      return;
    const depthY = dayAtr[i] * (0.1 * cfg.vd3DDepth);
    const visibleLeft = isNaN(leftVisIdx) ? xL : Math.max(xL, leftVisIdx);
    const visibleRight = xR;
    if (!isVert) {
      const midY = yB + hgt * (ob.bullPct / 100);
      if (ob.bullPct > 0)
        drawPoly(sideBox(xR, yB, midY, depthY, widthX), bullFace);
      if (ob.bullPct < 100)
        drawPoly(sideBox(xR, midY, yT, depthY, widthX), bearFace);
      if (visibleRight > visibleLeft)
        drawPoly(topFace(visibleLeft, visibleRight, yT, depthY, widthX), bearFace);
    } else {
      drawPoly(sideBox(xR, yB, yT, depthY, widthX), bearFace);
      if (visibleRight > visibleLeft) {
        let bullRight = visibleLeft + Math.trunc((visibleRight - visibleLeft) * (ob.bullPct / 100));
        bullRight = Math.max(visibleLeft, Math.min(visibleRight, bullRight));
        if (ob.bullPct > 0 && bullRight > visibleLeft)
          drawPoly(topFace(visibleLeft, bullRight, yT, depthY, widthX), bullFace);
        if (ob.bullPct < 100 && visibleRight > bullRight)
          drawPoly(topFace(bullRight, visibleRight, yT, depthY, widthX), bearFace);
      }
    }
  };
  const pickNearest = (i, wantBull, kMax) => {
    const dists = [];
    const idxs = [];
    for (let k = 0; k < obs.length; k++) {
      const ob = obs[k];
      if (ob.isBull !== wantBull || !ob.active)
        continue;
      const px = c[i];
      const dist = gt(px, ob.top) ? px - ob.top : lt(px, ob.bottom) ? ob.bottom - px : 0;
      let pos = dists.length;
      for (let j = 0; j < dists.length; j++) {
        if (lt(dist, dists[j])) {
          pos = j;
          break;
        }
      }
      dists.splice(pos, 0, dist);
      idxs.splice(pos, 0, k);
      while (dists.length > kMax) {
        dists.pop();
        idxs.pop();
      }
    }
    return idxs;
  };
  const drawRetestLabels = (i, bullAct, bearAct, bullInv, bearInv) => {
    if (!cfg.showRetestLbl || obRetests.length === 0)
      return;
    const minBar = i - 4999;
    let lastBullLbl = NaN;
    let lastBearLbl = NaN;
    const parentIn = (list, r) => list.some((k) => {
      const ob = obs[k];
      return ob.leftIndex === r.obLeftIndex && ob.createdIndex === r.obCreatedIndex;
    });
    for (let k = obRetests.length - 1; k >= 0; k--) {
      const r = obRetests[k];
      if (r.barIndex < minBar || r.barIndex > i) {
        obRetests.splice(k, 1);
        continue;
      }
      let shown = parentIn(r.isBull ? bullAct : bearAct, r);
      if (!shown && !cfg.hideInvalid)
        shown = parentIn(r.isBull ? bullInv : bearInv, r);
      if (!shown)
        continue;
      const age = i - r.barIndex;
      if (age < 0 || age > 4999)
        continue;
      if (r.isBull) {
        if (!isNaN(lastBullLbl) && r.barIndex - lastBullLbl < 3)
          continue;
        lastBullLbl = r.barIndex;
      } else {
        if (!isNaN(lastBearLbl) && r.barIndex - lastBearLbl < 3)
          continue;
        lastBearLbl = r.barIndex;
      }
      const baseCol = String(color.new(r.isBull ? cfg.bullObColor : cfg.bearObColor, 0));
      allLabels.unshift(label.new(
        r.barIndex,
        c[r.barIndex],
        "",
        "bar_index",
        r.isBull ? "belowbar" : "abovebar",
        baseCol,
        r.isBull ? "triangleup" : "triangledown",
        baseCol,
        RETEST_SIZE,
        void 0,
        void 0,
        void 0,
        true
      ));
    }
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (!isNaN(ph[i])) {
      shPrice = ph[i];
      shIdx = i - swingLen;
    }
    if (!isNaN(pl[i])) {
      slPrice = pl[i];
      slIdx = i - swingLen;
    }
    const cPrev = i > 0 ? c[i - 1] : NaN;
    const bosBearNow = !isNaN(slPrice) && i > slIdx && lt(c[i], slPrice) && ge(cPrev, slPrice);
    const bosBullNow = !isNaN(shPrice) && i > shIdx && gt(c[i], shPrice) && le(cPrev, shPrice);
    const bosBear = prevBosBearNow;
    const bosBull = prevBosBullNow;
    prevBosBearNow = bosBearNow;
    prevBosBullNow = bosBullNow;
    const fromIdxBear = prevSlIdx;
    const fromIdxBull = prevShIdx;
    let evNewBullOB = false, evNewBearOB = false, evBullRetest = false, evBearRetest = false;
    if (bosBear) {
      evNewBearOB = onBos(i, fromIdxBear, false);
      slPrice = NaN;
      slIdx = NaN;
    }
    if (bosBull) {
      evNewBullOB = onBos(i, fromIdxBull, true);
      shPrice = NaN;
      shIdx = NaN;
    }
    prevSlIdx = slIdx;
    prevShIdx = shIdx;
    for (const ob of obs) {
      if (!ob.active)
        continue;
      let invalid = false;
      let invIdx = NaN;
      if (cfg.invMethod === "Wick") {
        invalid = ob.isBull ? lt(l[i], ob.bottom) : gt(h[i], ob.top);
        invIdx = i;
      } else if (i > 0) {
        invalid = ob.isBull ? lt(c[i - 1], ob.bottom) : gt(c[i - 1], ob.top);
        invIdx = i - 1;
      }
      if (invalid) {
        ob.active = false;
        ob.invalidIndex = invIdx;
      }
      if (i === 0)
        continue;
      const retestPrev = ob.isBull ? gt(o[i - 1], ob.top) && gt(c[i - 1], ob.top) && le(l[i - 1], ob.top) && ge(l[i - 1], ob.bottom) : lt(o[i - 1], ob.bottom) && lt(c[i - 1], ob.bottom) && ge(h[i - 1], ob.bottom) && le(h[i - 1], ob.top);
      const retestBar = i - 1;
      if (retestPrev && retestBar > ob.createdIndex) {
        const lastSideBar = ob.isBull ? lastBullRetestBar : lastBearRetestBar;
        if (isNaN(lastSideBar) || retestBar - lastSideBar >= 4) {
          obRetests.unshift({ barIndex: retestBar, isBull: ob.isBull, obLeftIndex: ob.leftIndex, obCreatedIndex: ob.createdIndex });
          if (ob.isBull) {
            evBullRetest = true;
            lastBullRetestBar = retestBar;
          } else {
            evBearRetest = true;
            lastBearRetestBar = retestBar;
          }
        }
      }
    }
    newBullFlags.push(cfg.alBullOB && evNewBullOB);
    newBearFlags.push(cfg.alBearOB && evNewBearOB);
    bullRetestFlags.push(cfg.alBullRetest && evBullRetest);
    bearRetestFlags.push(cfg.alBearRetest && evBearRetest);
    const t = bars[i].time;
    if (cfg.alBullOB && evNewBullOB)
      alertCalls.push({ time: t, message: "Bullish Order Block detected.", freq: "once_per_bar" });
    if (cfg.alBearOB && evNewBearOB)
      alertCalls.push({ time: t, message: "Bearish Order Block detected.", freq: "once_per_bar" });
    if (cfg.alBullRetest && evBullRetest)
      alertCalls.push({ time: t, message: "Bullish Order Block retest.", freq: "once_per_bar" });
    if (cfg.alBearRetest && evBearRetest)
      alertCalls.push({ time: t, message: "Bearish Order Block retest.", freq: "once_per_bar" });
    if (isNaN(leftVisIdx) && bars[i].time * toMs >= leftVisTime)
      leftVisIdx = i;
    for (const b of allBoxes)
      box.delete(b);
    for (const p of allPolys)
      polyline.delete(p);
    for (const lb of allLabels)
      label.delete(lb);
    allBoxes = [];
    allPolys = [];
    allLabels = [];
    const bullActive = pickNearest(i, true, cfg.showNearestX);
    const bearActive = pickNearest(i, false, cfg.showNearestX);
    const bullInvalid = [];
    const bearInvalid = [];
    if (!cfg.hideInvalid) {
      obs.forEach((ob, k) => {
        if (!ob.active)
          (ob.isBull ? bullInvalid : bearInvalid).push(k);
      });
      for (const k of bearInvalid)
        drawZoneAndVolume(i, obs[k]);
    }
    for (const k of bearActive)
      drawZoneAndVolume(i, obs[k]);
    if (!cfg.hideInvalid)
      for (const k of bullInvalid)
        drawZoneAndVolume(i, obs[k]);
    for (const k of bullActive)
      drawZoneAndVolume(i, obs[k]);
    drawRetestLabels(i, bullActive, bearActive, bullInvalid, bearInvalid);
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: out.boxes ?? [],
    labels: out.labels ?? [],
    polylines: out.polylines ?? [],
    alerts: alertStates(alertConditions, bars, [newBullFlags, newBearFlags, bullRetestFlags, bearRetestFlags]),
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Order Block", message: "New Bullish Order Block detected." },
  { id: "alert1", title: "Bearish Order Block", message: "Bearish Order Block detected." },
  { id: "alert2", title: "Bullish OB Retest", message: "Bullish Order Block retest." },
  { id: "alert3", title: "Bearish OB Retest", message: "Bearish Order Block retest." }
];
var OrderBlocksVolumeDelta3dFluxCharts = {
  alertConditions,
  hasAlertFunction,
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OrderBlocksVolumeDelta3dFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
