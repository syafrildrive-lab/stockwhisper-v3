// src/community/fibonacci-time-price-zones.ts
import {
  color,
  math,
  str,
  line,
  box,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var LEVEL_DEFAULTS = [
  [true, 0.236, "rgba(135, 206, 235, 0.7)"],
  [true, 0.382, "rgba(70, 130, 180, 0.7)"],
  [true, 0.5, "rgba(50, 205, 50, 0.7)"],
  [true, 0.618, "rgba(255, 235, 59, 0.7)"],
  [true, 0.786, "rgba(255, 140, 0, 0.7)"],
  [true, 1, "rgba(139, 0, 0, 0.7)"],
  [false, 1.236, "rgba(106, 90, 205, 0.7)"]
];
var DEFAULT_TIME = 17234208e5;
var defaultInputs = {
  isEnabled0: true,
  levelValue0: 0.236,
  levelColor0: "rgba(135, 206, 235, 0.7)",
  levelThick0: "\u25AC\u25AC\u25AC",
  isEnabled1: true,
  levelValue1: 0.382,
  levelColor1: "rgba(70, 130, 180, 0.7)",
  levelThick1: "\u25AC\u25AC\u25AC",
  isEnabled2: true,
  levelValue2: 0.5,
  levelColor2: "rgba(50, 205, 50, 0.7)",
  levelThick2: "\u25AC\u25AC\u25AC",
  isEnabled3: true,
  levelValue3: 0.618,
  levelColor3: "rgba(255, 235, 59, 0.7)",
  levelThick3: "\u25AC\u25AC\u25AC",
  isEnabled4: true,
  levelValue4: 0.786,
  levelColor4: "rgba(255, 140, 0, 0.7)",
  levelThick4: "\u25AC\u25AC\u25AC",
  isEnabled5: true,
  levelValue5: 1,
  levelColor5: "rgba(139, 0, 0, 0.7)",
  levelThick5: "\u25AC\u25AC\u25AC",
  isEnabled6: false,
  levelValue6: 1.236,
  levelColor6: "rgba(106, 90, 205, 0.7)",
  levelThick6: "\u25AC\u25AC\u25AC",
  zoneType: "Retracement",
  shape: "Circular",
  fillT: 15,
  showTrend: true,
  colTrend: "rgba(0, 188, 212, 0.25)",
  showExtend: false,
  colExtend: "rgba(41, 98, 255, 0.25)",
  showRetrace: false,
  colRetrace: "rgba(41, 98, 255, 0.25)",
  showA: true,
  showB: true,
  showC: false,
  showD: false,
  showLabels: true,
  aTime: DEFAULT_TIME,
  aPrice: 0,
  bTime: DEFAULT_TIME,
  bPrice: 0
};
var NB = "\xA0";
var GL = `Show${NB.repeat(12)}Level${NB.repeat(18)}Color${NB.repeat(12)}Linewidth`;
var TT_LEV = "Fibonacci Levels: Configures this Fibonacci level. \n \u25A0 Toggle visibility, set the level value, customize the color, and adjust line thickness.";
var TT_POINT = "A-B-C-D Points: Toggles the visibility of the labels for A, B, and C points on the chart. \n \u25A0 A and B are user-defined time and price points. \n \u25A0 C is the calculated end point of the Trend Extension. \n \u25A0 D is the calculated end point of the Trend Retracement.";
var TT_FILL = "Fill %: Adjusts the transparency of the fill area. \n \u25A0 0% is fully transparent \n \u25A0 100% is fully opaque.\n";
var TT_TREND = "Trendline: Toggles the visibility of the trend line connecting points A and B. \n \u25A0 Extension: Toggles the visibility of the trend extension line connecting B-C. \n \u25A0 Retracement: Toggles the visibility of the trend retracement line connecting B-D.";
var TT_LABEL = "Labels: Toggles the visibility of the Fibonacci level labels.";
var TT_ZONE = "ZoneType: Toggles the visibility of the Upper, Lower, or Both Fibonacci segments. \n";
var TT_SHAPE = "Shape: Selects the structure of Fibonacci plots. \n \u25A0 Circular: Represents Fibonacci levels as arcs that incorporate both time and price dimensions. \n \u25A0 Orthogonal: Displays L-shaped patterns combining horizontal and vertical components to reflect time and price relationships. \n \u25A0 Slope: Aligns Fibonacci levels along the trend line, emphasizing trend direction and momentum. \n \u25A0 Horizontal: Traditional horizontal lines for Fibonacci levels, focusing solely on price-based relationships. \n\n";
var THICK_OPTIONS = ["\u2500\u2500\u2500\u2500", "\u25AC\u25AC\u25AC", "\u2584\u2584\u2584\u2584"];
var levelInputs = LEVEL_DEFAULTS.flatMap(([on, value, col], k) => [
  { id: `isEnabled${k}`, type: "bool", title: "", defval: on, group: GL, inline: `Level${k}` },
  { id: `levelValue${k}`, type: "float", title: "", defval: value, group: GL, inline: `Level${k}` },
  { id: `levelColor${k}`, type: "color", title: "", defval: col, group: GL, inline: `Level${k}` },
  { id: `levelThick${k}`, type: "string", title: "", defval: "\u25AC\u25AC\u25AC", options: THICK_OPTIONS, group: GL, inline: `Level${k}`, tooltip: TT_LEV }
]);
var inputConfig = [
  ...levelInputs,
  { id: "zoneType", type: "string", title: "Zone Type", defval: "Retracement", options: ["Retracement", "Extension", "Both"], group: "Setup", inline: "s1", tooltip: TT_ZONE },
  { id: "shape", type: "string", title: `Shape${NB.repeat(6)}`, defval: "Circular", options: ["Circular", "Orthogonal ", "Slope", "Horizontal"], group: "Setup", inline: "s3", tooltip: TT_SHAPE },
  { id: "fillT", type: "float", title: `Fill %${NB.repeat(2)}`, defval: 15, min: 0, max: 100, group: "Visual Settings", inline: "v1", tooltip: TT_FILL },
  { id: "showTrend", type: "bool", title: `Trendline${NB.repeat(5)}`, defval: true, group: "Visual Settings", inline: "t1", tooltip: TT_TREND },
  { id: "colTrend", type: "color", title: "", defval: "rgba(0, 188, 212, 0.25)", group: "Visual Settings", inline: "t1", tooltip: TT_TREND },
  { id: "showExtend", type: "bool", title: `Extension${NB.repeat(5)}`, defval: false, group: "Visual Settings", inline: "t2", tooltip: TT_TREND },
  { id: "colExtend", type: "color", title: "", defval: "rgba(41, 98, 255, 0.25)", group: "Visual Settings", inline: "t2", tooltip: TT_TREND },
  { id: "showRetrace", type: "bool", title: "Retracement", defval: false, group: "Visual Settings", inline: "t3", tooltip: TT_TREND },
  { id: "colRetrace", type: "color", title: "", defval: "rgba(41, 98, 255, 0.25)", group: "Visual Settings", inline: "t3", tooltip: TT_TREND },
  { id: "showA", type: "bool", title: `A${NB}`, defval: true, group: "Labels", inline: "p1", tooltip: TT_POINT },
  { id: "showB", type: "bool", title: `B${NB}`, defval: true, group: "Labels", inline: "p1", tooltip: TT_POINT },
  { id: "showC", type: "bool", title: `C${NB}`, defval: false, group: "Labels", inline: "p1", tooltip: TT_POINT },
  { id: "showD", type: "bool", title: `D${NB}`, defval: false, group: "Labels", inline: "p1", tooltip: TT_POINT },
  { id: "showLabels", type: "bool", title: "Fib Levels", defval: true, group: "Labels", inline: "l1", tooltip: TT_LABEL },
  { id: "aTime", type: "time", title: "", defval: DEFAULT_TIME, confirm: true, group: "Time/Price", inline: "B" },
  { id: "aPrice", type: "float", title: "", defval: 0, confirm: true, group: "Time/Price", inline: "B", tooltip: "Exact Start Time/Price Point" },
  { id: "bTime", type: "time", title: "", defval: DEFAULT_TIME, confirm: true, group: "Time/Price", inline: "C" },
  { id: "bPrice", type: "float", title: "", defval: 0, confirm: true, group: "Time/Price", inline: "C", tooltip: "Exact End Time/Price Point" }
];
var plotConfig = [
  ...LEVEL_DEFAULTS.map(([, , col], k) => ({ id: `plot${k}`, title: `Level ${k} Upper`, color: col, lineWidth: 2 })),
  { id: "plot7", title: "B Price", color: "rgba(0, 188, 212, 0)", lineWidth: 1 },
  ...LEVEL_DEFAULTS.map(([, , col], k) => ({ id: `plot${8 + k}`, title: `Level ${k} Lower`, color: col, lineWidth: 2 })),
  { id: "plot15", title: "Slope Line", color: "rgba(41, 98, 255, 0.25)", lineWidth: 2, style: "circles" },
  { id: "plot16", title: "Retrace Line", color: "rgba(41, 98, 255, 0.25)", lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Fibonacci Time-Price Zones",
  shortTitle: "Fib Time-Price [xxattaxx]",
  overlay: true
};
var AQUA = "#00BCD4";
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var arrMax = (a) => a.filter(Number.isFinite).reduce((m, v) => isNaN(m) || v > m ? v : m, NaN);
var arrMin = (a) => a.filter(Number.isFinite).reduce((m, v) => isNaN(m) || v < m ? v : m, NaN);
var pv = (v) => Number.isFinite(v) ? v : NaN;
var lineWidthOf = (w) => w === "\u2500\u2500\u2500\u2500" ? 1 : w === "\u25AC\u25AC\u25AC" ? 2 : w === "\u2584\u2584\u2584\u2584" ? 3 : 1;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const msUnit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const levels = [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const c = cfg;
    return {
      enabled: c[`isEnabled${k}`],
      value: c[`levelValue${k}`],
      color: c[`levelColor${k}`],
      thick: c[`levelThick${k}`]
    };
  });
  const swap = cfg.aTime > cfg.bTime;
  const aPrice = swap ? cfg.bPrice : cfg.aPrice;
  const aTime = swap ? cfg.bTime : cfg.aTime;
  const bPrice = swap ? cfg.aPrice : cfg.bPrice;
  const bTime = swap ? cfg.aTime : cfg.bTime;
  const trend = lt(aPrice, bPrice) ? 1 : -1;
  const zone = cfg.zoneType;
  const U = zone === "Both" || trend === 1 && zone === "Extension" || trend === -1 && zone === "Retracement";
  const L = zone === "Both" || trend === 1 && zone === "Retracement" || trend === -1 && zone === "Extension";
  const T = 100 - cfg.fillT;
  const shape = cfg.shape;
  const scaleFactor = shape === "Circular" ? Math.log(2) : Math.sqrt(2) / 2;
  let aIndex = NaN;
  let bIndex = NaN;
  let cIndex = NaN;
  let dIndex = NaN;
  let cPrice = NaN;
  let dPrice = NaN;
  let radius = NaN;
  let aspectRatio = NaN;
  const upperArray = new Array(7).fill(NaN);
  const lowerArray = new Array(7).fill(NaN);
  const upperInitial = new Array(7).fill(NaN);
  const lowerInitial = new Array(7).fill(NaN);
  resetDrawings();
  const textBoxes = levels.map(() => ({
    textUpper: varDrawing(),
    textLower: varDrawing(),
    created: false,
    endBox: varDrawing()
  }));
  const textBox = (st, i, text, col, yU, yL) => {
    const at = (y, t, halign, valign) => box.new(i, y, i, y, void 0, 0, void 0, void 0, "bar_index", void 0, t, "normal", col, halign, valign);
    if (!st.created && (!isNaN(yL) || !isNaN(yU))) {
      at(yU, text, "right");
      at(yL, text, "right");
      st.created = true;
    }
    if (!st.textLower.value)
      st.textLower.value = at(yL, NB + text, "left", "top");
    if (!st.textUpper.value)
      st.textUpper.value = at(yU, NB + text, "left", "bottom");
    const move = (b, y) => {
      box.set_right(b, i);
      box.set_left(b, i);
      box.set_top(b, y);
      box.set_bottom(b, y);
    };
    if (!isNaN(yL))
      move(st.textLower.value, yL);
    if (!isNaN(yU))
      move(st.textUpper.value, yU);
    if (isNaN(yU) && isNaN(yL)) {
      if (!st.endBox.value)
        st.endBox.value = at(bPrice, text, "left", "center");
      box.delete(st.textUpper.value);
      box.delete(st.textLower.value);
    }
  };
  const plotVals = Array.from({ length: 17 }, () => new Array(n).fill(NaN));
  const plotCols = Array.from({ length: 17 }, () => new Array(n).fill("transparent"));
  const fillCols = Array.from({ length: 19 }, () => new Array(n).fill("transparent"));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const t = bars[i].time * msUnit;
    if (isNaN(aIndex) && t === aTime)
      aIndex = i;
    if (isNaN(bIndex) && t === bTime) {
      bIndex = i;
      const diff = bIndex - aIndex;
      const priceDiff = bPrice - aPrice;
      cIndex = bIndex + diff;
      dIndex = bIndex + diff;
      cPrice = bPrice + priceDiff;
      dPrice = bPrice - priceDiff;
    }
    const afterA = t >= aTime;
    const afterB = t >= bTime;
    const setup = afterA && !afterB;
    const inRange = afterA && le(i, cIndex);
    const fill = gt(cfg.fillT, 0) && afterA;
    const slope = isNaN(aIndex) || isNaN(bIndex) ? NaN : (bPrice - aPrice) / (bIndex - aIndex);
    const sLine = aPrice + slope * (i - aIndex);
    const rLine = bPrice + -slope * (i - bIndex);
    if (t === bTime) {
      const deltaPrice = bPrice - aPrice;
      const deltaIndex = bIndex - aIndex;
      const ratio = !isNaN(deltaIndex) && deltaIndex !== 0 ? deltaPrice / deltaIndex : 0;
      aspectRatio = Number.isFinite(ratio) ? ratio : 0;
      const adjDelta = deltaIndex * aspectRatio;
      radius = Math.sqrt(adjDelta * adjDelta + deltaPrice * deltaPrice);
    }
    const adjX = (i - aIndex) * aspectRatio;
    if (t === aTime) {
      levels.forEach((lv, k) => {
        if (lv.enabled) {
          const offset = (bPrice - aPrice) * Math.sqrt(2) * scaleFactor * lv.value;
          upperInitial[k] = trend === 1 ? bPrice + offset : bPrice - offset;
          lowerInitial[k] = trend === 1 ? bPrice - offset : bPrice + offset;
        } else {
          upperInitial[k] = NaN;
          lowerInitial[k] = NaN;
        }
      });
    }
    if (afterA) {
      levels.forEach((lv, k) => {
        if (!lv.enabled) {
          upperArray[k] = NaN;
          lowerArray[k] = NaN;
          return;
        }
        const levelRadius = radius * lv.value * scaleFactor;
        const aspectRadius = Math.abs(math.round(levelRadius / aspectRatio));
        const initialUpper = upperInitial[k];
        const initialLower = lowerInitial[k];
        const end = aspectRadius + bIndex;
        const inRadius = le(i, end);
        if (setup) {
          upperArray[k] = initialUpper;
          lowerArray[k] = initialLower;
          return;
        }
        const xCenter = (bIndex - aIndex) * aspectRatio;
        const ySq = levelRadius * levelRadius - Math.pow(adjX - xCenter, 2);
        const yOffset = ge(ySq, 0) ? Math.sqrt(ySq) : NaN;
        const upperCir = !isNaN(yOffset) ? bPrice + yOffset : NaN;
        const lowerCir = !isNaN(yOffset) ? bPrice - yOffset : NaN;
        const lin = shape === "Horizontal" || shape === "Orthogonal " && inRadius;
        const upperLin = lin ? initialUpper : NaN;
        const lowerLin = lin ? initialLower : NaN;
        const upperSlope = inRadius ? initialUpper + trend * -slope * (i - bIndex) : NaN;
        const lowerSlope = inRadius ? initialLower + trend * slope * (i - bIndex) : NaN;
        const upperValue = shape === "Circular" ? upperCir : shape !== "Slope" ? upperLin : upperSlope;
        const lowerValue = shape === "Circular" ? lowerCir : shape !== "Slope" ? lowerLin : lowerSlope;
        upperArray[k] = upperValue;
        lowerArray[k] = lowerValue;
        if (ge(i, end) && lt(i - 1, end) && shape !== "Circular") {
          const width = lineWidthOf(lv.thick);
          const drawUpper = trend === 1 && zone !== "Retracement" || trend === -1 && zone !== "Extension";
          const drawLower = trend === 1 && zone !== "Extension" || trend === -1 && zone !== "Retracement";
          if (drawUpper && shape === "Orthogonal ")
            line.new(i, upperValue, i, bPrice, "bar_index", "none", lv.color, "solid", width);
          if (drawLower && shape === "Orthogonal ")
            line.new(i, lowerValue, i, bPrice, "bar_index", "none", lv.color, "solid", width);
        }
      });
      levels.forEach((lv, k) => {
        textBox(
          textBoxes[k],
          i,
          cfg.showLabels && lv.enabled ? str.tostring(lv.value) : "",
          lv.color,
          U ? upperArray[k] : NaN,
          L ? lowerArray[k] : NaN
        );
      });
    }
    const midU = U ? NaN : bPrice;
    const midL = L ? NaN : bPrice;
    levels.forEach((lv, k) => {
      plotVals[k][i] = pv(lv.enabled && U && afterA ? upperArray[k] : midU);
      plotCols[k][i] = U ? lv.color : "transparent";
      plotVals[8 + k][i] = pv(lv.enabled && L && afterA ? lowerArray[k] : midL);
      plotCols[8 + k][i] = L ? lv.color : "transparent";
    });
    plotVals[7][i] = afterA ? pv(bPrice) : NaN;
    plotCols[7][i] = String(color.new(AQUA, 100));
    const fc = (on, k) => on ? String(color.new(levels[k].color, T)) : "transparent";
    for (let k = 6; k >= 0; k--) {
      fillCols[6 - k][i] = fc(fill && isNaN(upperArray[Math.max(k - 1, 0)]), k);
    }
    for (let k = 1; k <= 6; k++) {
      fillCols[6 + k][i] = fc(fill && !isNaN(upperArray[k]), k);
      fillCols[12 + k][i] = fc(fill && !isNaN(lowerArray[k]), k);
    }
    let extenLine = NaN;
    let retraceLine = NaN;
    if (afterB && trend === 1) {
      const upperValue = pmin(arrMax(upperArray), pmax(sLine, rLine));
      const lowerValue = pmax(arrMin(lowerArray), pmin(sLine, rLine));
      extenLine = isNaN(upperValue) || !cfg.showExtend ? NaN : sLine;
      retraceLine = isNaN(lowerValue) || !cfg.showRetrace ? NaN : rLine;
    }
    if (afterB && trend === -1) {
      const upperValue = pmax(arrMax(upperArray), pmax(sLine, rLine));
      const lowerValue = pmin(arrMin(lowerArray), pmin(sLine, rLine));
      extenLine = isNaN(lowerValue) || !cfg.showExtend ? NaN : sLine;
      retraceLine = isNaN(upperValue) || !cfg.showRetrace ? NaN : rLine;
    }
    const tenth = i % 10 === 0 && inRange;
    plotVals[15][i] = cfg.showExtend && tenth ? pv(extenLine) : NaN;
    plotCols[15][i] = cfg.colExtend;
    plotVals[16][i] = cfg.showRetrace && tenth ? pv(retraceLine) : NaN;
    plotCols[16][i] = cfg.colRetrace;
    if (t === bTime && cfg.showTrend) {
      line.new(aTime, aPrice, bTime, bPrice, "bar_time", "none", String(color.new(AQUA, 60)), "dotted", 4);
    }
    const point = (x, y, text, xloc) => box.new(x, y, x, y, "transparent", 0, void 0, void 0, xloc, void 0, text, "large", AQUA, "center", "center");
    if (t === aTime && cfg.showA)
      point(aTime, aPrice, "A", "bar_time");
    if (t === bTime && cfg.showB)
      point(bTime, bPrice, "B", "bar_time");
    if (i === cIndex && cfg.showC)
      point(cIndex, cPrice, "C", "bar_index");
    if (i === dIndex && cfg.showD)
      point(dIndex, dPrice, "D", "bar_index");
  }
  setDrawingBar(null);
  const plots = {};
  for (let p = 0; p < 17; p++) {
    plots[`plot${p}`] = bars.map((b, i) => ({ time: b.time, value: plotVals[p][i], color: plotCols[p][i] }));
  }
  const pairs = [];
  for (let k = 6; k >= 0; k--)
    pairs.push([k, 8 + k]);
  for (let k = 0; k < 6; k++)
    pairs.push([k, k + 1]);
  for (let k = 0; k < 6; k++)
    pairs.push([8 + k, 9 + k]);
  const fills = pairs.map(([a, b], j) => ({ plot1: `plot${a}`, plot2: `plot${b}`, colors: fillCols[j] }));
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    lines: out.lines ?? [],
    boxes: out.boxes ?? []
  };
}
var FibonacciTimePriceZones = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FibonacciTimePriceZones,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
