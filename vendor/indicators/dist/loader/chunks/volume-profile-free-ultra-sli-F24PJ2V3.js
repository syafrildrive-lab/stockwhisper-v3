import {
  nowOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-profile-free-ultra-sli.ts
import {
  ta,
  Series,
  color,
  barInterval,
  barTime,
  getSourceSeries,
  time as pineTime
} from "oakscriptjs";
var defaultInputs = {
  showLevels: true,
  showLines: true,
  showZero: true,
  showPoc: true,
  showPoc2: true,
  showVa: true,
  showCover: true,
  dimNvaZones: false,
  flipLevels: false,
  highlightBackground: false,
  adjustWidth: false,
  buySellMode: false,
  buySellSliMode: false,
  showMaxVolSli: false,
  maxVolSliSrc: "close",
  maxVolSliExt: 0,
  numLevels: 100,
  maxLevel: 1e3,
  minLevel: 0,
  spacing: 10,
  range: 1e3,
  startBar: 0,
  levelsMode: "va",
  volumeType: "total",
  vpSrc: "close",
  vwapSrc: "hlc3",
  vwapLen: 100,
  stddev: 2,
  vaPercent: 70,
  anchor: "cur bar",
  zeroOffset: 80,
  adjZeroOffset: 0,
  coverOffset: 0,
  pocOffset: -40,
  vaOffset: -40,
  levelShift: 50,
  lineWidth: 12,
  widthMultiplier: 200,
  maxDeviation: 2,
  zeroWidth: 2,
  coverExtHeight: 2,
  levelTransp: 40,
  linesTransp: 40,
  nvaTransp: 20,
  linesCol: "",
  pocCol: "",
  poc2Col: "",
  vaHighCol: "",
  vaLowCol: "",
  vwapCol: "",
  vwapHighCol: "",
  vwapLowCol: ""
};
var SOURCE_OPTIONS = ["open", "high", "low", "close", "hl2", "hlc3", "ohlc4"];
var COLOR_OPTIONS = [
  "",
  "black",
  "silver",
  "gray",
  "white",
  "maroon",
  "red",
  "purple",
  "fuchsia",
  "green",
  "lime",
  "olive",
  "yellow",
  "navy",
  "blue",
  "teal",
  "aqua",
  "orange"
];
var inputConfig = [
  { id: "showLevels", type: "bool", title: "Show Plot Levels", defval: true },
  { id: "showLines", type: "bool", title: "Show Alternate Levels", defval: true },
  { id: "showZero", type: "bool", title: "Show Zero Line", defval: true },
  { id: "showPoc", type: "bool", title: "Show POC Level", defval: true },
  { id: "showPoc2", type: "bool", title: "Show Developing POC/VWAP Level", defval: true },
  { id: "showVa", type: "bool", title: "Show Value Area/VWAP High/Low Levels", defval: true },
  { id: "showCover", type: "bool", title: "Show Side Cover", defval: true },
  { id: "dimNvaZones", type: "bool", title: "Dim Non Value Area Zones", defval: false },
  { id: "flipLevels", type: "bool", title: "Flip Levels Horizontally", defval: false },
  { id: "highlightBackground", type: "bool", title: "Highlight Range Background", defval: false },
  { id: "adjustWidth", type: "bool", title: "Adjust Level Width for Log Scale", defval: false },
  { id: "buySellMode", type: "bool", title: "Horizontal Buy/Sell Mode (Num Levels/2)", defval: false },
  { id: "buySellSliMode", type: "bool", title: "Horizontal Buy/Sell SLI Mode (Master/Slave)", defval: false },
  { id: "showMaxVolSli", type: "bool", title: "Vertical Max Volume SLI Mode (Master Only)", defval: false },
  { id: "maxVolSliSrc", type: "source", title: "Auto Ext Max Volume Override (Vertical SLI Mode Slave Only, Close - Disabled)", defval: "close" },
  { id: "maxVolSliExt", type: "float", title: "Manual Ext Max Volume Override (Vertical SLI Mode Slave Only, 0 - Disabled)", defval: 0, min: 0 },
  { id: "numLevels", type: "int", title: "Num Levels [0..100]", defval: 100, min: 0, max: 100 },
  { id: "maxLevel", type: "float", title: "Max Price Level", defval: 1e3, min: 0 },
  { id: "minLevel", type: "float", title: "Min Price Level", defval: 0, min: 0 },
  { id: "spacing", type: "float", title: "Vertical Spacing", defval: 10, min: 0 },
  { id: "range", type: "int", title: "VP Range Length (0 - All History)", defval: 1e3, min: 0 },
  { id: "startBar", type: "int", title: "VP Range Start Bar (0-Based)", defval: 0, min: 0 },
  { id: "levelsMode", type: "string", title: "Value Area/VWAP Mode", defval: "va", options: ["va", "vwap"] },
  { id: "volumeType", type: "string", title: "Volume Type Buy/Sell/Total", defval: "total", options: ["buy", "sell", "total"] },
  { id: "vpSrc", type: "string", title: "Volume Profile Source", defval: "close", options: SOURCE_OPTIONS },
  { id: "vwapSrc", type: "string", title: "VWAP Source", defval: "hlc3", options: SOURCE_OPTIONS },
  { id: "vwapLen", type: "int", title: "VWAP Length", defval: 100, min: 1 },
  { id: "stddev", type: "float", title: "VWAP Standard Deviation", defval: 2, min: 0.1 },
  { id: "vaPercent", type: "float", title: "Value Area % Of Total Volume", defval: 70, min: 0, max: 100 },
  { id: "anchor", type: "string", title: "Zero Line Anchor Point", defval: "cur bar", options: ["cur bar", "range start", "range end"] },
  { id: "zeroOffset", type: "int", title: "Zero Line Offset", defval: 80 },
  { id: "adjZeroOffset", type: "int", title: "Zero Line Offset Adjustment (Depending on Scale)", defval: 0 },
  { id: "coverOffset", type: "int", title: "Cover Offset (Relative to Zero Line)", defval: 0 },
  { id: "pocOffset", type: "int", title: "POC Line Offset (Relative to Zero Line)", defval: -40 },
  { id: "vaOffset", type: "int", title: "VA High/Low Lines Offset (Relative to Zero Line)", defval: -40 },
  { id: "levelShift", type: "float", title: "Level Vertical Shift % (50% - middle)", defval: 50, min: 0, max: 100 },
  { id: "lineWidth", type: "int", title: "Level Width", defval: 12 },
  { id: "widthMultiplier", type: "float", title: "Level Width Multiplier (Log Scale)", defval: 200, min: 0 },
  { id: "maxDeviation", type: "float", title: "Max Level Width Deviation (Log Scale)", defval: 2, min: 0 },
  { id: "zeroWidth", type: "int", title: "Zero Line Width", defval: 2 },
  { id: "coverExtHeight", type: "int", title: "Extend Cover by N Levels Up/Down/Right", defval: 2 },
  { id: "levelTransp", type: "int", title: "Plot Level Transparency [0..100]", defval: 40, min: 0, max: 100 },
  // Pine options = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
  { id: "linesTransp", type: "int", title: "Alternate Level Transparency [0..100], step 10", defval: 40, min: 0, max: 100, step: 10 },
  { id: "nvaTransp", type: "int", title: "Non Value Area Level Transparency [0..100], step 10", defval: 20, min: 0, max: 100, step: 10 },
  { id: "linesCol", type: "string", title: "Alternate Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "pocCol", type: "string", title: "POC Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "poc2Col", type: "string", title: "Developing POC Color", defval: "", options: COLOR_OPTIONS },
  { id: "vaHighCol", type: "string", title: "VA High Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "vaLowCol", type: "string", title: "VA Low Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "vwapCol", type: "string", title: "VWAP Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "vwapHighCol", type: "string", title: "VWAP High Level Color", defval: "", options: COLOR_OPTIONS },
  { id: "vwapLowCol", type: "string", title: "VWAP Low Level Color", defval: "", options: COLOR_OPTIONS }
];
var NAMED = {
  aqua: "#00BCD4",
  black: "#363A45",
  blue: "#2196F3",
  fuchsia: "#E040FB",
  gray: "#787B86",
  green: "#4CAF50",
  lime: "#00E676",
  maroon: "#880E4F",
  navy: "#311B92",
  olive: "#808000",
  orange: "#FF9800",
  purple: "#9C27B0",
  red: "#FF5252",
  silver: "#B2B5BE",
  teal: "#00897B",
  white: "#FFFFFF",
  yellow: "#FFEB3B"
};
var LEVEL_COLOR = "#0D68AF";
var TOTAL_COLOR = String(color.new(LEVEL_COLOR, 40));
var LENGTH = 100;
var EXT_LENGTH = 50;
var COVER_LENGTH = LENGTH + EXT_LENGTH;
var PLOT_LEVELS = 50;
var MAX_LEVELS = 100;
var POC_TEXT = "_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _";
var TEXT_UNDER = "_".repeat(92);
var TEXT_UPPER = "\u203E".repeat(92);
var LINE_BLOCK = `.${"\n".repeat(26)}.`;
var plotConfig = [
  ...Array.from({ length: PLOT_LEVELS }, (_, j) => ({
    id: `plot${j}`,
    title: `Volume ${j + 1}`,
    color: String(color.new(LEVEL_COLOR, 40)),
    lineWidth: 12,
    style: "line"
  })),
  { id: "plot50", title: "Side Cover", color: NAMED.white, lineWidth: 1, style: "area", histbase: -20 },
  { id: "plot51", title: "Zero Line", color: NAMED.black, lineWidth: 2, style: "histogram", histbase: 0 },
  { id: "plot52", title: "Max Volume For Vertical SLI Mode", color: NAMED.red, lineWidth: 1 }
];
var metadata = {
  title: "Volume Profile Free Ultra SLI by RRB",
  shortTitle: "VolumeProfileFree_Ultra_RRB",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var isNa = (v) => !Number.isFinite(v);
function tradingDayOf(timeSec, chart) {
  const tMs = timeSec * 1e3;
  const tz = chart.timezone ?? "Etc/UTC";
  const local = Date.UTC(
    pineTime.year(tMs, tz),
    pineTime.month(tMs, tz) - 1,
    pineTime.dayofmonth(tMs, tz),
    pineTime.hour(tMs, tz),
    pineTime.minute(tMs, tz)
  );
  const session = typeof chart.session === "string" ? chart.session : chart.session?.session ?? "";
  const m = /^([0-9]{2})([0-9]{2})-/.exec(session);
  const startMs = m ? (Number(m[1]) * 60 + Number(m[2])) * 6e4 : 0;
  return Math.floor((local - startMs) / 864e5);
}
function barMinutes(intervalSeconds) {
  const DAY = 86400;
  if (intervalSeconds < 60)
    return intervalSeconds;
  if (intervalSeconds < DAY)
    return intervalSeconds / 60;
  const days = Math.round(intervalSeconds / DAY);
  if (days >= 28 && days % 7 !== 0)
    return Math.max(1, Math.round(days / 30)) * 30 * 24 * 60;
  return days * 24 * 60;
}
function priceOf(b, src) {
  switch (src) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "close":
      return b.close;
    case "hl2":
      return (b.high + b.low) / 2;
    case "hlc3":
      return (b.high + b.low + b.close) / 3;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    default:
      return NaN;
  }
}
function colorTr(name, transp) {
  const base = name === "buy" ? NAMED.green : name === "sell" ? NAMED.red : name === "total" ? TOTAL_COLOR : NAMED[name];
  if (base === void 0)
    return void 0;
  return transp >= 0 && transp <= 100 && transp % 10 === 0 ? String(color.new(base, transp)) : base;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const interval = barInterval(bars);
  const intradayVwap = cfg.levelsMode === "vwap" && interval > 0 && interval < 86400;
  if (intradayVwap && chart?.timezone === void 0) {
    throw new Error(
      'Volume Profile Free Ultra SLI: the "vwap" mode supports daily and higher timeframes only: on intraday bars the VWAP resets on each trading day, which needs the exchange time zone and session.'
    );
  }
  const halfLevels = cfg.numLevels <= 50 ? cfg.numLevels : Math.floor(cfg.numLevels / 2);
  const numLevels = cfg.buySellMode ? halfLevels : cfg.numLevels;
  const bsm = cfg.buySellMode;
  const volumeType = cfg.volumeType;
  const timenow = nowOf(chart);
  const barRange = 1e3 * 60 * barMinutes(interval);
  const lastTime = cfg.startBar * barRange;
  const ph = cfg.maxLevel;
  const pl = cfg.minLevel;
  const h = numLevels > 0 ? (ph - pl) / numLevels : 0;
  const validLevels = numLevels > 0 && le(cfg.minLevel, cfg.maxLevel);
  const buyVol = new Array(MAX_LEVELS + 1).fill(0);
  const sellVol = new Array(MAX_LEVELS + 1).fill(0);
  const bgColors = [];
  const bgColor = String(color.new(NAMED.aqua, 80));
  let isAfterStart = false;
  let prevInRange = false;
  let rangeStartBar = -1;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const timeRange = timenow - b.time * 1e3;
    const firstTime = (cfg.range === 0 ? i : cfg.startBar + cfg.range) * barRange;
    isAfterStart = timeRange <= firstTime || cfg.range === 0;
    const isInRange = isAfterStart && timeRange > lastTime;
    if (isInRange && !prevInRange)
      rangeStartBar = i;
    prevInRange = isInRange;
    if (cfg.highlightBackground && isInRange)
      bgColors.push({ time: b.time, color: bgColor });
    if (isInRange && validLevels) {
      const price = priceOf(b, cfg.vpSrc);
      const validPrice = (eq(cfg.minLevel, 0) || gt(cfg.minLevel, 0) && le(cfg.minLevel, price)) && (eq(cfg.maxLevel, 0) || gt(cfg.maxLevel, 0) && le(price, cfg.maxLevel));
      if (validPrice) {
        const k = Math.floor((price - pl) / h) + 1;
        if (!isNa(k) && k >= 1 && k <= MAX_LEVELS) {
          const volume = b.volume ?? NaN;
          if (ge(Math.sign(b.close - b.open), 0))
            buyVol[k] += volume;
          else if (lt(Math.sign(b.close - b.open), 0))
            sellVol[k] += volume;
        }
      }
    }
  }
  const empty = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: Object.fromEntries(plotConfig.map((p) => [p.id, []])),
    markers: [],
    bgColors,
    lines: []
  });
  if (n === 0)
    return empty();
  const lastBar = bars[last];
  const vol = (arr, g) => g >= 1 && g <= MAX_LEVELS ? arr[g] : 0;
  const sliSrc = cfg.maxVolSliSrc === "close" ? lastBar.close : getSourceSeries(bars, cfg.maxVolSliSrc).toArray()[last] ?? NaN;
  const sliSrcOn = !Number.isNaN(sliSrc) && !Number.isNaN(lastBar.close) && !eq(sliSrc, lastBar.close);
  const maxVolSliMode = gt(cfg.maxVolSliExt, 0) || sliSrcOn;
  let maxVol = gt(cfg.maxVolSliExt, 0) ? cfg.maxVolSliExt : sliSrcOn ? sliSrc : 0;
  let maxVol2 = 0;
  let totalVol = 0;
  let pocIndex = 0;
  let poc2Index = 0;
  let pocLevel = 0;
  let poc2Level = 0;
  const shift = cfg.levelShift / 100 * h;
  if (isAfterStart && !maxVolSliMode) {
    const all = volumeType === "total" || cfg.buySellSliMode || bsm;
    const a = all ? 1 : volumeType === "buy" ? 1 : 0;
    const b = all ? 1 : volumeType === "sell" ? 1 : 0;
    const step = numLevels >= 1 ? 1 : -1;
    for (let i = 1; step > 0 ? i <= numLevels : i >= numLevels; i += step) {
      const v = a * vol(buyVol, i) + b * vol(sellVol, i);
      totalVol += v;
      if (lt(maxVol2, v)) {
        if (lt(maxVol, v)) {
          maxVol2 = maxVol;
          poc2Index = pocIndex;
          maxVol = v;
          pocIndex = i;
        } else {
          maxVol2 = v;
          poc2Index = i;
        }
      }
    }
    pocLevel = pl + (pocIndex - 1) * h + shift;
    poc2Level = poc2Index > 0 ? pl + (poc2Index - 1) * h + shift : 0;
  }
  const vaLimit = totalVol * cfg.vaPercent / 100;
  const midIndex = Math.trunc(numLevels / 2);
  let vaVol = maxVol;
  let vaHigh = pocIndex;
  let vaLow = pocIndex;
  let vaHighLevel = 0;
  let vaLowLevel = 0;
  if (isAfterStart && !maxVolSliMode && gt(vaVol, 0)) {
    const step = numLevels >= 1 ? 1 : -1;
    for (let i = 1; step > 0 ? i <= numLevels : i >= numLevels; i += step) {
      const aboveVol = vol(buyVol, vaHigh + 1) + vol(sellVol, vaHigh + 1) + vol(buyVol, vaHigh + 2) + vol(sellVol, vaHigh + 2);
      const belowVol = vol(buyVol, vaLow - 1) + vol(sellVol, vaLow - 1) + vol(buyVol, vaLow - 2) + vol(sellVol, vaLow - 2);
      if (vaHigh <= numLevels) {
        if (gt(aboveVol, belowVol) || eq(aboveVol, belowVol) && Math.abs(vaHigh + 2 - midIndex) <= Math.abs(vaLow - 2 - midIndex)) {
          vaHigh += 2;
          vaVol += aboveVol;
        }
      }
      if (vaLow > 0) {
        if (lt(aboveVol, belowVol) || eq(aboveVol, belowVol) && Math.abs(vaHigh + 2 - midIndex) > Math.abs(vaLow - 2 - midIndex)) {
          vaLow -= 2;
          vaVol += belowVol;
        }
      }
      if (ge(vaVol, vaLimit) || vaLow <= 0 && vaHigh > numLevels)
        break;
    }
    vaHigh = vaHigh > numLevels ? numLevels : vaHigh;
    vaLow = vaLow <= 0 ? 1 : vaLow;
    vaHighLevel = pl + vaHigh * h - cfg.spacing;
    vaLowLevel = pl + (vaLow - 1) * h - cfg.spacing;
  }
  if (cfg.levelsMode === "vwap") {
    const src = bars.map((b) => priceOf(b, cfg.vwapSrc));
    let pv = 0;
    let vol2 = 0;
    const day = intradayVwap && chart ? tradingDayOf(lastBar.time, chart) : NaN;
    for (let k = last; k >= 0; k--) {
      const v = bars[k].volume ?? NaN;
      pv += src[k] * v;
      vol2 += v;
      if (!(intradayVwap && chart) || k === 0 || tradingDayOf(bars[k - 1].time, chart) !== day)
        break;
    }
    const vwapLevel = pv / vol2;
    const sd = ta.stdev(Series.fromArray(bars, src), cfg.vwapLen).toArray()[last] ?? NaN;
    const vwapStdev = sd * cfg.stddev;
    poc2Level = vwapLevel;
    vaHighLevel = vwapLevel + vwapStdev;
    vaLowLevel = vwapLevel - vwapStdev;
  }
  const getLen = (index, bv, sv) => {
    let a = volumeType === "buy" ? 1 : volumeType === "sell" ? cfg.buySellSliMode ? 1 : 0 : volumeType === "total" ? 1 : 0;
    let b = volumeType === "buy" ? 0 : volumeType === "sell" ? 1 : volumeType === "total" ? 1 : 0;
    if (bsm) {
      if (index <= numLevels) {
        a = 1;
        b = volumeType === "sell" ? 0 : 1;
      }
      if (index > numLevels) {
        a = 1;
        b = volumeType === "sell" ? 1 : 0;
      }
    }
    const res = a * bv + b * sv;
    return gt(maxVol, 0) ? Math.round(res / maxVol * LENGTH) : 0;
  };
  const len = new Array(MAX_LEVELS + 1).fill(0);
  for (let j = 1; j <= MAX_LEVELS; j++) {
    const g = j > PLOT_LEVELS && bsm ? j - PLOT_LEVELS : j;
    len[j] = getLen(j, buyVol[g], sellVol[g]);
  }
  const getLevel = (index) => !bsm || index <= PLOT_LEVELS ? pl + (index - 1) * h + shift : pl + (index - 51) * h + shift;
  const level51 = pl + 50 * h + shift;
  const dir = cfg.flipLevels ? 1 : -1;
  const rangeStartBars = rangeStartBar >= 0 ? last - rangeStartBar : NaN;
  const rangeBars = cfg.range === 0 ? last : cfg.range;
  const firstBarOffset = cfg.range === 0 ? last : rangeStartBars;
  const lastBarOffset = rangeStartBars >= rangeBars ? rangeStartBars - rangeBars + 1 : 0;
  const rangeOffset = cfg.anchor === "cur bar" ? 0 : cfg.anchor === "range start" ? lastBarOffset : firstBarOffset;
  const zOffset = cfg.zeroOffset - rangeOffset;
  const lOffset = dir === 1 ? zOffset - 1 : zOffset + LENGTH;
  const adjZOffset = zOffset - dir * cfg.adjZeroOffset;
  const cOffset = (dir === 1 ? zOffset : zOffset + COVER_LENGTH - 1) - dir * cfg.coverOffset;
  const pocOffset = zOffset - dir * cfg.pocOffset;
  const vaOffset = zOffset - dir * cfg.vaOffset;
  const getOffset = (l) => lOffset + dir * l;
  const w = cfg.adjustWidth ? cfg.lineWidth * cfg.widthMultiplier : cfg.lineWidth;
  const widthRatio = (l1, l2) => cfg.adjustWidth ? Math.abs(Math.floor((1 - Math.abs(Math.log10(l1) / Math.log10(l2))) * w)) : Math.floor(w);
  const getWidth = (index) => {
    const width1 = widthRatio(getLevel(index), getLevel(index + 1));
    const width2 = Math.floor(widthRatio(getLevel(index + 1), getLevel(index + 2)) * cfg.maxDeviation);
    const adjWidth1 = !isNa(width1) ? width1 : width2;
    let adjWidth2 = 0;
    if (index > 50) {
      const l1b = index - 50;
      const level1b = getLevel(l1b);
      let level2b = getLevel(l1b + 1);
      const level3b = getLevel(l1b + 2);
      if (bsm && index === 100)
        level2b = level51;
      const width3 = widthRatio(level1b, level2b);
      const width4 = Math.floor(widthRatio(level2b, level3b) * cfg.maxDeviation);
      adjWidth2 = !isNa(width3) ? width3 : width4;
    }
    return !bsm ? adjWidth1 : adjWidth2;
  };
  const barStep = interval;
  const shown = (value, plotOffset, showLast, col) => {
    const pts = [];
    if (Number.isNaN(value))
      return pts;
    const offset = isNa(plotOffset) ? 0 : plotOffset;
    for (let i = Math.max(0, n - showLast); i < n; i++) {
      if (i + offset < 0)
        continue;
      const time = barTime(bars, i + offset, barStep);
      pts.push(col === void 0 ? { time, value } : { time, value, color: col });
    }
    return pts;
  };
  const plots = {};
  const levelColor = String(color.new(LEVEL_COLOR, cfg.levelTransp));
  for (let j = 1; j <= PLOT_LEVELS; j++) {
    const value = cfg.showLevels && numLevels >= j ? pl + (j - 1) * h + shift : NaN;
    plots[`plot${j - 1}`] = shown(value, getOffset(len[j]), LENGTH, levelColor);
  }
  const cHeight = h * cfg.coverExtHeight;
  plots.plot50 = shown(cfg.showCover ? ph + cHeight : NaN, cOffset, COVER_LENGTH);
  plots.plot51 = shown(cfg.showZero ? ph : NaN, adjZOffset, 1);
  plots.plot52 = shown(cfg.showMaxVolSli ? maxVol : NaN, 0, 1);
  const markers = [];
  const named = (name, def) => NAMED[name] ?? def;
  const shape = (on, price, shapeOffset, marker) => {
    const offset = isNa(shapeOffset) ? 0 : shapeOffset;
    if (!on || Number.isNaN(price) || last + offset < 0)
      return;
    markers.push({ time: barTime(bars, last + offset, barStep), price, size: "auto", ...marker });
  };
  let poc2Col = named(cfg.poc2Col, NAMED.silver);
  let vaHighCol = named(cfg.vaHighCol, NAMED.red);
  let vaLowCol = named(cfg.vaLowCol, NAMED.green);
  if (cfg.levelsMode === "vwap") {
    poc2Col = named(cfg.vwapCol, NAMED.orange);
    vaHighCol = named(cfg.vwapHighCol, NAMED.fuchsia);
    vaLowCol = named(cfg.vwapLowCol, NAMED.lime);
  }
  shape(cfg.showPoc && gt(pocLevel, 0), pocLevel, pocOffset, {
    id: "shape0",
    position: "atPriceMiddle",
    shape: "circle",
    color: NAMED.black,
    text: POC_TEXT,
    textColor: named(cfg.pocCol, NAMED.black)
  });
  shape(cfg.showPoc2 && gt(poc2Level, 0), poc2Level, pocOffset, {
    id: "shape1",
    position: "atPriceMiddle",
    shape: "circle",
    color: NAMED.silver,
    text: POC_TEXT,
    textColor: poc2Col
  });
  const zoneColor = String(color.new(NAMED.white, cfg.nvaTransp));
  shape(cfg.showVa && cfg.dimNvaZones && gt(vaHighLevel, 0), vaHighLevel + cfg.spacing, vaOffset, {
    id: "shape2",
    position: "atPriceTop",
    shape: "labelDown",
    color: zoneColor,
    text: LINE_BLOCK + TEXT_UNDER,
    textColor: zoneColor
  });
  shape(cfg.showVa && cfg.dimNvaZones && gt(vaLowLevel, 0), vaLowLevel + cfg.spacing, vaOffset, {
    id: "shape3",
    position: "atPriceBottom",
    shape: "labelUp",
    color: zoneColor,
    text: TEXT_UPPER + LINE_BLOCK,
    textColor: zoneColor
  });
  shape(cfg.showVa && gt(vaHighLevel, 0), vaHighLevel, vaOffset, {
    id: "shape4",
    position: "atPriceMiddle",
    shape: "circle",
    color: NAMED.red,
    text: TEXT_UNDER,
    textColor: vaHighCol
  });
  shape(cfg.showVa && gt(vaLowLevel, 0), vaLowLevel, vaOffset, {
    id: "shape5",
    position: "atPriceMiddle",
    shape: "circle",
    color: NAMED.green,
    text: TEXT_UNDER,
    textColor: vaLowCol
  });
  const lines = [];
  if (cfg.showLines) {
    const nvaT = 100 - cfg.nvaTransp;
    let linesCol;
    let linesDimCol;
    if (cfg.linesCol === "") {
      const name = bsm ? volumeType === "buy" ? "buy" : "sell" : "total";
      linesCol = colorTr(name, cfg.linesTransp);
      linesDimCol = colorTr(name, nvaT);
    } else {
      linesCol = colorTr(cfg.linesCol, cfg.linesTransp);
      linesDimCol = colorTr(cfg.linesCol, nvaT);
    }
    const mOffset = dir === 1 ? 1 : -LENGTH;
    const timeMs = lastBar.time * 1e3;
    for (let index = PLOT_LEVELS + 1; index <= MAX_LEVELS; index++) {
      const level = getLevel(index);
      const width = getWidth(index);
      const x1Offset = mOffset + getOffset(len[index]);
      let x2Offset = zOffset;
      if (bsm && (volumeType === "total" || volumeType === "sell"))
        x2Offset = mOffset + getOffset(len[index - PLOT_LEVELS]);
      if (isNa(x1Offset) || isNa(x2Offset))
        continue;
      const nvaCond = gt(vaHighLevel, 0) && ge(level, vaHighLevel) || gt(vaLowLevel, 0) && le(level, vaLowLevel);
      const col = cfg.showVa && cfg.dimNvaZones && nvaCond ? linesDimCol : linesCol;
      const line = {
        time1: (timeMs + x1Offset * barRange) / 1e3,
        price1: level,
        time2: (timeMs + x2Offset * barRange) / 1e3,
        price2: level,
        color: col ?? "transparent",
        style: "solid"
      };
      if (!isNa(width))
        line.width = width;
      lines.push(line);
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    bgColors,
    lines
  };
}
var VolumeProfileFreeUltraSli = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeProfileFreeUltraSli,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
