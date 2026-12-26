import {
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/next-pivot-projection.ts
import {
  ta,
  math as pmath,
  array,
  str,
  color,
  callsite,
  Series,
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 8,
  oscillatorType: "rsi",
  oscLength: 14,
  supertrendLength: 5,
  drawSupertrend: false,
  showTable: false,
  txtSize: "tiny",
  txtColor: "#FFFFFF",
  showPivotLines: true,
  showPivotLabel: false,
  fillAreas: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 8, group: "Zigzag", display: "none" },
  {
    id: "oscillatorType",
    type: "string",
    title: "Oscillator",
    defval: "rsi",
    options: ["cci", "cmo", "cog", "mfi", "roc", "rsi"],
    inline: "osc",
    group: "Oscillator",
    display: "none"
  },
  { id: "oscLength", type: "int", title: "", defval: 14, inline: "osc", group: "Oscillator", display: "none" },
  { id: "supertrendLength", type: "int", title: "History", defval: 5, inline: "st", group: "Supertrend", display: "none" },
  { id: "drawSupertrend", type: "bool", title: "Draw Zigzag Supertrend", defval: false, inline: "st2", group: "Supertrend", display: "none" },
  { id: "showTable", type: "bool", title: "Detailed Stats", defval: false, inline: "txt", group: "Stats and Display", display: "none" },
  {
    id: "txtSize",
    type: "string",
    title: "",
    defval: "tiny",
    options: ["tiny", "small", "normal", "large", "huge"],
    inline: "txt",
    group: "Stats and Display",
    display: "none"
  },
  { id: "txtColor", type: "color", title: "", defval: "#FFFFFF", inline: "txt", group: "Stats and Display", display: "none" },
  { id: "showPivotLines", type: "bool", title: "Pivot Lines", defval: true, inline: "pli", group: "Stats and Display", display: "none" },
  { id: "showPivotLabel", type: "bool", title: "Pivot Label", defval: false, inline: "pla", group: "Stats and Display", display: "none" },
  {
    id: "fillAreas",
    type: "bool",
    title: "Fill Bullish/Bearish Sentiments",
    defval: true,
    inline: "fil",
    group: "Stats and Display",
    display: "none"
  }
];
var GREEN = "#4CAF50";
var LIME = "#00E676";
var RED = "#FF5252";
var ORANGE = "#FF9800";
var SILVER = "#B2B5BE";
var YELLOW = "#FFEB3B";
var MAROON = "#880E4F";
var BLUE = "#2962FF";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var PROJECTION_BG = new Map([GREEN, LIME, YELLOW, RED, ORANGE].map((c) => [c, String(color.new(c, 70))]));
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Higher High Range", color: String(color.new(GREEN, 100)), lineWidth: 1 },
  { id: "plot2", title: "Lower High Range", color: String(color.new(LIME, 100)), lineWidth: 1 },
  { id: "plot3", title: "Lower Low Range", color: String(color.new(RED, 100)), lineWidth: 1 },
  { id: "plot4", title: "Higher Low Range", color: String(color.new(ORANGE, 100)), lineWidth: 1 }
];
var drawingKinds = ["line", "label", "table"];
var metadata = {
  title: "Next Pivot Projection [Trendoscope]",
  shortTitle: "NPP[Trendoscope]",
  overlay: true
};
var MAX_OBJECTS = 500;
var NUMBER_OF_PIVOTS = 20;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (x, y = 0) => Number.isNaN(x) ? y : x;
var sign = (x) => Number.isNaN(x) ? NaN : Math.sign(x);
function trendIndexOf(price, osc, trend) {
  const trendFactor = gt(trend, 0) ? 0 : 1;
  const priceFactor = Math.abs(price) > 1 ? 1 : 0;
  const oscFactor = Math.abs(osc) > 1 ? 1 : 0;
  return trendFactor * 4 + priceFactor * 2 + oscFactor;
}
function statusOf(trendIndex, pivotDir) {
  const trendFactor = Math.trunc(trendIndex / 4);
  const remainder = trendIndex % 4;
  const priceFactor = Math.trunc(remainder / 2) + 1;
  const oscFactor = remainder % 2 + 1;
  const trendChar = trendFactor === 0 ? "U" : "D";
  const priceChar = pivotDir > 0 ? priceFactor === 2 ? "HH" : "LH" : priceFactor === 2 ? "LL" : "HL";
  const oscChar = pivotDir > 0 ? oscFactor === 2 ? "HH" : "LH" : oscFactor === 2 ? "LL" : "HL";
  return `${trendChar} - ${priceChar}/${oscChar}`;
}
function sentimentOf(pDir, oDir, sDir) {
  let sentiment;
  if (pDir === oDir)
    sentiment = sDir === pDir || sDir * 2 === -pDir ? -sDir : sDir * 4;
  else if (sDir === pDir || sDir === -oDir)
    sentiment = 0;
  else
    sentiment = (Math.abs(oDir) > Math.abs(pDir) ? sDir : -sDir) * (sDir === oDir ? 2 : 3);
  const symbol = sentiment === 4 ? "\u2B06" : sentiment === -4 ? "\u2B07" : sentiment === 3 ? "\u2197" : sentiment === -3 ? "\u2198" : sentiment === 2 ? "\u2934" : sentiment === -2 ? "\u2935" : sentiment === 1 ? "\u2912" : sentiment === -1 ? "\u2913" : "\u25A3";
  const colour = sentiment === 4 ? GREEN : sentiment === -4 ? RED : sentiment === 3 ? LIME : sentiment === -3 ? ORANGE : sentiment === 2 ? String(color.rgb(202, 224, 13, 0)) : sentiment === -2 ? String(color.rgb(250, 128, 114, 0)) : SILVER;
  const abs = Math.abs(sentiment);
  const lbl = abs === 4 ? "C" : abs === 3 ? "H" : abs === 2 ? "D" : "I";
  return [symbol, lbl, colour];
}
function oscillatorOf(type, length, src, volume) {
  switch (type) {
    case "cci":
      return ta.cci(src, length).toArray();
    case "cmo":
      return ta.cmo(src, length).toArray();
    case "cog":
      return ta.cog(src, length).toArray();
    case "mfi":
      return ta.mfi(src, length, volume).toArray();
    case "roc":
      return ta.roc(src, length).toArray();
    default:
      return ta.rsi(src, length).toArray();
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const oscLength = Math.trunc(cfg.oscLength);
  const stLength = Math.trunc(cfg.supertrendLength);
  const mintick = mintickOf(chart);
  const roundToMintick = (x) => pmath.round_to_mintick(x, mintick);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const volS = new Series(bars, (b) => b.volume ?? NaN);
  const oscHigh = oscillatorOf(cfg.oscillatorType, oscLength, highS, volS).map((v) => pmath.round(v, 2));
  const oscLow = oscillatorOf(cfg.oscillatorType, oscLength, lowS, volS).map((v) => pmath.round(v, 2));
  const hiSrc = new Series(bars, (b) => Math.max(b.high, b.low));
  const loSrc = new Series(bars, (b) => Math.min(b.high, b.low));
  const phighbar = ta.highestbars(hiSrc, length).toArray();
  const plowbar = ta.lowestbars(loSrc, length).toArray();
  const phighArr = ta.highest(hiSrc, length).toArray();
  const plowArr = ta.lowest(loSrc, length).toArray();
  const trArr = ta.tr(bars).toArray();
  const valueRows = [];
  const dirRows = [];
  const ratioRows = [];
  const barArray = [];
  const trendArray = [];
  const pushCapped = (arr, v) => {
    arr.push(v);
    while (arr.length > NUMBER_OF_PIVOTS)
      arr.shift();
  };
  const inverseCalls = [];
  const addNewPivot = (value, bar, dir, osc, supertrendDir) => {
    const newValues = [value, osc];
    const newRatios = [1, 1];
    const newDirs = [Math.trunc(dir), Math.trunc(dir)];
    const rows = valueRows.length;
    if (rows >= 2) {
      const last = valueRows[rows - 1];
      const llast = valueRows[rows - 2];
      for (let k = 0; k < 2; k++) {
        const c = newValues[k];
        const newDir = gt(dir * c, dir * llast[k]) ? dir * 2 : dir;
        newDirs[k] = Math.trunc(newDir);
        newRatios[k] = pmath.round(Math.abs(c - last[k]) / Math.abs(llast[k] - last[k]), 2);
      }
    }
    pushCapped(valueRows, newValues);
    pushCapped(dirRows, newDirs);
    pushCapped(ratioRows, newRatios);
    pushCapped(barArray, bar);
    pushCapped(trendArray, supertrendDir);
  };
  const popPivot = () => {
    valueRows.pop();
    dirRows.pop();
    ratioRows.pop();
    barArray.pop();
    trendArray.pop();
  };
  const stHistory = stLength * 2 + 1;
  const atrSite = callsite.sma();
  let stStarted = false;
  let buyStop = NaN;
  let sellStop = NaN;
  let stDir = 1;
  let prevLow = NaN;
  let prevHigh = NaN;
  const newStats = () => Array.from({ length: 64 }, () => [0, 0, 0]);
  const pivotHighStats = newStats();
  const pivotLowStats = newStats();
  const pivotHighRatios = newStats();
  const pivotLowRatios = newStats();
  const pivotHighBars = newStats();
  const pivotLowBars = newStats();
  let prevSignPDir = NaN;
  let hhValue = NaN;
  let lhValue = NaN;
  let llValue = NaN;
  let hlValue = NaN;
  let hhProbability = NaN;
  let llProbability = NaN;
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const hhLine = varDrawing();
  const lhLine = varDrawing();
  const htLine = varDrawing();
  const hhLabel = varDrawing();
  const lhLabel = varDrawing();
  const htLabel = varDrawing();
  const llLine = varDrawing();
  const hlLine = varDrawing();
  const ltLine = varDrawing();
  const llLabel = varDrawing();
  const hlLabel = varDrawing();
  const ltLabel = varDrawing();
  let statsTable = null;
  let tableMade = false;
  const zigzagLines = [];
  const zigzagLabels = [];
  const projectionTexts = /* @__PURE__ */ new Map();
  const projectionLabel = (x, y, colour, style, texts) => {
    const lb = label.new(x, y, "", "bar_index", "price", PROJECTION_BG.get(colour), style, WHITE, "small");
    projectionTexts.set(lb, texts);
    return lb;
  };
  const deleteProjection = (lb) => {
    label.delete(lb);
    projectionTexts.delete(lb);
  };
  const stPlot = new Array(n).fill(NaN);
  const stDirPlot = new Array(n).fill(NaN);
  const hh = new Array(n).fill(NaN);
  const lh = new Array(n).fill(NaN);
  const ll = new Array(n).fill(NaN);
  const hl = new Array(n).fill(NaN);
  const hhProb = new Array(n).fill(NaN);
  const llProb = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const isLast = i === n - 1;
    setDrawingBar(i, isLast, n - 1);
    const b = bars[i];
    const phigh = phighArr[i];
    const plow = plowArr[i];
    const hb = phighbar[i];
    const lb = plowbar[i];
    let pDir = 1;
    const newPivot = hb === 0 || lb === 0;
    let doublePivot = hb === 0 && lb === 0;
    let supertrendDir = NaN;
    let supertrend = NaN;
    if (valueRows.length > stHistory) {
      const pivotsNewestFirst = valueRows.map((r) => r[0]).reverse();
      const shortArray = pivotsNewestFirst.length > stHistory ? pivotsNewestFirst.slice(0, stHistory) : pivotsNewestFirst;
      const sma = atrSite(i, trArr[i], 22);
      const atrDiff = nz(sma, trArr[i]) * 1;
      const mn = Math.min(...shortArray);
      const mx = Math.max(...shortArray);
      const lastBuyStop = stStarted ? buyStop : NaN;
      const lastSellStop = stStarted ? sellStop : NaN;
      if (!stStarted) {
        buyStop = mn - atrDiff;
        sellStop = mx + atrDiff;
        stDir = 1;
      }
      const buyStopCurrent = mn - atrDiff;
      const sellStopCurrent = mx + atrDiff;
      const lowConf1 = stStarted ? prevLow : NaN;
      const highConf1 = stStarted ? prevHigh : NaN;
      stDir = stDir === 1 && lt(lowConf1, lastBuyStop) ? -1 : stDir === -1 && gt(highConf1, lastSellStop) ? 1 : stDir;
      buyStop = stDir === 1 ? Math.max(nz(buyStop, buyStopCurrent), buyStopCurrent) : buyStopCurrent;
      sellStop = stDir === -1 ? Math.min(nz(sellStop, sellStopCurrent), sellStopCurrent) : sellStopCurrent;
      stStarted = true;
      prevLow = b.low;
      prevHigh = b.high;
      supertrendDir = stDir;
      supertrend = stDir > 0 ? buyStop : sellStop;
    }
    if (dirRows.length >= 1)
      pDir = Math.sign(dirRows[dirRows.length - 1][0]);
    const newBar = i;
    if ((pDir === 1 && hb === 0 || pDir === -1 && lb === 0) && valueRows.length >= 1) {
      const value = pDir === 1 ? phigh : plow;
      const ipivot = pDir === 1 ? plow : phigh;
      const pivot = valueRows[valueRows.length - 1][0];
      const pivotdir = dirRows[dirRows.length - 1][0];
      const removeOld = gt(value * pivotdir, pivot * pivotdir);
      if (removeOld) {
        popPivot();
        addNewPivot(value, newBar, pDir, pDir > 0 ? oscHigh[i] : oscLow[i], supertrendDir);
      } else if (!doublePivot) {
        const ipivotbar = pDir === 1 ? newBar + lb : newBar + hb;
        const k = newBar - ipivotbar;
        const dir = -pDir;
        let osc;
        if (k === 0) {
          osc = dir > 0 ? oscHigh[i] : oscLow[i];
        } else {
          let rec;
          for (let j = inverseCalls.length - 1; j >= 0; j--) {
            if (inverseCalls[j].bar <= i - k) {
              rec = inverseCalls[j];
              break;
            }
          }
          osc = rec ? dir > 0 ? rec.high : rec.low : NaN;
        }
        inverseCalls.push({ bar: i, high: oscHigh[i], low: oscLow[i] });
        addNewPivot(ipivot, ipivotbar, dir, osc, supertrendDir);
        doublePivot = true;
      }
    }
    if (pDir === 1 && lb === 0 || pDir === -1 && hb === 0) {
      const value = pDir === 1 ? plow : phigh;
      addNewPivot(value, newBar, -pDir, -pDir > 0 ? oscHigh[i] : oscLow[i], supertrendDir);
    }
    const newZG = newPivot;
    const doubleZG = doublePivot;
    const rows = dirRows.length;
    const nextDirection = rows > 0 ? dirRows[rows - 1] : [];
    const lastDirection = rows > 1 ? dirRows[rows - 2] : [];
    const llastDirection = rows > 2 ? dirRows[rows - 3] : [];
    const lllastDirection = rows > 3 ? dirRows[rows - 4] : [];
    const currentDir = rows > 0 ? dirRows[rows - 1][0] : 0;
    const currentPDir = lastDirection.length > 0 ? lastDirection[0] : NaN;
    const signPDir = sign(currentPDir);
    const changePriceDirection = signPDir - prevSignPDir;
    prevSignPDir = signPDir;
    let currentTotalTrendIndex = 0;
    let nextTotalTrendIndex = 0;
    if (lllastDirection.length > 0) {
      const ta_ = trendArray.length;
      const priceDirection = lastDirection[0];
      const priceRatio = ratioRows[rows - 2][0];
      const numberOfBars = barArray[barArray.length - 2] - barArray[barArray.length - 3];
      const colLast = Math.abs(priceDirection) % 2;
      const nextTrendIndex = trendIndexOf(nextDirection[0], nextDirection[1], trendArray[ta_ - 1]);
      const currentTrendIndex = trendIndexOf(lastDirection[0], lastDirection[1], trendArray[ta_ - 2]);
      const lastTrendIndex = trendIndexOf(llastDirection[0], llastDirection[1], trendArray[ta_ - 3]);
      const llastTrendIndex = trendIndexOf(lllastDirection[0], lllastDirection[1], trendArray[ta_ - 4]);
      const totalIndex = lastTrendIndex * 8 + llastTrendIndex;
      currentTotalTrendIndex = currentTrendIndex * 8 + lastTrendIndex;
      nextTotalTrendIndex = nextTrendIndex * 8 + currentTrendIndex;
      const up = Math.sign(priceDirection) > 0;
      const stats = up ? pivotHighStats : pivotLowStats;
      const ratios = up ? pivotHighRatios : pivotLowRatios;
      const barsM = up ? pivotHighBars : pivotLowBars;
      if (!Number.isNaN(currentPDir) && !Number.isNaN(changePriceDirection) && !eq(changePriceDirection, 0)) {
        stats[totalIndex][colLast] += 1;
        ratios[totalIndex][colLast] += priceRatio;
        barsM[totalIndex][colLast] += numberOfBars;
        stats[totalIndex][2] += 1;
        ratios[totalIndex][2] += priceRatio;
        barsM[totalIndex][2] += numberOfBars;
      }
    }
    if (barArray.length > 10) {
      const currentBar = barArray[barArray.length - 1];
      const lastBar = barArray[barArray.length - 2];
      const currentPrice = valueRows[valueRows.length - 1][0];
      const lastPrice = valueRows[valueRows.length - 2][0];
      const llastPrice = valueRows[valueRows.length - 3][0];
      const startRow = 2;
      if (!tableMade) {
        tableMade = true;
        statsTable = cfg.showTable ? table.new("top_right", 10, 64 + startRow, void 0, void 0, void 0, BLACK, 2) : null;
      }
      const fillTable = cfg.showTable && statsTable !== null && isLast;
      const txt = cfg.txtColor;
      const sz = cfg.txtSize;
      const cell = (c, r, text, bg, tooltip) => table.cell(statsTable, c, r, text, void 0, void 0, txt, void 0, void 0, sz, bg, tooltip);
      const phColStart = currentDir > 0 ? 0 : 5;
      if (fillTable) {
        table.clear(statsTable, 0, 0, 9, 64 + startRow - 1);
        cell(phColStart, 0, "Pivot High Projection", MAROON);
        cell(phColStart, 1, "Last Two Pivots", MAROON);
        cell(phColStart + 2, 1, "HH", MAROON);
        cell(phColStart + 3, 1, "LH", MAROON);
        cell(phColStart + 4, 1, "T", MAROON);
        table.merge_cells(statsTable, phColStart, 0, phColStart + 4, 0);
        table.merge_cells(statsTable, phColStart, 1, phColStart + 1, 1);
      }
      const hiSi = Math.sign(currentDir) < 0 ? nextTotalTrendIndex : currentTotalTrendIndex;
      const highOrder = fillTable ? sortIndicesDesc(pivotHighStats.map((r) => r[2])) : [hiSi];
      let hlr = startRow;
      for (const si of highOrder) {
        const hhStats = pivotHighStats[si][0];
        const lhStats = pivotHighStats[si][1];
        const tStats = pivotHighStats[si][2];
        const hhRatio = pmath.round(pivotHighRatios[si][0] / hhStats, 3);
        const lhRatio = pmath.round(pivotHighRatios[si][1] / lhStats, 3);
        const tRatio = pmath.round(pivotHighRatios[si][2] / tStats, 3);
        const hhBars = pmath.round(pivotHighBars[si][0] / hhStats);
        const lhBars = pmath.round(pivotHighBars[si][1] / lhStats);
        const tBars = pmath.round(pivotHighBars[si][2] / tStats);
        const highlight = si === hiSi;
        if (highlight) {
          for (const v of [hhLine, lhLine, htLine])
            if (v.value)
              line.delete(v.value);
          for (const v of [hhLabel, lhLabel, htLabel])
            if (v.value)
              deleteProjection(v.value);
          const x1 = Math.sign(currentDir) < 0 ? currentBar : lastBar;
          const hhX2 = x1 + hhBars;
          const lhX2 = x1 + lhBars;
          const tX2 = x1 + tBars;
          const y1 = Math.sign(currentDir) < 0 ? currentPrice : lastPrice;
          const prev = Math.sign(currentDir) < 0 ? lastPrice : llastPrice;
          const hhY2 = roundToMintick(y1 + Math.abs(y1 - prev) * hhRatio);
          const lhY2 = roundToMintick(y1 + Math.abs(y1 - prev) * lhRatio);
          const tY2 = roundToMintick(y1 + Math.abs(y1 - prev) * tRatio);
          hhLine.value = line.new(x1, y1, hhX2, hhY2, "bar_index", void 0, GREEN, "arrow_right");
          lhLine.value = line.new(x1, y1, lhX2, lhY2, "bar_index", void 0, LIME, "arrow_right");
          htLine.value = line.new(x1, y1, tX2, tY2, "bar_index", void 0, YELLOW, "arrow_right");
          const hhPercent = () => str.tostring(hhStats * 100 / tStats, "percent");
          const lhPercent = () => str.tostring(lhStats * 100 / tStats, "percent");
          hhLabel.value = projectionLabel(hhX2, hhY2, GREEN, "label_lower_left", () => [
            `${str.tostring(hhY2)} - ${hhPercent()}`,
            `Number of Historical References :${str.tostring(hhStats)}/${str.tostring(tStats)}
Probability of Higher High :${hhPercent()}
Average Higher High Ratio :${str.tostring(hhRatio)}
Average Higher High Bars :${str.tostring(hhBars)}`
          ]);
          lhLabel.value = projectionLabel(lhX2, lhY2, LIME, "label_upper_left", () => [
            `${str.tostring(lhY2)} - ${lhPercent()}`,
            `Number of Historical References :${str.tostring(lhStats)}/${str.tostring(tStats)}
Probability of Lower High :${lhPercent()}
Average Lower High Ratio :${str.tostring(lhRatio)}
Average Lower High Bars :${str.tostring(lhBars)}`
          ]);
          htLabel.value = projectionLabel(tX2, tY2, YELLOW, "label_left", () => [
            `${str.tostring(tY2)}@${str.tostring(tRatio)}`,
            `Number of Historical References :${str.tostring(tStats)}
Average Fib Ratio :${str.tostring(tRatio)}
Average Bars :${str.tostring(tBars)}`
          ]);
          hhValue = hhY2;
          lhValue = lhY2;
          hhProbability = hhStats * 100 / tStats;
        }
        if (fillTable && hhStats !== 0 && lhStats !== 0) {
          const lastTrendIndex = Math.trunc(si / 8);
          const llastTrendIndex = si % 8;
          cell(phColStart, hlr, statusOf(llastTrendIndex, 1), String(color.new(LIME, 60)));
          cell(phColStart + 1, hlr, statusOf(lastTrendIndex, -1), String(color.new(ORANGE, 60)));
          cell(
            phColStart + 2,
            hlr,
            `${str.tostring(hhStats)} - ${str.tostring(hhRatio)}`,
            String(color.new(GREEN, highlight ? 50 : 90)),
            `Average Ratio - ${str.tostring(hhRatio)}
Average Bars - ${str.tostring(hhBars)}`
          );
          cell(
            phColStart + 3,
            hlr,
            `${str.tostring(lhStats)} - ${str.tostring(lhRatio)}`,
            String(color.new(RED, highlight ? 50 : 90)),
            `Average Ratio - ${str.tostring(lhRatio)}
Average Bars - ${str.tostring(lhBars)}`
          );
          cell(
            phColStart + 4,
            hlr,
            `${str.tostring(tStats)} - ${str.tostring(tRatio)}`,
            String(color.from_gradient(hhStats / tStats, 0, 1, RED, GREEN)),
            `Average Ratio - ${str.tostring(tRatio)}
Average Bars - ${str.tostring(tBars)}`
          );
          hlr += 1;
        }
      }
      const plColStart = currentDir < 0 ? 0 : 5;
      if (fillTable) {
        cell(plColStart, 0, "Pivot Low Projection", MAROON);
        cell(plColStart, 1, "Last Two Pivots", MAROON);
        cell(plColStart + 2, 1, "LL", MAROON);
        cell(plColStart + 3, 1, "HL", MAROON);
        cell(plColStart + 4, 1, "T", MAROON);
        table.merge_cells(statsTable, plColStart, 0, plColStart + 4, 0);
        table.merge_cells(statsTable, plColStart, 1, plColStart + 1, 1);
      }
      const loSi = Math.sign(currentDir) > 0 ? nextTotalTrendIndex : currentTotalTrendIndex;
      const lowOrder = fillTable ? sortIndicesDesc(pivotLowStats.map((r) => r[2])) : [loSi];
      let llr = startRow;
      for (const si of lowOrder) {
        const llStats = pivotLowStats[si][0];
        const hlStats = pivotLowStats[si][1];
        const tStats = pivotLowStats[si][2];
        const llRatio = pmath.round(pivotLowRatios[si][0] / llStats, 3);
        const hlRatio = pmath.round(pivotLowRatios[si][1] / hlStats, 3);
        const tRatio = pmath.round(pivotLowRatios[si][2] / tStats, 3);
        const llBars = pmath.round(pivotLowBars[si][0] / llStats);
        const hlBars = pmath.round(pivotLowBars[si][1] / hlStats);
        const tBars = pmath.round(pivotLowBars[si][2] / tStats);
        const highlight = si === loSi;
        if (highlight) {
          for (const v of [llLine, hlLine, ltLine])
            if (v.value)
              line.delete(v.value);
          for (const v of [llLabel, hlLabel, ltLabel])
            if (v.value)
              deleteProjection(v.value);
          const x1 = Math.sign(currentDir) > 0 ? currentBar : lastBar;
          const llX2 = x1 + llBars;
          const hlX2 = x1 + hlBars;
          const tX2 = x1 + tBars;
          const y1 = Math.sign(currentDir) > 0 ? currentPrice : lastPrice;
          const prev = Math.sign(currentDir) > 0 ? lastPrice : llastPrice;
          const llY2 = roundToMintick(y1 - Math.abs(y1 - prev) * llRatio);
          const hlY2 = roundToMintick(y1 - Math.abs(y1 - prev) * hlRatio);
          const tY2 = roundToMintick(y1 - Math.abs(y1 - prev) * tRatio);
          llLine.value = line.new(x1, y1, llX2, llY2, "bar_index", void 0, RED, "arrow_right");
          hlLine.value = line.new(x1, y1, hlX2, hlY2, "bar_index", void 0, ORANGE, "arrow_right");
          ltLine.value = line.new(x1, y1, tX2, tY2, "bar_index", void 0, YELLOW, "arrow_right");
          const llPercent = () => str.tostring(llStats * 100 / tStats, "percent");
          const hlPercent = () => str.tostring(hlStats * 100 / tStats, "percent");
          llLabel.value = projectionLabel(llX2, llY2, RED, "label_upper_left", () => [
            `${str.tostring(llY2)} - ${llPercent()}`,
            `Number of Historical References :${str.tostring(llStats)}/${str.tostring(tStats)}
Probability of Lower Low :${llPercent()}
Average Lower Low Ratio :${str.tostring(llRatio)}
Average Lower Low Bars :${str.tostring(llBars)}`
          ]);
          hlLabel.value = projectionLabel(hlX2, hlY2, ORANGE, "label_lower_left", () => [
            `${str.tostring(hlY2)} - ${hlPercent()}`,
            `Number of Historical References :${str.tostring(hlStats)}/${str.tostring(tStats)}
Probability of Higher Low :${hlPercent()}
Average Higher Low Ratio :${str.tostring(hlRatio)}
Average Higher Low Bars :${str.tostring(hlBars)}`
          ]);
          ltLabel.value = projectionLabel(tX2, tY2, YELLOW, "label_left", () => [
            `${str.tostring(tY2)}@${str.tostring(tRatio)}`,
            `Number of Historical References :${str.tostring(tStats)}
Average Fib Ratio :${str.tostring(tRatio)}
Average Bars :${str.tostring(tBars)}`
          ]);
          llValue = llY2;
          hlValue = hlY2;
          llProbability = llStats * 100 / tStats;
        }
        if (fillTable && llStats !== 0 && hlStats !== 0) {
          const lastTrendIndex = Math.trunc(si / 8);
          const llastTrendIndex = si % 8;
          cell(plColStart, llr, statusOf(llastTrendIndex, -1), String(color.new(ORANGE, 60)));
          cell(plColStart + 1, llr, statusOf(lastTrendIndex, 1), String(color.new(LIME, 60)));
          cell(
            plColStart + 2,
            llr,
            `${str.tostring(llStats)} - ${str.tostring(llRatio)}`,
            String(color.new(RED, highlight ? 50 : 90)),
            `Average Ratio - ${str.tostring(llRatio)}
Average Bars - ${str.tostring(llBars)}`
          );
          cell(
            plColStart + 3,
            llr,
            `${str.tostring(hlStats)} - ${str.tostring(hlRatio)}`,
            String(color.new(GREEN, highlight ? 50 : 90)),
            `Average Ratio - ${str.tostring(hlRatio)}
Average Bars - ${str.tostring(hlBars)}`
          );
          cell(
            plColStart + 4,
            llr,
            `${str.tostring(tStats)} - ${str.tostring(tRatio)}`,
            String(color.from_gradient(llStats / tStats, 0, 1, GREEN, RED)),
            `Average Ratio - ${str.tostring(tRatio)}
Average Bars - ${str.tostring(tBars)}`
          );
          llr += 1;
        }
      }
    }
    if (cfg.showPivotLines && newZG) {
      const drawLine = (idx1, idx2) => {
        const rowsNow = valueRows.length;
        if (rowsNow <= 2)
          return;
        const a = rowsNow - idx1;
        const c = rowsNow - idx2;
        const y1 = valueRows[a][0];
        const y2 = valueRows[c][0];
        const x1 = barArray[a];
        const x2 = barArray[c];
        const zline = line.new(x1, y1, x2, y2, "bar_index", void 0, BLUE, "solid", 1);
        const dirNow = gt(y1, y2) ? 1 : -1;
        let zlabel = null;
        if (cfg.showPivotLabel) {
          const priceDir = dirRows[a][0];
          const oscDir = dirRows[a][1];
          const trendDir = trendArray[a];
          const trendLabel = statusOf(trendIndexOf(priceDir, oscDir, trendDir), dirNow);
          const [symbol, sLabel, sColor] = sentimentOf(priceDir, oscDir, trendDir);
          zlabel = label.new(
            x1,
            y1,
            `${symbol} ${trendLabel}`,
            "bar_index",
            "price",
            sColor,
            dirNow > 0 ? "label_down" : "label_up",
            BLACK,
            "small",
            void 0,
            sLabel
          );
        }
        if (zigzagLines.length > 0) {
          const lastLine = zigzagLines[zigzagLines.length - 1];
          if (lastLine && line.get_x2(lastLine) === x2 && line.get_x1(lastLine) <= x1) {
            zigzagLines.pop();
            line.delete(lastLine);
            const lastLabel = zigzagLabels.pop();
            if (lastLabel)
              label.delete(lastLabel);
          }
        }
        zigzagLines.push(zline);
        while (zigzagLines.length > MAX_OBJECTS) {
          const old = zigzagLines.shift();
          if (old)
            line.delete(old);
        }
        zigzagLabels.push(zlabel);
        while (zigzagLabels.length > MAX_OBJECTS) {
          const old = zigzagLabels.shift();
          if (old)
            label.delete(old);
        }
      };
      if (doubleZG)
        drawLine(2, 3);
      if (valueRows.length >= 2)
        drawLine(1, 2);
    }
    stPlot[i] = supertrend;
    stDirPlot[i] = supertrendDir;
    hh[i] = hhValue;
    lh[i] = lhValue;
    ll[i] = llValue;
    hl[i] = hlValue;
    hhProb[i] = hhProbability;
    llProb[i] = llProbability;
  }
  setDrawingBar(null);
  for (const [lb, texts] of projectionTexts) {
    const [text, tooltip] = texts();
    label.set_text(lb, text);
    label.set_tooltip(lb, tooltip);
  }
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const P = (vals, show, colorOf) => bars.map((bar, i) => ({ time: bar.time, value: show ? fin(vals[i]) : NaN, ...colorOf ? { color: colorOf(i) } : {} }));
  const probColour = (p, above, below) => String(color.new(gt(p, 50) ? above : lt(p, 50) ? below : SILVER, 90));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: P(stPlot, cfg.drawSupertrend, (i) => gt(stDirPlot[i], 0) ? GREEN : RED),
      plot1: P(hh, cfg.fillAreas),
      plot2: P(lh, cfg.fillAreas),
      plot3: P(ll, cfg.fillAreas),
      plot4: P(hl, cfg.fillAreas)
    },
    fills: [
      { plot1: "plot1", plot2: "plot2", colors: hhProb.map((p) => probColour(p, GREEN, RED)) },
      { plot1: "plot3", plot2: "plot4", colors: llProb.map((p) => probColour(p, RED, GREEN)) }
    ],
    ...drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s")
  };
}
function sortIndicesDesc(values) {
  return Array.from(array.sort_indices(values, "descending"));
}
var NextPivotProjection = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  NextPivotProjection,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
