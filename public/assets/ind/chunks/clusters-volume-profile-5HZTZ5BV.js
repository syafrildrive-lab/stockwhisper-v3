import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/clusters-volume-profile.ts
import {
  array,
  str,
  color,
  box,
  label,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  lookback: 200,
  kInput: 5,
  iters: 50,
  rowsInput: 20,
  vpWidth: 40,
  vpOffset: 10,
  showDots: true,
  dotSizeInput: "small"
};
var GRP_MAIN = "Clustering Settings";
var GRP_VP = "Volume Profile Settings";
var inputConfig = [
  {
    id: "lookback",
    type: "int",
    title: "Lookback Period",
    defval: 200,
    min: 10,
    group: GRP_MAIN,
    tooltip: "Number of recent bars to cluster and analyze."
  },
  {
    id: "kInput",
    type: "int",
    title: "Number of Clusters",
    defval: 5,
    min: 2,
    max: 10,
    group: GRP_MAIN,
    tooltip: "How many distinct price groups (clusters) to detect."
  },
  { id: "iters", type: "int", title: "K-Means Iterations", defval: 50, min: 5, max: 50, group: GRP_MAIN },
  {
    id: "rowsInput",
    type: "int",
    title: "Rows per Cluster VP",
    defval: 20,
    min: 2,
    group: GRP_VP,
    tooltip: "Number of histogram bins for each individual cluster's volume profile."
  },
  { id: "vpWidth", type: "int", title: "Max VP Width (Bars)", defval: 40, min: 5, group: GRP_VP },
  { id: "vpOffset", type: "int", title: "VP Offset", defval: 10, group: GRP_VP },
  {
    id: "showDots",
    type: "bool",
    title: "Highlight Price Dots",
    defval: true,
    group: GRP_VP,
    tooltip: "Limited by the label count of the chart. Volume labels take priority."
  },
  {
    id: "dotSizeInput",
    type: "string",
    title: "Dot Size",
    defval: "small",
    options: ["tiny", "small", "normal", "large", "huge"],
    group: GRP_VP
  }
];
var plotConfig = [];
var metadata = {
  title: "Clusters Volume Profile [LuxAlgo]",
  shortTitle: "LuxAlgo - Clusters Volume Profile",
  overlay: true
};
var MAX_OBJECTS = 500;
var PALETTE = ["#2196f3", "#f44336", "#4caf50", "#ff9800", "#9c27b0", "#00bcd4", "#ffeb3b", "#e91e63", "#795548", "#607d8b"];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lookback = Math.trunc(cfg.lookback);
  const k = Math.trunc(cfg.kInput);
  const iterations = Math.trunc(cfg.iters);
  const rows = Math.trunc(cfg.rowsInput);
  const mintick = mintickOf(chart);
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  if (n > 0) {
    const last = n - 1;
    setDrawingBar(last, true);
    const at = (i) => last - i >= 0 ? bars[last - i] : void 0;
    const hl2 = (i) => {
      const b = at(i);
      return b ? (b.high + b.low) / 2 : NaN;
    };
    const vol = (i) => at(i)?.volume ?? NaN;
    const prices = [];
    const volumes = [];
    let minP = 1e10;
    let maxP = -1e10;
    for (let i = 0; i <= lookback - 1; i++) {
      const p = hl2(i);
      prices.push(p);
      volumes.push(vol(i));
      minP = Math.min(minP, p);
      maxP = Math.max(maxP, p);
    }
    const centroids = new Array(k).fill(NaN);
    const step = (maxP - minP) / (k + 1);
    for (let i = 0; i <= k - 1; i++)
      centroids[i] = minP + (i + 1) * step;
    const assignments = new Array(lookback).fill(NaN);
    for (let it = 1; it <= iterations; it++) {
      for (let i = 0; i <= lookback - 1; i++) {
        const p = prices[i];
        let bestK = 0;
        let minDist = 1e10;
        for (let j = 0; j <= k - 1; j++) {
          const dist = Math.abs(p - centroids[j]);
          if (gt(minDist, dist)) {
            minDist = dist;
            bestK = j;
          }
        }
        assignments[i] = bestK;
      }
      const sumPv = new Array(k).fill(0);
      const sumV = new Array(k).fill(0);
      for (let i = 0; i <= lookback - 1; i++) {
        const cluster = assignments[i];
        sumPv[cluster] = sumPv[cluster] + prices[i] * volumes[i];
        sumV[cluster] = sumV[cluster] + volumes[i];
      }
      for (let j = 0; j <= k - 1; j++) {
        if (gt(sumV[j], 0))
          centroids[j] = sumPv[j] / sumV[j];
      }
    }
    const calcStart = last - lookback + 1;
    const vpStartX = last + cfg.vpOffset;
    const reservedForMetrics = k * 2;
    let labelsUsed = 0;
    let boxCount = 0;
    for (let cId = 0; cId <= k - 1; cId++) {
      const clusterColor = PALETTE[cId % PALETTE.length];
      const cHighs = [];
      const cLows = [];
      const cVols = [];
      let cMin = 1e10;
      let cMax = -1e10;
      let cTotalVol = 0;
      for (let i = 0; i <= lookback - 1; i++) {
        if (assignments[i] !== cId)
          continue;
        const b = at(i);
        const p = hl2(i);
        const h = b ? b.high : NaN;
        const l = b ? b.low : NaN;
        const v = vol(i);
        cVols.push(v);
        cHighs.push(h);
        cLows.push(l);
        cMin = Math.min(cMin, l);
        cMax = Math.max(cMax, h);
        cTotalVol += v;
        if (cfg.showDots && labelsUsed < MAX_OBJECTS - reservedForMetrics) {
          label.new(last - i, p, "\u2022", "bar_index", "price", "#00000000", "label_center", clusterColor, cfg.dotSizeInput);
          labelsUsed += 1;
        }
      }
      if (cVols.length === 0)
        continue;
      const binVols = new Array(rows).fill(0);
      let binSize = (cMax - cMin) / rows;
      if (eq(binSize, 0))
        binSize = mintick;
      for (let i = 0; i <= cVols.length - 1; i++) {
        const bH = cHighs[i];
        const bL = cLows[i];
        const bV = cVols[i];
        const wickRange = Math.max(bH - bL, mintick);
        for (let bIdx = 0; bIdx <= rows - 1; bIdx++) {
          const binB = cMin + bIdx * binSize;
          const binT = binB + binSize;
          const intersectL = Math.max(bL, binB);
          const intersectH = Math.min(bH, binT);
          if (gt(intersectH, intersectL))
            binVols[bIdx] = binVols[bIdx] + bV * (intersectH - intersectL) / wickRange;
        }
      }
      const maxBinVol = array.max(binVols);
      const pocBinIdx = array.indexof(binVols, maxBinVol);
      for (let bIdx = 0; bIdx <= rows - 1; bIdx++) {
        if (boxCount >= MAX_OBJECTS)
          break;
        const v = binVols[bIdx];
        if (eq(v, 0))
          continue;
        const bBottom = cMin + bIdx * binSize;
        const bTop = bBottom + binSize;
        const bWidth = Math.trunc(v / maxBinVol * cfg.vpWidth);
        const endX = vpStartX + bWidth;
        const isPoc = bIdx === pocBinIdx;
        const bColor = isPoc ? clusterColor : String(color.new(clusterColor, 75));
        box.new(vpStartX, bTop, endX, bBottom, isPoc ? clusterColor : "#00000000", 1, "solid", "none", "bar_index", bColor);
        boxCount += 1;
        if (isPoc) {
          const pocY = (bTop + bBottom) / 2;
          line.new(calcStart, pocY, vpStartX, pocY, "bar_index", "none", clusterColor, "dashed", 1);
          label.new(
            calcStart,
            pocY,
            str.tostring(v, "volume"),
            "bar_index",
            "price",
            "#00000000",
            "label_right",
            clusterColor,
            "small"
          );
          label.new(
            endX,
            pocY,
            "Total: " + str.tostring(cTotalVol, "volume"),
            "bar_index",
            "price",
            "#00000000",
            "label_left",
            clusterColor,
            "small"
          );
        }
      }
    }
    setDrawingBar(null);
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const col = (c) => c === null || c === void 0 || c === "" ? "transparent" : String(c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // an object with an na coordinate is not drawn
    lines: line.all().filter((l) => ![l.x1, l.x2, l.y1, l.y2].some((v) => isNaN(v))).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: col(l.color),
      width: l.width,
      style: "dashed"
    })),
    boxes: box.all().filter((b) => ![b.left, b.right, b.top, b.bottom].some((v) => isNaN(v))).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: col(b.bgcolor),
      borderColor: col(b.border_color),
      borderWidth: b.border_width
    })),
    labels: label.all().filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: "#00000000",
      textColor: col(l.textcolor),
      style: l.style,
      size: l.size
    }))
  };
}
var ClustersVolumeProfile = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ClustersVolumeProfile,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
