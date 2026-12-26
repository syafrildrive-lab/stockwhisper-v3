import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ghost-tangent-crossings.ts
import {
  math,
  array,
  callsite,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  pivotType: "Wick",
  pivotForward: 25,
  showEllipticalZig: true,
  showGhosts: true,
  showBreak: true,
  maxZig: 10,
  equipointStyle: "Directional",
  extendLine: false,
  upColor: "#1bcf66",
  downColor: "#ee2d2d",
  ghostUpColor: "rgba(27, 207, 102, 0.23)",
  ghostDownColor: "rgba(238, 45, 45, 0.23)",
  textColor: "#EEEEEE"
};
var settings = "Settings";
var visual = "Visuals";
var inputConfig = [
  { id: "pivotType", type: "string", title: "Pivot Style", defval: "Wick", options: ["Wick", "Body"], group: settings },
  { id: "pivotForward", type: "int", title: "Pivot Lookforward", defval: 25, min: 1, group: settings },
  { id: "showEllipticalZig", type: "bool", title: "Show Elliptical Zig-Zag", defval: true, group: visual },
  { id: "showGhosts", type: "bool", title: "Show Ghost Elliptical Zig-Zag", defval: true, group: visual },
  { id: "showBreak", type: "bool", title: "Show Break", defval: true, group: visual },
  { id: "maxZig", type: "int", title: "Max Zig-Zags", defval: 10, min: 0, max: 100, group: visual },
  { id: "equipointStyle", type: "string", title: "Equipoint Style", defval: "Directional", options: ["Directional", "Horizontal", "None"], group: visual },
  { id: "extendLine", type: "bool", title: "Extend Lines", defval: false, group: visual },
  { id: "upColor", type: "color", title: "Up Color", defval: "#1bcf66", group: visual },
  { id: "downColor", type: "color", title: "Down Color", defval: "#ee2d2d", group: visual },
  { id: "ghostUpColor", type: "color", title: "Ghost Up Color", defval: "rgba(27, 207, 102, 0.23)", group: visual },
  { id: "ghostDownColor", type: "color", title: "Ghost Down Color", defval: "rgba(238, 45, 45, 0.23)", group: visual },
  { id: "textColor", type: "color", title: "Text Color", defval: "#EEEEEE", group: visual }
];
var plotConfig = [];
var metadata = {
  title: "Ghost Tangent Crossings [ChartPrime]",
  shortTitle: "Ghost Tangent Crossings [ChartPrime]",
  overlay: true
};
var MAX_LINES = 100;
var LABEL_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v, replacement) => Number.isFinite(v) ? v : replacement;
function generateEllipse(startX, endX, startY, endY) {
  const points = [];
  const a = endX - startX;
  const b = endY - startY;
  let x = NaN;
  if (gt(a, 1)) {
    for (let i = 0; i <= 90; i++) {
      const rad = math.toradians(i);
      const newX = Math.trunc(a * math.cos(rad));
      const y = b * math.sin(rad);
      if (!isNaN(x) && x !== newX)
        points.push({ index: startX + x, price: startY + y });
      x = newX;
    }
    points.push({ index: startX, price: endY });
  } else {
    points.unshift({ index: endX, price: startY });
    points.push({ index: startX, price: endY });
  }
  return points;
}
function ellipseSlope(startX, endX, startY, endY, points) {
  if (points.length > 2) {
    const dy = [];
    const centers = [];
    const idx = [];
    for (let i = 0; i <= points.length - 2; i++)
      dy.push(Math.abs(points[i + 1].price - points[i].price));
    for (let i = 1; i <= dy.length - 1; i++) {
      idx.push(i);
      const left = array.sum(dy.slice(0, i + 1));
      const right = array.sum(dy.slice(i - 1, dy.length));
      centers.push(Math.abs(left - right));
    }
    const at = array.indexof(centers, array.min(centers));
    if (at < 0)
      throw new Error(`Index ${at} is out of bounds, array size is ${idx.length}`);
    const tangent = points[idx[at]];
    const a = endX - startX;
    const b = endY - startY;
    const x = tangent.index - startX;
    const y = tangent.price - startY;
    const slope = -(math.pow(b, 2) * x) / (math.pow(a, 2) * y);
    return { tangent, slope };
  }
  const first = points[0];
  const last = points[points.length - 1];
  return { tangent: first, slope: -(last.price - first.price) };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const pivotForward = Math.trunc(cfg.pivotForward);
  const maxZig = Math.trunc(cfg.maxZig);
  const wick = cfg.pivotType === "Wick";
  const highSource = bars.map((b) => wick ? b.high : Math.max(b.open, b.close));
  const lowSource = bars.map((b) => wick ? b.low : Math.min(b.open, b.close));
  const lastConfirmed = lastBarConfirmedOf(chart);
  const pivotHighSite = callsite.pivothigh();
  const pivotLowSite = callsite.pivotlow();
  const zigZags = [];
  const zigZagPoints = [];
  const equipoints = [];
  const breakLabels = [];
  let ghostZigZags = [];
  let ghostZigZagPoints = [];
  let ghostEquipoints = [];
  resetDrawings({ line: MAX_LINES });
  const newLine = (x1, y1, x2, y2, css, extend) => line.new(x1, y1, x2, y2, "bar_index", extend, css, "dashed");
  const checkB = (i, startX, startY, forwardLength, slope, polarity2) => {
    let k = forwardLength - 1;
    const startIdx = i - startX;
    let currentIdx = startIdx;
    while (currentIdx >= 0) {
      k += 1;
      const checkPrice = startY + slope * k;
      currentIdx = startIdx - k;
      if (currentIdx < 0)
        break;
      const bar = bars[i - currentIdx];
      const endPrice = polarity2 ? bar.high : bar.low;
      if (polarity2 ? lt(endPrice, checkPrice) : gt(endPrice, checkPrice))
        return { price: endPrice, index: i - currentIdx };
    }
    return null;
  };
  const generateZigZag = (i, startX, endX, startY, endY, upColor, downColor, points, polys, lines2, polarity2, ghost) => {
    const bullishColor = polarity2 ? upColor : downColor;
    const ellipsePoints = generateEllipse(startX, endX, startY, endY);
    const { tangent, slope } = ellipseSlope(startX, endX, startY, endY, ellipsePoints);
    const length = endX - startX;
    const backLength = tangent.index - startX;
    const forwardLength = length - backLength;
    if (cfg.showEllipticalZig) {
      const last = ellipsePoints[ellipsePoints.length - 1];
      points.push({ x: last.index, y: last.price, text: "", color: bullishColor, textColor: LABEL_TEXT, style: "circle", size: "auto", yloc: "price" });
      polys.push({ points: ellipsePoints, color: bullishColor });
    }
    if (cfg.equipointStyle === "Directional") {
      lines2.push(cfg.extendLine ? newLine(tangent.index, tangent.price, tangent.index + 1, tangent.price + slope, bullishColor, "both") : newLine(
        tangent.index - backLength,
        tangent.price - slope * backLength,
        tangent.index + backLength,
        tangent.price + slope * backLength,
        bullishColor,
        "none"
      ));
    }
    if (cfg.equipointStyle === "Horizontal") {
      lines2.push(cfg.extendLine ? newLine(tangent.index, tangent.price, tangent.index + 1, tangent.price, bullishColor, "right") : newLine(tangent.index, tangent.price, tangent.index + length * 2, tangent.price, bullishColor, "none"));
    }
    if (cfg.showBreak && !ghost) {
      const found = checkB(i, tangent.index, tangent.price, forwardLength, slope, polarity2);
      breakLabels.push(found && {
        x: found.index,
        y: found.price,
        text: "B",
        color: polarity2 ? cfg.downColor : cfg.upColor,
        textColor: cfg.textColor,
        style: polarity2 ? "label_down" : "label_up",
        size: "normal",
        yloc: polarity2 ? "abovebar" : "belowbar"
      });
    }
  };
  const dumpGhost = () => {
    ghostZigZags = [];
    ghostZigZagPoints = [];
    for (const l of ghostEquipoints)
      line.delete(l);
    ghostEquipoints = [];
  };
  const pivotHigh = { current: NaN, currentIdx: NaN };
  const pivotLow = { current: NaN, currentIdx: NaN };
  let phBack = pivotForward;
  let plBack = pivotForward;
  let lastUpStart = NaN;
  let lastUpEnd = NaN;
  let lastDownStart = NaN;
  let lastDownEnd = NaN;
  let lastHigh = NaN;
  let lastLow = NaN;
  let polarity = null;
  const sincePlSite = callsite.barssince();
  const sincePhSite = callsite.barssince();
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1, n - 1);
      const newPh = !isNaN(pivotHighSite(i, highSource[i], phBack, pivotForward));
      if (newPh) {
        pivotHigh.current = highSource[i - pivotForward];
        pivotHigh.currentIdx = i - pivotForward;
      }
      const newPl = !isNaN(pivotLowSite(i, lowSource[i], plBack, pivotForward));
      if (newPl) {
        pivotLow.current = lowSource[i - pivotForward];
        pivotLow.currentIdx = i - pivotForward;
      }
      const ph = pivotHigh;
      const pl = pivotLow;
      const polarityUp = ph.currentIdx > pl.currentIdx;
      const polarityDown = ph.currentIdx < pl.currentIdx;
      const upWait = polarity !== true;
      const downWait = polarity === true;
      const confirmed = i < n - 1 || lastConfirmed;
      if (newPh && polarityUp && (lastUpStart < pl.currentIdx || isNaN(lastUpStart)) && upWait && confirmed) {
        dumpGhost();
        const connect = !isNaN(lastDownEnd) ? pl.currentIdx === lastDownEnd : true;
        const startX = connect ? pl.currentIdx : lastDownEnd;
        const endX = ph.currentIdx;
        const startY = ph.current;
        const endY = connect ? pl.current : lastLow;
        lastUpStart = startX;
        lastUpEnd = endX;
        lastHigh = startY;
        polarity = true;
        generateZigZag(i, startX, endX, startY, endY, cfg.upColor, cfg.downColor, zigZagPoints, zigZags, equipoints, true, false);
      }
      if (newPl && polarityDown && (lastDownStart < ph.currentIdx || isNaN(lastDownStart)) && downWait && confirmed) {
        dumpGhost();
        const connect = !isNaN(lastUpEnd) ? ph.currentIdx === lastUpEnd : true;
        const startX = connect ? ph.currentIdx : lastUpEnd;
        const endX = pl.currentIdx;
        const startY = pl.current;
        const endY = connect ? ph.current : lastHigh;
        lastDownStart = startX;
        lastDownEnd = endX;
        lastLow = startY;
        polarity = false;
        generateZigZag(i, startX, endX, startY, endY, cfg.upColor, cfg.downColor, zigZagPoints, zigZags, equipoints, false, false);
      }
      const ghostUpConnect = !isNaN(lastDownEnd) ? pl.currentIdx === lastDownEnd : true;
      const ghostUpStartX = ghostUpConnect ? pl.currentIdx : lastDownEnd;
      const sincePl = sincePlSite(newPl);
      const ghostUpRange = i - ghostUpStartX;
      const ghostMax = [];
      if (ghostUpRange >= 0) {
        const to = ghostUpRange - sincePl;
        for (let k = 0; to >= 0 ? k <= to : k >= to; k += to >= 0 ? 1 : -1)
          ghostMax.push(i - k >= 0 && k >= 0 ? highSource[i - k] : NaN);
      }
      const ghostUpStartY = array.max(ghostMax);
      const ghostUpEndY = ghostUpConnect ? pl.current : lastLow;
      const ghostUpSince = ghostMax.length > 0 ? array.indexof(ghostMax, ghostUpStartY) : 0;
      const ghostUpEndX = i - ghostUpSince;
      if (upWait && !newPh && cfg.showGhosts) {
        dumpGhost();
        generateZigZag(
          i,
          ghostUpStartX,
          ghostUpEndX,
          ghostUpStartY,
          ghostUpEndY,
          cfg.ghostUpColor,
          cfg.ghostDownColor,
          ghostZigZagPoints,
          ghostZigZags,
          ghostEquipoints,
          true,
          true
        );
      }
      const ghostDownConnect = !isNaN(lastUpEnd) ? ph.currentIdx === lastUpEnd : true;
      const ghostDownStartX = ghostDownConnect ? ph.currentIdx : lastUpEnd;
      const sincePh = sincePhSite(newPh);
      const ghostDownRange = i - ghostDownStartX;
      const ghostMin = [];
      if (ghostDownRange >= 0) {
        const to = ghostDownRange - sincePh;
        for (let k = 0; to >= 0 ? k <= to : k >= to; k += to >= 0 ? 1 : -1)
          ghostMin.push(i - k >= 0 && k >= 0 ? lowSource[i - k] : NaN);
      }
      const ghostDownStartY = array.min(ghostMin);
      const ghostDownEndY = ghostDownConnect ? ph.current : lastHigh;
      const ghostDownSince = ghostMin.length > 0 ? array.indexof(ghostMin, ghostDownStartY) : 0;
      const ghostDownEndX = i - ghostDownSince;
      if (downWait && !newPl && cfg.showGhosts) {
        dumpGhost();
        generateZigZag(
          i,
          ghostDownStartX,
          ghostDownEndX,
          ghostDownStartY,
          ghostDownEndY,
          cfg.ghostUpColor,
          cfg.ghostDownColor,
          ghostZigZagPoints,
          ghostZigZags,
          ghostEquipoints,
          false,
          true
        );
      }
      if (zigZags.length > maxZig) {
        zigZags.shift();
        zigZagPoints.shift();
      }
      if (equipoints.length > maxZig)
        line.delete(equipoints.shift());
      if (breakLabels.length > maxZig)
        breakLabels.shift();
      phBack = Math.min(Math.max(nz(i - lastDownEnd - plBack + 1, 5), 0), 500);
      plBack = Math.min(Math.max(nz(i - lastUpEnd - phBack + 1, 5), 0), 500);
    }
  } finally {
    setDrawingBar(null);
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (v) => Number.isFinite(v);
  const labels = [...zigZagPoints, ...ghostZigZagPoints, ...breakLabels].filter((l) => l !== null && drawn(l.x) && drawn(l.y)).map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text,
    color: l.color,
    textColor: l.textColor,
    style: l.style,
    size: l.size,
    ...l.yloc !== "price" ? { yloc: l.yloc } : {}
  }));
  const lines = line.all().filter((l) => drawn(l.x1) && drawn(l.x2) && drawn(l.y1) && drawn(l.y2)).map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    style: "dashed",
    ...l.extend !== "none" ? { extend: l.extend } : {}
  }));
  const polylines = [...zigZags, ...ghostZigZags].filter((p) => p.points.every((q) => drawn(q.index) && drawn(q.price))).map((p) => ({ points: p.points.map((q) => ({ time: T(q.index), price: q.price })), lineColor: p.color, lineWidth: 2 }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels,
    polylines
  };
}
var GhostTangentCrossings = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GhostTangentCrossings,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
