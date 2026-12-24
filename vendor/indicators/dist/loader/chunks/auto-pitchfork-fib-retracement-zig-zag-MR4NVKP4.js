import {
  mintickOf,
  nowOf,
  tickerOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/auto-pitchfork-fib-retracement-zig-zag.ts
import { ta, str, math, color, timeframe, time as pineTime } from "oakscriptjs";
var PITCH_LEVELS = [
  ["025", false, 0.25, "#ffb74d", 1, "Dashed"],
  ["0382", false, 0.382, "#81c784", 1, "Dotted"],
  ["050", true, 0.5, "#4caf50", 1, "Solid"],
  ["0618", false, 0.618, "#009688", 1, "Dotted"],
  ["075", false, 0.75, "#64b5f6", 1, "Dashed"],
  ["1", true, 1, "#2196f3", 2, "Solid"],
  ["150", false, 1.5, "#9c27b0", 1, "Solid"],
  ["175", false, 1.75, "#e91e63", 1, "Dashed"],
  ["2", false, 2, "#e57373", 2, "Solid"]
];
var FIB_LEVELS = [
  ["0", true, 0, "#787b86", "Level0"],
  ["0236", true, 0.236, "#f44336", "Level0"],
  ["0382", true, 0.382, "#81c784", "Level1"],
  ["05", true, 0.5, "#4caf50", "Level1"],
  ["0618", true, 0.618, "#009688", "Level2"],
  ["065", false, 0.65, "#009688", "Level2"],
  ["0786", true, 0.786, "#64b5f6", "Level3"],
  ["1", true, 1, "#787b86", "Level3"],
  ["1272", false, 1.272, "#81c784", "Level4"],
  ["1414", false, 1.414, "#f44336", "Level4"],
  ["1618", true, 1.618, "#2196f3", "Level5"],
  ["165", false, 1.65, "#2196f3", "Level5"],
  ["2618", false, 2.618, "#f44336", "Level6"],
  ["265", false, 2.65, "#f44336", "Level6"],
  ["3618", false, 3.618, "#9c27b0", "Level7"],
  ["365", false, 3.65, "#9c27b0", "Level7"],
  ["4236", false, 4.236, "#e91e63", "Level8"],
  ["4618", false, 4.618, "#81c784", "Level8"],
  ["Neg0236", false, -0.236, "#f44336", "Level9"],
  ["Neg0382", false, -0.382, "#81c784", "Level9"],
  ["Neg0618", false, -0.618, "#009688", "Level10"],
  ["Neg065", false, -0.65, "#009688", "Level10"]
];
var pitchDefaults = (suffix) => Object.fromEntries(
  PITCH_LEVELS.flatMap(([k, show, value, css, width, style]) => [
    [`pshow${k}${suffix}`, show],
    [`pvalue${k}${suffix}`, value],
    [`pcolor${k}${suffix}`, css],
    [`pwidth${k}${suffix}`, width],
    [`pstyle${k}${suffix}`, style]
  ])
);
var fibDefaults = Object.fromEntries(
  FIB_LEVELS.flatMap(([k, show, value, css]) => [[`show${k}`, show], [`value${k}`, value], [`color${k}`, css]])
);
var defaultInputs = {
  pitch: true,
  pitchType: "Original",
  deviation: 5,
  depth: 34,
  pitchLabels: "Levels (Prices)",
  pitchLabelSize: "Small",
  pitchBackground: 89,
  histPivot: 0,
  pitchExtend: false,
  medianColor: "#f44336",
  medianWidth: 3,
  medianStyle: "Solid",
  ...pitchDefaults(""),
  pitchSecond: false,
  pitchTypeSecond: "Original",
  deviationSecond: 3,
  depthSecond: 13,
  pitchLabelsSecond: "None",
  pitchLabelSizeSecond: "Small",
  pitchBackgroundSecond: 89,
  histPivotSecond: 0,
  pitchExtendSecond: false,
  medianColorSecond: "#f44336",
  medianWidthSecond: 3,
  medianStyleSecond: "Solid",
  ...pitchDefaults("Second"),
  zigZag: false,
  zzColor: "#FF9800",
  zzWidth: 1,
  zzStyle: "Solid",
  zigZagSecond: false,
  zzColorSecond: "#FF9800",
  zzWidthSecond: 1,
  zzStyleSecond: "Solid",
  isFib: true,
  fibTool: "Extentions",
  reverse: false,
  extend: false,
  levels: "Levels",
  levelsP: "Pivot Start",
  levelsF: "Small",
  ...fibDefaults,
  pivot: "Camarilla",
  pivotTimeframe: "Auto",
  weekStart: "Monday",
  srLabel: "Levels (Prices)",
  srLabelPos: "Pivot End",
  srLabelSize: "Small",
  showR: true,
  styleR: "Solid",
  widthR: 2,
  colorR3: "#ff9800",
  colorR4: "#ff9800",
  colorR5: "#ff9800",
  colorR6: "#ff980000",
  showS: true,
  styleS: "Solid",
  widthS: 2,
  colorS3: "#ff9800",
  colorS4: "#ff9800",
  colorS5: "#ff9800",
  colorS6: "#ff980000",
  dispHist: "None"
};
var G_PITCH = "First Pitchfork Settings";
var G_PITCH2 = "Second Pitchfork Settings";
var G_ZZ = "Zig Zag Settings";
var G_FIB = "Fibonacci Retracement/Extension Settings";
var G_PIVOT = "Pivot Points Setup";
var STYLES = ["Dashed", "Dotted", "Solid"];
var LABEL_OPTIONS = ["Levels", "Prices", "Levels (Prices)", "None"];
var TYPES = ["Original", "Schiff", "Modified Schiff", "Inside"];
var SIZES = ["Small", "Normal"];
var FS = "\u2007";
var TIP_THRESHOLD = "Deviation is a multiplier that affects how much the price should deviate from the previous pivot in order for the bar to become a new pivot\n\nDepth affects the minimum number of bars that will be taken into account when building";
var TIP_PITCHFORK = "Pitchfork is a technical indicator for a quick and easy way for traders to identify possible levels of support and resistance\n\nAndrews' Pitchfork (Original) best fit in a Strong Trending Market\nSchiff and Modified Pitchfork better with Correcting or Sideways Market\nModified Pitchfork is almost identical to a Parallel Chanel";
var TIP_PIVOT = "Pivot Points is a technical analysis indicator used to determine the overall trend of the market over different time frames.";
var TIP_TF = "The indicator resolution is set by the input of the Pivot Points TF. If the Pivot Points TF is set to AUTO (the default value), then the increased resolution is determined by the following algorithm:\n - for intraday resolutions up to and including 15 min, DAY (1D) is used\n - for intraday resolutions more than 15 min, WEEK (1W) is used\n - for daily resolutions MONTH is used (1M)\n - for weekly and monthly resolutions, 12-MONTH (12M) is used\n\nps : difference between Session and Daily - Daily will take into account extended hours (if present on the chart) during pivot calculations, whereas Session will assume only regular trading hours. Session is default value for AUTO pivot timeframe";
var pitchInputs = (s, group, typeTitle, deviation, depth, labels) => [
  { id: `pitch${s}`, type: "bool", title: `${s === "" ? "First" : "Second"} Pitchfork Type`, defval: s === "", inline: s === "" ? "PIT" : "PIT2", group, tooltip: TIP_PITCHFORK },
  { id: `pitchType${s}`, type: "string", title: typeTitle, defval: "Original", options: TYPES, inline: s === "" ? "PIT" : "PIT2", group },
  { id: `deviation${s}`, type: "float", title: "Deviation", defval: deviation, min: 0, inline: "Pivots", group, tooltip: TIP_THRESHOLD },
  { id: `depth${s}`, type: "int", title: `${FS.repeat(9)}Depth`, defval: depth, min: 1, inline: "Pivots", group },
  { id: `pitchLabels${s}`, type: "string", title: "Pitchfork Level Labels", defval: labels, options: LABEL_OPTIONS, inline: "pLines", group },
  { id: `pitchLabelSize${s}`, type: "string", title: "", defval: "Small", options: SIZES, inline: "pLines", group },
  { id: `pitchBackground${s}`, type: "int", title: "Background Transparency", defval: 89, min: 0, max: 100, group },
  { id: `histPivot${s}`, type: "int", title: "Historical Pitchforks/Fibonacci Levels", defval: 0, min: 0, group },
  { id: `pitchExtend${s}`, type: "bool", title: "Extend Pitchfork Lines", defval: false, group },
  { id: `medianColor${s}`, type: "color", title: `Median Line ${FS.repeat(8)}`, defval: "#f44336", inline: "PLM", group },
  { id: `medianWidth${s}`, type: "int", title: "", defval: 3, min: 1, inline: "PLM", group },
  { id: `medianStyle${s}`, type: "string", title: "", defval: "Solid", options: STYLES, inline: "PLM", group }
];
var pitchLevelInputs = (s, group) => PITCH_LEVELS.flatMap(([k, show, value, css, width, style]) => {
  const names = { "025": "0_25", "0382": "0_382", "050": "0_50", "0618": "0_618", "075": "0_75", 1: "1", 150: "1_50", 175: "1_75", 2: "2" };
  const inline = `pLevel_${names[k]}${s === "" ? "" : "2"}`;
  return [
    { id: `pshow${k}${s}`, type: "bool", title: "", defval: show, inline, group },
    { id: `pvalue${k}${s}`, type: "float", title: "", defval: value, min: 0, step: 0.1, inline, group },
    { id: `pcolor${k}${s}`, type: "color", title: "", defval: css, inline, group },
    { id: `pwidth${k}${s}`, type: "int", title: "", defval: width, min: 1, inline, group },
    { id: `pstyle${k}${s}`, type: "string", title: "", defval: style, options: STYLES, inline, group }
  ];
});
var inputConfig = [
  ...pitchInputs("", G_PITCH, FS.repeat(14), 5, 34, "Levels (Prices)"),
  ...pitchInputs("Second", G_PITCH2, FS.repeat(13), 3, 13, "None"),
  { id: "zigZag", type: "bool", title: `First Zig Zag${FS.repeat(3)}`, defval: false, inline: "ZZ", group: G_ZZ, tooltip: "Deviation/Depth settings from First Pitchfork" },
  { id: "zzColor", type: "color", title: "", defval: "#FF9800", inline: "ZZ", group: G_ZZ },
  { id: "zzWidth", type: "int", title: "", defval: 1, min: 1, inline: "ZZ", group: G_ZZ },
  { id: "zzStyle", type: "string", title: "", defval: "Solid", options: STYLES, inline: "ZZ", group: G_ZZ },
  { id: "zigZagSecond", type: "bool", title: `Second Zig Zag${FS.repeat(3)}`, defval: false, inline: "ZZ2", group: G_ZZ, tooltip: "Deviation/Depth settings from Second Pitchfork" },
  { id: "zzColorSecond", type: "color", title: "", defval: "#FF9800", inline: "ZZ2", group: G_ZZ },
  { id: "zzWidthSecond", type: "int", title: "", defval: 1, min: 1, inline: "ZZ2", group: G_ZZ },
  { id: "zzStyleSecond", type: "string", title: "", defval: "Solid", options: STYLES, inline: "ZZ2", group: G_ZZ },
  { id: "isFib", type: "bool", title: "Pick a Fibonacci Tool", defval: true, inline: "FIB", group: G_FIB, tooltip: "Deviation/Depth settings from First Pitchfork" },
  { id: "fibTool", type: "string", title: FS.repeat(13), defval: "Extentions", options: ["Retracements", "Extentions"], inline: "FIB", group: G_FIB },
  { id: "reverse", type: "bool", title: `Reverse Levels${FS.repeat(3)}`, defval: false, inline: "fLines", group: G_FIB },
  { id: "extend", type: "bool", title: "Extend Lines", defval: false, inline: "fLines", group: G_FIB },
  { id: "levels", type: "string", title: "Level Labels", defval: "Levels", options: LABEL_OPTIONS, inline: "fLines1", group: G_FIB },
  { id: "levelsP", type: "string", title: "", defval: "Pivot Start", options: ["Last Bar", "Pivot Start"], inline: "fLines1", group: G_FIB },
  { id: "levelsF", type: "string", title: "", defval: "Small", options: SIZES, inline: "fLines1", group: G_FIB },
  { id: "pivot", type: "string", title: "Pick a Pivot", defval: "Camarilla", options: ["Camarilla", "None"], group: G_PIVOT, tooltip: TIP_PIVOT },
  {
    id: "pivotTimeframe",
    type: "string",
    title: "Pivot Points Timeframe",
    defval: "Auto",
    group: G_PIVOT,
    tooltip: TIP_TF,
    options: ["Auto", "15 Min", "1 Hour", "4 Hour", "Session", "Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]
  },
  {
    id: "weekStart",
    type: "string",
    title: "* Start Trading Week from Specific Day",
    defval: "Monday",
    group: G_PIVOT,
    options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    tooltip: "Applicable for Weekly Pivot Points Timeframe only"
  },
  { id: "srLabel", type: "string", title: "Pivot S&R Levels", defval: "Levels (Prices)", options: ["Levels", "Levels (Prices)", "None"], inline: "LBL", group: G_PIVOT },
  { id: "srLabelPos", type: "string", title: "", defval: "Pivot End", options: ["Last Bar", "Pivot End"], inline: "LBL", group: G_PIVOT },
  { id: "srLabelSize", type: "string", title: "", defval: "Small", options: SIZES, inline: "LBL", group: G_PIVOT },
  { id: "showR", type: "bool", title: "Resistance Lines", defval: true, inline: "rLevel11", group: G_PIVOT },
  { id: "styleR", type: "string", title: "", defval: "Solid", options: STYLES, inline: "rLevel11", group: G_PIVOT },
  { id: "widthR", type: "int", title: "", defval: 2, min: 1, inline: "rLevel11", group: G_PIVOT },
  { id: "colorR3", type: "color", title: "R3", defval: "#ff9800", inline: "rLevel13", group: G_PIVOT },
  { id: "colorR4", type: "color", title: "R4", defval: "#ff9800", inline: "rLevel13", group: G_PIVOT },
  { id: "colorR5", type: "color", title: "R5", defval: "#ff9800", inline: "rLevel13", group: G_PIVOT },
  { id: "colorR6", type: "color", title: "R6", defval: "#ff980000", inline: "rLevel13", group: G_PIVOT },
  { id: "showS", type: "bool", title: "Support Lines\u2003", defval: true, inline: "sLevel1", group: G_PIVOT },
  { id: "styleS", type: "string", title: "", defval: "Solid", options: STYLES, inline: "sLevel1", group: G_PIVOT },
  { id: "widthS", type: "int", title: "", defval: 2, min: 1, inline: "sLevel1", group: G_PIVOT },
  { id: "colorS3", type: "color", title: "S3", defval: "#ff9800", inline: "sLevel", group: G_PIVOT },
  { id: "colorS4", type: "color", title: "S4", defval: "#ff9800", inline: "sLevel", group: G_PIVOT },
  { id: "colorS5", type: "color", title: "S5", defval: "#ff9800", inline: "sLevel", group: G_PIVOT },
  { id: "colorS6", type: "color", title: "S6", defval: "#ff980000", inline: "sLevel", group: G_PIVOT },
  { id: "dispHist", type: "string", title: "Show Historical Pivots", defval: "None", options: ["Selected Pivots", "None"], group: G_PIVOT },
  ...pitchLevelInputs("", G_PITCH),
  ...pitchLevelInputs("Second", G_PITCH2),
  ...FIB_LEVELS.flatMap(([k, show, value, css, inline]) => [
    { id: `show${k}`, type: "bool", title: "", defval: show, inline, group: G_FIB },
    { id: `value${k}`, type: k === "0" || k === "1" ? "int" : "float", title: "", defval: value, inline, group: G_FIB },
    { id: `color${k}`, type: "color", title: "", defval: css, inline, group: G_FIB }
  ])
];
var PIVOT_LEVELS = ["R6", "R5", "R4", "R3", "S3", "S4", "S5", "S6"];
var plotConfig = PIVOT_LEVELS.map((name, k) => ({
  id: `plot${k}`,
  title: `Historical ${name}`,
  color: defaultInputs[`color${name}`],
  lineWidth: 2,
  style: "linebr"
}));
var metadata = {
  title: "Auto Pitchfork, Fib Retracement and Zig Zag by DGT",
  shortTitle: "PITCHFORK \u0299\u028F DGT \u263C\u263E",
  overlay: true
};
var MAX_LINES = 500;
var GRAY = "#787B86";
var TEAL = "#00897B";
var CLEAR = "#00000000";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function changeValues() {
  const values = [];
  let prev = NaN;
  return {
    update: (v) => {
      const d = v - prev;
      if (!isNaN(d) && d !== 0)
        values.push(v);
      prev = v;
    },
    get: (occurrence) => values.length > occurrence ? values[values.length - 1 - occurrence] : NaN
  };
}
var lineStyle = (s) => s === "Solid" ? "solid" : s === "Dotted" ? "dotted" : "dashed";
var avg = (a, b) => (a + b) / 2;
var round = (v) => math.round(v);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const mintick = mintickOf(chart);
  const priceText = (v) => str.tostring(v, "mintick", mintick);
  const ms = n > 0 && bars[0].time >= 1e12;
  const atr10 = ta.atr(bars, 10).toArray();
  const zzLines = [];
  let otherLines = 0;
  const lineCreated = (zz) => {
    if (zz)
      zzLines.push(zz);
    else
      otherLines++;
    if (zzLines.length + otherLines > MAX_LINES + 5) {
      let excess = zzLines.length + otherLines - MAX_LINES;
      const kept = zzLines.filter((l) => l.held || excess-- <= 0);
      zzLines.length = 0;
      zzLines.push(...kept);
    }
  };
  const zigzag = (depth, deviation, show, css, width, style) => {
    const half = depth / 2;
    const back = Math.trunc(half);
    const span = half * 2;
    const pivotAt = (i, isHigh) => {
      const c = i >= back ? isHigh ? bars[i - back].high : bars[i - back].low : 0;
      for (let k = 0; k <= span && k <= i; k++) {
        if (isHigh ? gt(bars[i - k].high, c) : lt(bars[i - k].low, c))
          return [NaN, NaN];
      }
      return [i >= back ? i - back : NaN, c];
    };
    const state = {
      line: null,
      iPrev: changeValues(),
      pPrev: changeValues(),
      iLast: changeValues(),
      pLast: changeValues()
    };
    let iLast = 0;
    let pLast = 0;
    let isHighLast = false;
    let iPrevPivotRef = 0;
    let pPrevPivotRef = 0;
    let iLastPivotRef = 0;
    let pLastPivotRef = 0;
    const swing = (i, isHigh, index, price) => {
      const dev = 100 * (price - pLast) / price;
      let id = null;
      let direction = isHighLast;
      if (isHighLast === isHigh && state.line !== null) {
        if (isHighLast ? gt(price, pLast) : lt(price, pLast)) {
          state.line.x2 = index;
          state.line.y2 = price;
          id = state.line;
        }
      } else if (gt(Math.abs(dev), atr10[i] / bars[i].close * 100 * deviation)) {
        id = {
          x1: iLast,
          y1: pLast,
          x2: index,
          y2: price,
          color: show ? css : null,
          width: show ? width : 1,
          style: show ? lineStyle(style) : "dashed",
          extend: "none",
          byTime: false,
          held: true
        };
        lineCreated(show ? id : void 0);
        direction = isHigh;
      }
      if (id === null)
        return;
      if (id !== state.line) {
        iPrevPivotRef = state.line?.x1 ?? NaN;
        pPrevPivotRef = state.line?.y1 ?? NaN;
        iLastPivotRef = state.line?.x2 ?? NaN;
        pLastPivotRef = state.line?.y2 ?? NaN;
        if (state.line !== null) {
          state.line.held = false;
          if (!show)
            otherLines--;
        }
      }
      state.line = id;
      isHighLast = direction;
      iLast = index;
      pLast = price;
    };
    const step = (i) => {
      const [iH, pH] = pivotAt(i, true);
      if (!isNaN(iH))
        swing(i, true, iH, pH);
      else {
        const [iL, pL] = pivotAt(i, false);
        if (!isNaN(iL))
          swing(i, false, iL, pL);
      }
      state.iPrev.update(iPrevPivotRef);
      state.pPrev.update(pPrevPivotRef);
      state.iLast.update(iLastPivotRef);
      state.pLast.update(pLastPivotRef);
    };
    return { state, step };
  };
  const zz1 = zigzag(cfg.depth, cfg.deviation, cfg.zigZag, cfg.zzColor, cfg.zzWidth, cfg.zzStyle);
  const zz2 = zigzag(cfg.depthSecond, cfg.deviationSecond, cfg.zigZagSecond, cfg.zzColorSecond, cfg.zzWidthSecond, cfg.zzStyleSecond);
  const geometry = (zz, type, hist) => {
    const { state } = zz;
    const iPrev2 = state.iPrev.get(hist > 0 ? hist + 1 : 1);
    const pPrev2 = state.pPrev.get(hist > 0 ? hist + 1 : 1);
    const iLastP = state.iLast.get(hist > 0 ? hist : 0);
    const pLastP = state.pLast.get(hist > 0 ? hist : 0);
    const iPrev = state.iPrev.get(hist > 0 ? hist : 0);
    const pPrev = state.pPrev.get(hist > 0 ? hist : 0);
    const iEnd = state.line?.x2 ?? NaN;
    let iStartMedian = iPrev2;
    let pStartMedian = pPrev2;
    let iEndMedian = Math.trunc(avg(iPrev, iLastP));
    let pEndMedian = avg(pPrev, pLastP);
    if (type === "Schiff")
      pStartMedian = avg(pPrev, pPrev2);
    else if (type === "Modified Schiff") {
      iStartMedian = Math.trunc(avg(iPrev, iPrev2));
      pStartMedian = avg(pPrev, pPrev2);
    } else if (type === "Inside") {
      iStartMedian = Math.trunc(avg(iPrev, iLastP));
      pStartMedian = avg(pPrev, pLastP);
      const iDiff = Math.abs(iPrev - iLastP) / 2;
      const pDiff = Math.abs(pPrev - pLastP) / 2;
      const slopeInside = (pLastP - avg(pPrev, pPrev2)) / (iLastP - avg(iPrev, iPrev2));
      const intercept = pLastP + (gt(pPrev, pLastP) ? 1 : -1) * pDiff - slopeInside * (iLastP - iDiff);
      iEndMedian = iEnd;
      pEndMedian = slopeInside * iEndMedian + intercept;
    }
    const slope = (pEndMedian - pStartMedian) / (iEndMedian - iStartMedian);
    return { type, iPrev2, pPrev2, iLastP, pLastP, iPrev, pPrev, iEnd, iStartMedian, pStartMedian, iEndMedian, pEndMedian, slope };
  };
  const levelLines = (g, lvl) => {
    const iDiff = Math.abs(g.iPrev - g.iLastP) / 2;
    const pDiff = Math.abs(g.pPrev - g.pLastP) / 2;
    const baseI = g.type === "Inside" ? g.iStartMedian : g.iEndMedian;
    const baseP = g.type === "Inside" ? g.pStartMedian : g.pEndMedian;
    const down = gt(g.pPrev, g.pLastP);
    const iStartX = Math.trunc(round(down ? baseI - iDiff * lvl : baseI + iDiff * lvl));
    const interceptX = baseP + pDiff * lvl - g.slope * iStartX;
    const iStartY = Math.trunc(round(down ? baseI + iDiff * lvl : baseI - iDiff * lvl));
    const interceptY = baseP - pDiff * lvl - g.slope * iStartY;
    return { iStartX, interceptX, iStartY, interceptY };
  };
  const fibPrice = (g, level) => {
    const diff = Math.abs(g.pPrev - g.pLastP);
    const sign = cfg.reverse ? -1 : 1;
    if (cfg.fibTool === "Extentions") {
      const offset = Math.abs(g.pPrev - g.pPrev2);
      return lt(g.pLastP, g.pPrev) ? g.pPrev - diff + sign * offset * level : g.pPrev + diff - sign * offset * level;
    }
    const from = cfg.reverse ? g.pLastP : g.pPrev;
    return lt(g.pLastP, g.pPrev) ? from - sign * diff * level : from + sign * diff * level;
  };
  const crossing = (i, level) => {
    const c = bars[i].close;
    const c1 = i > 0 ? bars[i - 1].close : NaN;
    return gt(level, c) && lt(level, c1) || lt(level, c) && gt(level, c1);
  };
  const pitchLevel = (k, s) => ({
    show: cfg[`pshow${k}${s}`],
    level: cfg[`pvalue${k}${s}`],
    css: cfg[`pcolor${k}${s}`],
    width: cfg[`pwidth${k}${s}`],
    style: cfg[`pstyle${k}${s}`]
  });
  const calls1 = [
    { show: cfg.pitch, level: 0, css: cfg.medianColor, width: cfg.medianWidth, style: cfg.medianStyle },
    ...PITCH_LEVELS.map(([k]) => pitchLevel(k, ""))
  ];
  const calls2 = [
    { show: cfg.pitchSecond, level: 0, css: cfg.medianColorSecond, width: cfg.medianWidthSecond, style: cfg.medianStyleSecond },
    ...PITCH_LEVELS.filter(([k]) => k !== "0382").map(([k]) => pitchLevel(k, "Second"))
  ];
  const stray = pitchLevel("0382", "Second");
  const fibLevels = FIB_LEVELS.map(([k]) => ({ show: cfg[`show${k}`], level: cfg[`value${k}`], css: cfg[`color${k}`] }));
  const pitchLines1 = cfg.pitch ? 2 * (calls1.filter((c) => c.show).length + (stray.show ? 1 : 0)) : 0;
  const pitchLines2 = cfg.pitchSecond ? 2 * calls2.filter((c) => c.show).length : 0;
  const heldLines = (type) => 2 + (type !== "Original" ? 1 : 0) + (type === "Inside" ? 1 : 0);
  const varLines = (cfg.pitch ? heldLines(cfg.pitchType) : 0) + (cfg.pitchSecond ? heldLines(cfg.pitchTypeSecond) : 0) + (cfg.isFib ? fibLevels.length * (cfg.fibTool === "Extentions" ? 2 : 1) + fibLevels.filter((l) => l.show).length : 0);
  const chartTf = chartTimeframe(bars, chart);
  const info = chartTf === "" ? null : timeframe.info(chartTf);
  const fixed = {
    "15 Min": "15",
    "1 Hour": "60",
    "4 Hour": "240",
    Session: "D",
    Daily: "D",
    Weekly: "W",
    Monthly: "M",
    Quarterly: "3M",
    Yearly: "12M"
  };
  const htf = fixed[cfg.pivotTimeframe] ?? (["1", "3", "5", "15"].includes(chartTf) ? "D" : ["30", "45", "60", "120", "180", "240"].includes(chartTf) ? "W" : info?.isdaily ? "M" : info?.isweekly || info?.ismonthly ? "12M" : "3M");
  const starts = periodStarts(bars, htf, chart);
  const dayStarts = htf === "W" ? periodStarts(bars, "D", chart) : starts;
  const timezone = timezoneOf(chart);
  const dayOfWeek = (i) => pineTime.dayofweek(ms ? bars[i].time : bars[i].time * 1e3, timezone);
  const wStart = { Monday: 2, Tuesday: 3, Wednesday: 4, Thursday: 5, Friday: 6, Saturday: 7, Sunday: 1 }[cfg.weekStart];
  const newPeriod = (i) => {
    if (i === 0)
      return false;
    if (htf === "D" && cfg.pivotTimeframe === "Daily")
      return dayOfWeek(i) !== dayOfWeek(i - 1);
    if (htf === "W")
      return dayOfWeek(i) === wStart && dayStarts[i] !== dayStarts[i - 1];
    return starts[i] !== starts[i - 1];
  };
  let htfH = 0;
  let htfL = 0;
  let htfH1 = 0;
  let htfL1 = 0;
  let htfC1 = 0;
  const camarilla = [0, 0, 0, 0, 0, 0, 0, 0];
  let timeX10 = 0;
  let timeX11 = 0;
  const showHist = cfg.dispHist === "Selected Pivots";
  const pivotColors = PIVOT_LEVELS.map((name) => cfg[`color${name}`]);
  const plots = {};
  for (const p of plotConfig)
    plots[p.id] = [];
  const alertCalls = [];
  const ticker = tickerOf(chart);
  const fire = (i, message) => alertCalls.push({ time: bars[i].time, message, freq: "once_per_bar" });
  const pitchAlerts = (i, g, c) => {
    if (!c.show)
      return;
    const { interceptX, interceptY } = levelLines(g, c.level);
    if (crossing(i, g.slope * i + interceptX))
      fire(i, "AutoPitchfork: " + ticker + " crossing resistance level" + str.tostring(c.level));
    if (crossing(i, g.slope * i + interceptY))
      fire(i, "AutoPitchfork: " + ticker + " crossing support level" + str.tostring(c.level));
  };
  const medianAlert = (i, g, name) => {
    if (crossing(i, g.slope * i + g.pStartMedian - g.slope * g.iStartMedian))
      fire(i, name + ": " + ticker + " crossing median level");
  };
  let tempLines = 0;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    zz1.step(i);
    zz2.step(i);
    const g1 = geometry(zz1, cfg.pitchType, cfg.histPivot);
    const g2 = geometry(zz2, cfg.pitchTypeSecond, cfg.histPivotSecond);
    if (cfg.pitch) {
      medianAlert(i, g1, "AutoPitchfork");
      calls1.forEach((c) => pitchAlerts(i, g1, c));
    }
    if (cfg.pitchSecond) {
      medianAlert(i, g2, "AutoPitchfork2");
      pitchAlerts(i, g2, calls2[0]);
      pitchAlerts(i, g2, calls2[1]);
    }
    if (cfg.pitch)
      pitchAlerts(i, g1, stray);
    if (cfg.pitchSecond)
      calls2.slice(2).forEach((c) => pitchAlerts(i, g2, c));
    if (cfg.isFib) {
      for (const { show, level } of fibLevels) {
        if (show && crossing(i, fibPrice(g1, level))) {
          fire(i, "AutoFib " + (cfg.fibTool === "Extentions" ? "Extention : " : "Retracment : ") + ticker + " crossing level " + str.tostring(level));
        }
      }
    }
    otherLines -= tempLines;
    tempLines = 0;
    if (i === 0)
      for (let k = 0; k < varLines; k++)
        lineCreated();
    const made = (lt(zz1.state.line?.x2 ?? NaN, i) ? pitchLines1 : 0) + (lt(zz2.state.line?.x2 ?? NaN, i) ? pitchLines2 : 0);
    for (let k = 0; k < made; k++)
      lineCreated();
    tempLines = made;
    const change = newPeriod(i);
    if (change) {
      htfH1 = htfH;
      htfH = b.high;
      htfL1 = htfL;
      htfL = b.low;
      htfC1 = bars[i - 1].close;
      timeX10 = timeX11;
      timeX11 = b.time;
    } else {
      htfH = Math.max(b.high, htfH);
      htfL = Math.min(b.low, htfL);
    }
    if (cfg.pivot === "Camarilla") {
      const range = htfH1 - htfL1;
      const r5 = htfH1 / htfL1 * htfC1;
      const r4 = htfC1 + range * 1.1 / 2;
      const r3 = htfC1 + range * 1.1 / 4;
      const r6 = r5 + 1.168 * (r5 - r4);
      const s3 = htfC1 - range * 1.1 / 4;
      const s4 = htfC1 - range * 1.1 / 2;
      const s5 = htfC1 - (r5 - htfC1);
      const s6 = htfC1 - (r6 - htfC1);
      camarilla.splice(0, 8, r6, r5, r4, r3, s3, s4, s5, s6);
    }
    const hidden = change || starts[i] === starts[last];
    camarilla.forEach((v, k) => {
      const value = showHist && gt(v, 0) && !hidden && isFinite(v) ? v : NaN;
      plots[`plot${k}`].push({ time: b.time, value, color: pivotColors[k] });
    });
  }
  const lines = [];
  const labels = [];
  const linefills = [];
  const addLine = (x1, y1, x2, y2, extend, css, style, width) => {
    const l = { x1, y1, x2, y2, color: css, width, style, extend, byTime: false, held: true };
    lines.push(l);
    return l;
  };
  const sizeOf = (s) => s === "Small" ? "small" : "normal";
  if (n > 0) {
    const close = bars[last].close;
    const pitchfork = (zz, on, type, hist, extendAll, medianCss, medianWidth, medianStyle, medianLabels, labelMode, labelSize, background, name) => {
      const g = geometry(zz, type, hist);
      const { iPrev2, pPrev2, iLastP, pLastP, iPrev, pPrev, iEnd, iStartMedian, pStartMedian, iEndMedian, pEndMedian, slope } = g;
      const extend = extendAll ? "both" : "right";
      const lnr = [];
      const lns = [];
      const median = () => {
        if (!on)
          return;
        addLine(iStartMedian, pStartMedian, iEndMedian, pEndMedian, extend, medianCss, lineStyle(medianStyle), medianWidth);
        addLine(iPrev, pPrev, iLastP, pLastP, "none", medianCss, "solid", medianWidth);
        if (type !== "Original")
          addLine(iPrev2, pPrev2, iPrev, pPrev, "none", medianCss, "solid", medianWidth);
        if (type === "Inside")
          addLine(Math.trunc(round(avg(iPrev, iPrev2))), avg(pPrev, pPrev2), iLastP, pLastP, "none", medianCss, "solid", medianWidth);
        const mPrice = slope * last + pStartMedian - slope * iStartMedian;
        if (medianLabels) {
          const tip = priceText(mPrice);
          const text = labelMode === "Prices" ? tip : labelMode === "Levels (Prices)" ? `${name} M (${tip})` : `${name} M`;
          labels.push({ x: last, y: mPrice, text: `${text}

`, color: CLEAR, textColor: medianCss, style: "label_left", size: sizeOf(labelSize), tooltip: tip, byTime: false });
          labels.push({ x: last, y: mPrice, text: "\n\n", color: medianCss, textColor: CLEAR, style: "circle", size: "auto", tooltip: "", byTime: false });
        }
      };
      const level = ({ show, level: lvl, css, width, style }) => {
        if (!on)
          return;
        const { iStartX, interceptX, iStartY, interceptY } = levelLines(g, lvl);
        if (!show)
          return;
        if (lt(iEnd, last)) {
          const st = lineStyle(style);
          lnr.push(addLine(iStartX, slope * iStartX + interceptX, iEnd, slope * iEnd + interceptX, extend, css, st, width));
          lns.push(addLine(iStartY, slope * iStartY + interceptY, iEnd, slope * iEnd + interceptY, extend, css, st, width));
        }
        const rPrice = slope * last + interceptX;
        const sPrice = slope * last + interceptY;
        if (labelMode !== "None" && Math.abs(lvl) > EPS) {
          const text = (price, side) => {
            const tip = priceText(price);
            const lv = `${name} ${str.tostring(lvl)} ${side}`;
            return labelMode === "Prices" ? tip : labelMode === "Levels (Prices)" ? `${lv} (${tip})` : lv;
          };
          const size = sizeOf(labelSize);
          labels.push({ x: last, y: rPrice, text: `${text(rPrice, "R")}

`, color: CLEAR, textColor: css, style: "label_left", size, tooltip: priceText(rPrice), byTime: false });
          labels.push({ x: last, y: sPrice, text: `${text(sPrice, "S")}

`, color: CLEAR, textColor: css, style: "label_left", size, tooltip: priceText(sPrice), byTime: false });
          labels.push({ x: last, y: rPrice, text: "\n\n", color: css, textColor: CLEAR, style: "circle", size: "auto", tooltip: "", byTime: false });
          labels.push({ x: last, y: sPrice, text: "\n\n", color: css, textColor: CLEAR, style: "circle", size: "auto", tooltip: "", byTime: false });
        }
        if (background > 0) {
          const fill = String(color.new(css, background));
          if (lnr.length > 1)
            linefills.push({ a: lnr[lnr.length - 2], b: lnr[lnr.length - 1], color: fill });
          if (lns.length > 1)
            linefills.push({ a: lns[lns.length - 2], b: lns[lns.length - 1], color: fill });
        }
      };
      return { median, level, g, iPrev2, pPrev2, iPrev, pPrev, iLastP, pLastP };
    };
    const pf1 = pitchfork(
      zz1,
      cfg.pitch,
      cfg.pitchType,
      cfg.histPivot,
      cfg.pitchExtend,
      cfg.medianColor,
      cfg.medianWidth,
      cfg.medianStyle,
      cfg.pitchLabels !== "None",
      cfg.pitchLabels,
      cfg.pitchLabelSize,
      cfg.pitchBackground,
      "PF1"
    );
    const pf2 = pitchfork(
      zz2,
      cfg.pitchSecond,
      cfg.pitchTypeSecond,
      cfg.histPivotSecond,
      cfg.pitchExtendSecond,
      cfg.medianColorSecond,
      cfg.medianWidthSecond,
      cfg.medianStyleSecond,
      cfg.pitchLabels !== "None",
      cfg.pitchLabelsSecond,
      cfg.pitchLabelSizeSecond,
      cfg.pitchBackgroundSecond,
      "PF2"
    );
    pf1.median();
    calls1.forEach(pf1.level);
    pf2.median();
    pf2.level(calls2[0]);
    pf2.level(calls2[1]);
    pf1.level(stray);
    calls2.slice(2).forEach(pf2.level);
    if (cfg.isFib) {
      const { iPrev2, pPrev2, iPrev, pPrev, iLastP, pLastP } = pf1;
      const ext = cfg.fibTool === "Extentions";
      for (const { show, level, css } of fibLevels) {
        if (ext) {
          addLine(iPrev2, pPrev2, iPrev, pPrev, "none", GRAY, "dashed", 1);
          addLine(iPrev, pPrev, iLastP, pLastP, "none", GRAY, "dashed", 1);
        } else {
          addLine(iPrev, pPrev, iLastP, pLastP, "none", GRAY, "dashed", 1);
        }
        const price = fibPrice(pf1.g, level);
        if (!show)
          continue;
        addLine(iPrev, price, last, price, cfg.extend ? "both" : "right", css, "solid", 1);
        if (cfg.levels !== "None") {
          const tip = priceText(price);
          const txt = cfg.levels === "Levels" ? str.tostring(level) : cfg.levels === "Prices" ? tip : `${str.tostring(level)} (${tip})`;
          labels.push({
            x: cfg.levelsP === "Last Bar" ? last : iPrev,
            y: price,
            text: `${ext ? "EXT " : "RET "}${txt}

`,
            color: CLEAR,
            textColor: css,
            style: cfg.levelsP === "Last Bar" ? "label_left" : "label_right",
            size: sizeOf(cfg.levelsF),
            tooltip: tip,
            byTime: false
          });
        }
      }
    }
    if (cfg.pivot !== "None") {
      const timeX21 = 2 * timeX11 - timeX10;
      const nowTime = ms ? nowOf(chart) : Math.floor(nowOf(chart) / 1e3);
      PIVOT_LEVELS.forEach((name, k) => {
        const resistance = k < 4;
        if (!(resistance ? cfg.showR : cfg.showS))
          return;
        const y = camarilla[k];
        const css = pivotColors[k];
        const ok = gt(y, 0);
        if (crossing(last, y)) {
          fire(last, cfg.pivot + " (PVTvX) : " + ticker + " crossing " + cfg.pivot + " level " + name + " level, price " + priceText(y));
        }
        lineCreated();
        lines.push({
          x1: timeX11,
          y1: ok ? y : close,
          x2: timeX21,
          y2: ok ? y : close,
          color: ok ? css : "#ffffff00",
          width: resistance ? cfg.widthR : cfg.widthS,
          style: lineStyle(resistance ? cfg.styleR : cfg.styleS),
          extend: "none",
          byTime: true,
          held: true
        });
        if (cfg.srLabel !== "None") {
          const priced = `${name} (${priceText(y)})`;
          const lastBar = cfg.srLabelPos === "Last Bar";
          labels.push({
            x: lastBar ? nowTime : timeX21,
            y: ok ? y : close,
            text: (cfg.srLabel === "Levels" ? name : priced) + (lastBar ? "\n\n" : ""),
            color: CLEAR,
            textColor: ok ? css : CLEAR,
            style: "label_left",
            size: sizeOf(cfg.srLabelSize),
            tooltip: `${cfg.pivot} ${priced}`,
            byTime: true
          });
        }
      });
    }
  }
  const interval = barInterval(bars);
  const toLine = (l) => ({
    time1: l.byTime ? l.x1 : barTime(bars, l.x1, interval),
    price1: l.y1,
    time2: l.byTime ? l.x2 : barTime(bars, l.x2, interval),
    price2: l.y2,
    color: l.color ?? "transparent",
    width: l.width,
    ...l.style === "solid" ? {} : { style: l.style },
    ...l.extend === "none" ? {} : { extend: l.extend }
  });
  const drawn = (l) => [l.time1, l.time2, l.price1, l.price2].every((v) => isFinite(v));
  const running = [zz1, zz2].filter((z, k) => !(k === 0 ? cfg.zigZag : cfg.zigZagSecond) && z.state.line !== null).map((z) => z.state.line);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    lines: [...zzLines, ...running, ...lines].map(toLine).filter(drawn),
    labels: labels.map((l) => ({
      time: l.byTime ? l.x : barTime(bars, l.x, interval),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: l.textColor,
      style: l.style,
      size: l.size,
      textAlign: "left",
      ...l.tooltip === "" ? {} : { tooltip: l.tooltip }
    })).filter((l) => isFinite(l.time) && isFinite(l.price)),
    linefills: linefills.map((f) => ({ line1: toLine(f.a), line2: toLine(f.b), color: f.color })).filter((f) => drawn(f.line1) && drawn(f.line2)),
    // var table logo = table.new(position.bottom_right, 1, 1) with one cell
    tables: n > 0 ? [{ position: "bottom_right", columns: 1, rows: 1, cells: [{ column: 0, row: 0, text: "\u263C\u263E  ", textSize: "normal", textColor: TEAL }] }] : [],
    alertCalls
  };
}
var hasAlertFunction = true;
var AutoPitchforkFibRetracementZigZag = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  AutoPitchforkFibRetracementZigZag,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
