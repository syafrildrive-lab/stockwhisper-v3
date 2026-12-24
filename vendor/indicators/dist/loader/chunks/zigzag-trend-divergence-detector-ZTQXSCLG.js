import {
  tickeridOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/zigzag-trend-divergence-detector.ts
import {
  taCore,
  str,
  time,
  timeframe,
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  getSourceSeries
} from "oakscriptjs";
var defaultInputs = {
  useClosePrices: true,
  waitForConfirmation: false,
  pZigzagLength: 5,
  pZigzagColor: "#FBC02D",
  oscillatorSource: "RSI",
  externalSource: "close",
  oscillatorLength: 22,
  oscillatorShortLength: 12,
  oscillatorLongLength: 26,
  considerTrendBias: true,
  supertrendHistory: 4,
  atrPeriods: 22,
  atrMult: 1,
  colorCandles: true,
  showSupertrend: true,
  showStatTable: true,
  maxArraySize: 10,
  textSize: "small",
  showContinuation: true,
  showIndeterminate: true,
  showDivergence: true,
  showHiddenDivergence: true,
  alertContinuation: false,
  alertIndeterminate: false,
  alertDivergence: true,
  alertHiddenDivergence: true
};
var ZZ = "Zigzag";
var OSC = "Oscillator";
var ST = "Supertrend (Trend Bias)";
var STATS = "Stats and Display";
var ALERT = "Alert";
var inputConfig = [
  { id: "useClosePrices", type: "bool", title: "Close Prices", defval: true, group: ZZ, inline: "price" },
  { id: "waitForConfirmation", type: "bool", title: "Confirmed Pivots", defval: false, group: ZZ, inline: "price" },
  { id: "pZigzagLength", type: "int", title: "", defval: 5, min: 3, step: 1, group: ZZ, inline: "price" },
  { id: "pZigzagColor", type: "color", title: "", defval: "#FBC02D", group: ZZ, inline: "price" },
  {
    id: "oscillatorSource",
    type: "string",
    title: "Source",
    defval: "RSI",
    group: OSC,
    inline: "osc",
    options: ["CCI", "CMO", "COG", "DMI", "HIST", "MACD", "MFI", "MOM", "ROC", "RSI", "TSI", "WPR", "BB", "KC", "DC", "ADC", "External"]
  },
  { id: "externalSource", type: "source", title: "External Source", defval: "close", group: OSC, inline: "osc" },
  { id: "oscillatorLength", type: "int", title: "Length", defval: 22, group: OSC, inline: "osc2" },
  { id: "oscillatorShortLength", type: "int", title: "Fast", defval: 12, group: OSC, inline: "osc2" },
  { id: "oscillatorLongLength", type: "int", title: "Slow", defval: 26, group: OSC, inline: "osc2" },
  { id: "considerTrendBias", type: "bool", title: "Pivot History", defval: true, group: ST, inline: "st" },
  { id: "supertrendHistory", type: "int", title: "", defval: 4, step: 1, group: ST, inline: "st" },
  { id: "atrPeriods", type: "int", title: "ATR Length", defval: 22, step: 5, group: ST },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1, step: 0.5, group: ST },
  { id: "colorCandles", type: "bool", title: "Color Candles", defval: true, group: ST, inline: "1" },
  { id: "showSupertrend", type: "bool", title: "Plot Supertrend", defval: true, group: ST, inline: "1" },
  { id: "showStatTable", type: "bool", title: "Max Rows", defval: true, group: STATS, inline: "stats" },
  { id: "maxArraySize", type: "int", title: "", defval: 10, min: 5, step: 5, group: STATS, inline: "stats" },
  {
    id: "textSize",
    type: "string",
    title: "Size",
    defval: "small",
    group: STATS,
    inline: "stats",
    options: ["tiny", "small", "normal", "large", "huge", "auto"]
  },
  { id: "showContinuation", type: "bool", title: "Continuation", defval: true, group: STATS, inline: "display" },
  { id: "showIndeterminate", type: "bool", title: "Indeterminate", defval: true, group: STATS, inline: "display" },
  { id: "showDivergence", type: "bool", title: "Divergence", defval: true, group: STATS, inline: "display" },
  { id: "showHiddenDivergence", type: "bool", title: "Hidden Divergence", defval: true, group: STATS, inline: "display" },
  { id: "alertContinuation", type: "bool", title: "Continuation", defval: false, group: ALERT, inline: "alert" },
  { id: "alertIndeterminate", type: "bool", title: "Indeterminate", defval: false, group: ALERT, inline: "alert" },
  { id: "alertDivergence", type: "bool", title: "Divergence", defval: true, group: ALERT, inline: "alert" },
  { id: "alertHiddenDivergence", type: "bool", title: "Hidden Divergence", defval: true, group: ALERT, inline: "alert" }
];
var plotConfig = [
  { id: "plot0", title: "Supertrend", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Zigzag Trend/Divergence Detector",
  shortTitle: "Zigzag-Trend-Divergence",
  overlay: true
};
var MAX_OBJECTS = 500;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var LIME = "#00E676";
var ORANGE = "#FF9800";
var SILVER = "#B2B5BE";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var CallSiteHistory = class {
  bars = [];
  values = [];
  keep(bar, value) {
    const last = this.bars.length - 1;
    if (last >= 0 && this.bars[last] === bar)
      this.values[last] = value;
    else {
      this.bars.push(bar);
      this.values.push(value);
    }
  }
  at(bar) {
    let lo = 0;
    let hi = this.bars.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = lo + hi >> 1;
      if (this.bars[mid] <= bar) {
        found = mid;
        lo = mid + 1;
      } else
        hi = mid - 1;
    }
    return found < 0 ? NaN : this.values[found];
  }
};
function getDivergence(pDir, oDir, sDir) {
  const divergence = pDir === oDir ? pDir % 2 === 0 && pDir / 2 === sDir || pDir % 2 !== 0 && pDir !== sDir ? 1 : 0 : pDir === 2 * oDir && oDir === sDir ? -1 : 2 * pDir === oDir && pDir === -sDir ? -2 : 0;
  const id = divergence === 1 ? "C" : divergence === -1 ? "D" : divergence === -2 ? "H" : "I";
  return [divergence, id];
}
function getBias(pDir, oDir) {
  return pDir === 2 && oDir === 2 ? 1 : pDir === -2 && oDir === -2 ? -1 : pDir > 0 ? -1 : pDir < 0 ? 1 : 0;
}
function getSentiment(divergence, bias) {
  const col = divergence === 1 ? bias === 1 ? GREEN : RED : divergence === -1 || divergence === -2 ? bias === 1 ? LIME : ORANGE : SILVER;
  const text = divergence === 0 ? "\u25A3" : bias > 0 ? divergence === 1 ? "\u2B06" : divergence === -1 ? "\u2934" : divergence === -2 ? "\u2197" : "\u292E" : divergence === 1 ? "\u2B07" : divergence === -1 ? "\u2935" : divergence === -2 ? "\u2198" : "\u292D";
  return [text, col];
}
var cellColorByDirection = (dir) => dir === 2 ? GREEN : dir === 1 ? ORANGE : dir === -1 ? LIME : dir === -2 ? RED : SILVER;
var labelByDirection = (dir) => dir === 2 ? "\u21C8" : dir === 1 ? "\u2191" : dir === -1 ? "\u2193" : dir === -2 ? "\u21CA" : "NA";
function oscillatorOf(bars, cfg) {
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const len = cfg.oscillatorLength;
  const fast = cfg.oscillatorShortLength;
  const slow = cfg.oscillatorLongLength;
  const ratio = (lower, upper) => close.map((c, i) => (c - lower[i]) / (upper[i] - lower[i]));
  switch (cfg.oscillatorSource) {
    case "CCI":
      return taCore.cci(close, len);
    case "CMO":
      return taCore.cmo(close, len);
    case "COG":
      return taCore.cog(close, len);
    case "DMI":
      return taCore.dmi(slow, fast, high, low, close)[2];
    case "HIST":
      return taCore.macd(close, fast, slow, fast)[2];
    case "MACD":
      return taCore.macd(close, fast, slow, fast)[0];
    case "MFI":
      return taCore.mfi(close, len, bars.map((b) => b.volume ?? NaN));
    case "MOM":
      return taCore.mom(close, len);
    case "ROC":
      return taCore.roc(close, len);
    case "RSI":
      return taCore.rsi(close, len);
    case "TSI":
      return taCore.tsi(close, fast, slow);
    case "WPR":
      return taCore.wpr(high, low, close, len);
    case "BB": {
      const [, upper, lower] = taCore.bb(close, len, 5);
      return ratio(lower, upper);
    }
    case "KC": {
      const [, upper, lower] = taCore.kc(close, len, 5, true, high, low, close);
      return ratio(lower, upper);
    }
    case "DC":
      return ratio(taCore.lowest(low, len), taCore.highest(high, len));
    case "ADC": {
      const top = taCore.highest(high, len);
      const bottom = taCore.lowest(low, len);
      const t = [];
      const btm = [];
      for (let i = 0; i < bars.length; i++) {
        const pt = i > 0 ? t[i - 1] : NaN;
        const pb = i > 0 ? btm[i - 1] : NaN;
        const channelBreak = !isNaN(pt) && !lt(high[i], pt) || !isNaN(pb) && !gt(low[i], pb);
        t.push(channelBreak || isNaN(pt) ? top[i] : pt);
        btm.push(channelBreak || isNaN(pb) ? bottom[i] : pb);
      }
      return ratio(btm, t);
    }
    case "External":
      return getSourceSeries(bars, cfg.externalSource).toArray().map((v) => v ?? NaN);
  }
  return close.map(() => NaN);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const startIndex = cfg.waitForConfirmation ? 1 : 0;
  const maxItems = cfg.maxArraySize + startIndex;
  const H = cfg.supertrendHistory;
  const close = bars.map((b) => b.close);
  const oscRaw = oscillatorOf(bars, cfg);
  const osc = oscRaw.map((v, i) => Number.isFinite(v) ? v : close[i]);
  const atr = taCore.atr(cfg.atrPeriods, bars.map((b) => b.high), bars.map((b) => b.low), close);
  const highSrc = cfg.useClosePrices ? close : bars.map((b) => b.high);
  const lowSrc = cfg.useClosePrices ? close : bars.map((b) => b.low);
  const hb = taCore.highestbars(highSrc, cfg.pZigzagLength);
  const lb = taCore.lowestbars(lowSrc, cfg.pZigzagLength);
  const pivots = [];
  const pivotBars = [];
  const pivotDirs = [];
  const oPivots = [];
  const oPivotDirs = [];
  let stDir = 1;
  let buyStop = NaN;
  let sellStop = NaN;
  const supertrendDir = new Array(n);
  const site1 = new CallSiteHistory();
  const drawSites = [new CallSiteHistory(), new CallSiteHistory()];
  const addToArray = (arr, val) => {
    arr.unshift(val);
    if (arr.length > maxItems)
      arr.pop();
  };
  const addNewPivot = (value, other, bar, dir) => {
    let newDir = dir;
    let othDir = dir;
    if (pivots.length >= 2) {
      newDir = gt(dir * value, dir * pivots[1]) ? dir * 2 : dir;
      othDir = gt(dir * other, dir * oPivots[1]) ? dir * 2 : dir;
    }
    addToArray(pivots, value);
    addToArray(pivotBars, bar);
    addToArray(pivotDirs, newDir);
    addToArray(oPivots, other);
    addToArray(oPivotDirs, othDir);
  };
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const zigzagLines = [];
  const zigzagLabels = [];
  const hidden = (divergence) => !cfg.showIndeterminate && divergence === 0 || !cfg.showContinuation && divergence === 1 || !cfg.showDivergence && divergence === -1 || !cfg.showHiddenDivergence && divergence === -2;
  const drawLine = (i, site, idx1, idx2) => {
    site.keep(i, supertrendDir[i]);
    if (!(pivots.length > idx2))
      return;
    const y1 = pivots[idx1];
    const y2 = pivots[idx2];
    const x1 = pivotBars[idx1];
    const x2 = pivotBars[idx2];
    const pDir = pivotDirs[idx1];
    const oDir = oPivotDirs[idx1];
    const sDir = site.at(x1);
    const [divergence, id] = getDivergence(pDir, oDir, sDir);
    const [, sentimentColor] = getSentiment(divergence, getBias(pDir, oDir));
    const zline = line.new(x1, y1, x2, y2, "bar_index", "none", cfg.pZigzagColor, "solid", 1);
    const zlabel = label.new(x1, y1, id, "bar_index", "price", sentimentColor, pDir > 0 ? "label_down" : "label_up", BLACK, "small");
    if (zigzagLines.length >= 1) {
      const lastLine = zigzagLines[0];
      if (x2 === line.get_x2(lastLine) && eq(y2, line.get_y2(lastLine))) {
        line.delete(zigzagLines.shift());
        label.delete(zigzagLabels.shift());
      }
    }
    if (hidden(divergence))
      label.delete(zlabel);
    zigzagLines.unshift(zline);
    zigzagLabels.unshift(zlabel);
    if (zigzagLines.length > 500) {
      line.delete(zigzagLines.pop());
      label.delete(zigzagLabels.pop());
    }
  };
  const tickerid = tickeridOf(chart);
  const alertCalls = [];
  let prevLastPivotBar = NaN;
  const plotValues = new Array(n);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const tail = pivots.length > 1 + H ? pivots.slice(1, 1 + H) : [];
    const highest = tail.length ? Math.max(...tail) : NaN;
    const lowest = tail.length ? Math.min(...tail) : NaN;
    const atrDiff = atr[i] * cfg.atrMult;
    let newBuyStop = lowest - atrDiff;
    let newSellStop = highest + atrDiff;
    const prevClose = i > 0 ? close[i - 1] : NaN;
    const newDir = stDir > 0 && lt(prevClose, buyStop) ? -1 : stDir < 0 && gt(prevClose, sellStop) ? 1 : stDir;
    newBuyStop = newDir > 0 ? pmax(isNaN(buyStop) ? newBuyStop : buyStop, newBuyStop) : newBuyStop;
    newSellStop = newDir < 0 ? pmin(isNaN(sellStop) ? newSellStop : sellStop, newSellStop) : newSellStop;
    stDir = newDir;
    buyStop = newBuyStop;
    sellStop = newSellStop;
    supertrendDir[i] = newDir;
    plotValues[i] = newDir > 0 ? newBuyStop : newSellStop;
    const phigh = hb[i] === 0 ? highSrc[i] : NaN;
    const plow = lb[i] === 0 ? lowSrc[i] : NaN;
    let pDir = 1;
    let newZG = false;
    const doubleZG = truthy(phigh) && truthy(plow);
    if (pivots.length >= 1) {
      pDir = pivotDirs[0];
      pDir = pDir % 2 === 0 ? pDir / 2 : pDir;
    }
    if ((pDir === 1 && truthy(phigh) || pDir === -1 && truthy(plow)) && pivots.length >= 1) {
      const pivot = pivots.shift();
      const pivotbar = pivotBars.shift();
      const pivotdir = pivotDirs.shift();
      let otherVal = oPivots.shift();
      oPivotDirs.shift();
      let value = pDir === 1 ? phigh : plow;
      let bar = i;
      const useNewValues = gt(value * pivotdir, pivot * pivotdir);
      value = useNewValues ? value : pivot;
      bar = useNewValues ? bar : pivotbar;
      otherVal = useNewValues ? osc[i] : otherVal;
      newZG = newZG || useNewValues;
      site1.keep(i, otherVal);
      addNewPivot(value, site1.at(bar), bar, pDir);
    }
    if (pDir === 1 && truthy(plow) || pDir === -1 && truthy(phigh)) {
      const value = pDir === 1 ? plow : phigh;
      const dir = pDir === 1 ? -1 : 1;
      newZG = true;
      addNewPivot(value, osc[i], i, dir);
    }
    if (newZG) {
      if (doubleZG)
        drawLine(i, drawSites[0], startIndex + 1, startIndex + 2);
      if (pivots.length >= startIndex + 2)
        drawLine(i, drawSites[1], startIndex, startIndex + 1);
    }
    if (pivotBars.length > startIndex) {
      const lastPivotBar = pivotBars[startIndex];
      const lPivotDir = pivotDirs[startIndex];
      const lOscillatorDir = oPivotDirs[startIndex];
      const sDir = supertrendDir[lastPivotBar];
      const [divergence] = getDivergence(lPivotDir, lOscillatorDir, sDir);
      const bias = getBias(lPivotDir, lOscillatorDir);
      const isAlertBar = i === lastPivotBar && startIndex === 0 || startIndex === 1 && !isNaN(prevLastPivotBar) && lastPivotBar !== prevLastPivotBar;
      prevLastPivotBar = lastPivotBar;
      if (isAlertBar && (cfg.alertIndeterminate && divergence === 0 || cfg.alertContinuation && divergence === 1 || cfg.alertDivergence && divergence === -1 || cfg.alertHiddenDivergence && divergence === -2)) {
        const sentimentText = divergence === 1 ? bias === 1 ? "Bullish Continuation" : "Bearish Continuation" : divergence === -1 ? bias === 1 ? "Bullish Divergence" : "Bearish Divergence" : divergence === -2 ? bias === 1 ? "Bullish Hidden Divergence" : "Bearish Hidden Divergence" : "Indeterminate";
        alertCalls.push({ time: bars[i].time, message: "Sentiment alert on " + tickerid + " :: " + sentimentText, freq: "once_per_bar" });
      }
    }
  }
  if (n > 0 && cfg.showStatTable) {
    const ts = cfg.textSize;
    const stats = table.new("top_right", 5, cfg.maxArraySize + startIndex + 2, void 0, void 0, void 0, void 0, 1);
    const header = ["Bar Time", "Price", "Oscillator", "Trend", "Sentiment"];
    header.forEach((t, c) => table.cell(stats, c, 0, t, void 0, void 0, WHITE, void 0, void 0, ts, BLACK));
    const tz = timezoneOf(chart);
    const tf = chartTimeframe(bars, chart);
    const intraday = tf !== "" && timeframe.info(tf).isintraday;
    const msUnit = bars[0].time >= 1e12 ? 1 : 1e3;
    const size = pivotDirs.length;
    if (size > 0) {
      const to = size - 1;
      const step = startIndex <= to ? 1 : -1;
      for (let k = startIndex; step > 0 ? k <= to : k >= to; k += step) {
        if (k >= size)
          throw new Error(`Index ${k} is out of bounds. Array size is ${size}.`);
        const pBar = pivotBars[k];
        const pDir = pivotDirs[k];
        const oDir = oPivotDirs[k];
        const sDir = supertrendDir[pBar];
        const [divergence] = getDivergence(pDir, oDir, sDir);
        const [sentiment, sentimentColor] = getSentiment(divergence, getBias(pDir, oDir));
        if (hidden(divergence))
          continue;
        const t = bars[pBar].time * msUnit;
        const two = (v) => str.tostring(v, "00");
        const barTimeString = `${str.tostring(time.year(t, tz), "0000")}/${two(time.month(t, tz))}/${two(time.dayofmonth(t, tz))}` + (intraday ? `-${two(time.hour(t, tz))}:${two(time.minute(t, tz))}:${two(time.second(t, tz))}` : "");
        const row = k + 1 - startIndex;
        const cell = (c, text, bg) => table.cell(stats, c, row, text, void 0, void 0, BLACK, void 0, void 0, ts, bg);
        cell(0, barTimeString, cellColorByDirection(pDir));
        cell(1, labelByDirection(pDir), cellColorByDirection(pDir));
        cell(2, labelByDirection(oDir), cellColorByDirection(oDir));
        cell(3, sDir > 0 ? "\u21D1" : "\u21D3", sDir > 0 ? GREEN : RED);
        cell(4, sentiment, sentimentColor);
      }
    }
  }
  setDrawingBar(null);
  const plot0 = bars.map((b, i) => ({
    time: b.time,
    value: Number.isFinite(plotValues[i]) ? plotValues[i] : NaN,
    color: supertrendDir[i] > 0 ? LIME : ORANGE
  }));
  const barColors = cfg.colorCandles ? bars.map((b, i) => ({ time: b.time, color: supertrendDir[i] > 0 ? LIME : ORANGE })) : [];
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    barColors,
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    tables: out.tables ?? [],
    alertCalls
  };
}
var hasAlertFunction = true;
var ZigzagTrendDivergenceDetector = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  ZigzagTrendDivergenceDetector,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
