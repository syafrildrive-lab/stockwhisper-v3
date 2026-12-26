import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/fair-value-bands-flowly-indicators.ts
import {
  ta,
  str,
  math,
  color,
  timeframe,
  Series,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  btCheck: false,
  boost: 1,
  bandBoost: 1,
  anchorTf: "1D",
  sourceString: "OHLC4",
  smoothingType: "SMA",
  length: 20,
  trendMode: "Cross",
  thresholdUpString: "Low",
  thresholdDownString: "High",
  crossSrc1: "high",
  crossMethod1: "Above",
  crossRef1: "+2",
  crossSrc2: "low",
  crossMethod2: "Below",
  crossRef2: "-2",
  crossSrc3: "close",
  crossMethod3: "Above",
  crossRef3: "Off",
  crossSrc4: "close",
  crossMethod4: "Above",
  crossRef4: "Off",
  crossAboveCol: "#2962FF",
  crossBelowCol: "#E040FB",
  // input colour defaults: alpha stored with 2 decimals
  upColorLine: "rgba(255, 255, 255, 0.5)",
  downColorLine: "rgba(255, 82, 82, 0.5)",
  upColorFill: "rgba(255, 255, 255, 0.03)",
  downColorFill: "rgba(255, 82, 82, 0.03)",
  extremeDeviationUp: "rgba(255, 82, 82, 0.9)",
  extremeDeviationDown: "rgba(60, 105, 158, 0.9)",
  extremeUpColor: "rgba(255, 82, 82, 0.1)",
  extremeDownColor: "rgba(32, 84, 151, 0.1)",
  deviationBandColor: "rgba(255, 255, 255, 0.05)",
  tablePos: "Top right",
  tableSize: 3
};
var G1 = "Fair value basis & bands";
var GC = "Crosses";
var GV = "Visuals";
var GT = "Table";
var PRICES = ["OHLC4", "Open", "High", "Low", "Close", "HL2", "HLC3", "HLCC4"];
var REFS = ["Off", "+1", "+2", "+3", "-1", "-2", "-3"];
var crossInputs = (k) => [
  { id: `crossSrc${k}`, type: "source", title: "Cross", defval: defaultInputs[`crossSrc${k}`], group: GC, inline: `ucross${k}` },
  { id: `crossMethod${k}`, type: "string", title: "", defval: defaultInputs[`crossMethod${k}`], options: ["Above", "Below"], group: GC, inline: `ucross${k}` },
  { id: `crossRef${k}`, type: "string", title: "", defval: defaultInputs[`crossRef${k}`], options: REFS, group: GC, inline: `ucross${k}` }
];
var inputConfig = [
  { id: "btCheck", type: "bool", title: "Highlight metric calculations", defval: false, group: G1, tooltip: "Enables lot based coloring and time/volume distribution counters, found in Data Window tab." },
  { id: "boost", type: "float", title: "Threshold band width", defval: 1, step: 0.1, min: 0, group: G1 },
  { id: "bandBoost", type: "float", title: "Deviation band width", defval: 1, step: 0.1, min: 0, group: G1 },
  { id: "anchorTf", type: "timeframe", title: "VWAP anchor", defval: "1D", group: G1, tooltip: "Timeframe to which VWAP is anchored to. Choose VWAP from fair value basis menu to activate." },
  { id: "sourceString", type: "string", title: "", defval: "OHLC4", options: PRICES, inline: "source", group: G1 },
  { id: "smoothingType", type: "string", title: "", defval: "SMA", options: ["SMA", "EMA", "HMA", "RMA", "WMA", "VWMA", "Median", "VWAP"], inline: "source", group: G1 },
  { id: "length", type: "int", title: "", defval: 20, min: 1, inline: "source", group: G1 },
  { id: "trendMode", type: "string", title: "", defval: "Cross", options: ["Cross", "Direction"], inline: "sourcecross", group: G1 },
  { id: "thresholdUpString", type: "string", title: "\u25B2", defval: "Low", options: PRICES, inline: "sourcecross", group: G1 },
  { id: "thresholdDownString", type: "string", title: "\u25BC", defval: "High", options: PRICES, inline: "sourcecross", group: G1 },
  ...crossInputs(1),
  ...crossInputs(2),
  ...crossInputs(3),
  ...crossInputs(4),
  { id: "crossAboveCol", type: "color", title: "Above", defval: "#2962FF", group: GC, inline: "crosses" },
  { id: "crossBelowCol", type: "color", title: "Below", defval: "#E040FB", group: GC, inline: "crosses" },
  { id: "upColorLine", type: "color", title: "Fair value basis \u25B2 / \u25BC", defval: defaultInputs.upColorLine, group: GV, inline: "line" },
  { id: "downColorLine", type: "color", title: "", defval: defaultInputs.downColorLine, group: GV, inline: "line" },
  { id: "upColorFill", type: "color", title: "Threshold band \u25B2 / \u25BC", defval: defaultInputs.upColorFill, group: GV, inline: "fill" },
  { id: "downColorFill", type: "color", title: "", defval: defaultInputs.downColorFill, group: GV, inline: "fill" },
  { id: "extremeDeviationUp", type: "color", title: "Deviation hue \u25B2 / \u25BC", defval: defaultInputs.extremeDeviationUp, group: GV, inline: "deviation" },
  { id: "extremeDeviationDown", type: "color", title: "", defval: defaultInputs.extremeDeviationDown, group: GV, inline: "deviation" },
  { id: "extremeUpColor", type: "color", title: "Deviation bands extreme \u25B2 / \u25BC", defval: defaultInputs.extremeUpColor, group: GV, inline: "band" },
  { id: "extremeDownColor", type: "color", title: "", defval: defaultInputs.extremeDownColor, group: GV, inline: "band" },
  { id: "deviationBandColor", type: "color", title: "Deviation bands", defval: defaultInputs.deviationBandColor, group: GV, inline: "dev" },
  { id: "tablePos", type: "string", title: "Table position", defval: "Top right", options: ["Top right", "Bottom right", "Bottom left", "Top left"], group: GT },
  { id: "tableSize", type: "int", title: "Table size", defval: 3, min: 1, max: 5, group: GT }
];
var RED = "#FF5252";
var BLUE = "#2962FF";
var AQUA = "#00BCD4";
var YELLOW = "#FFEB3B";
var ORANGE = "#FF9800";
var FUCHSIA = "#E040FB";
var GRAY = "#787B86";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var PERIWINKLE = "#7C93EF";
var c = (col, t) => String(color.new(col, t));
var CLEAR_WHITE = c(WHITE, 100);
var DW = [
  ["Relative volume", FUCHSIA],
  ["All time counts", FUCHSIA],
  ["+3 time count", RED],
  ["+3 volume count cumulative", RED],
  ["+3 volume count average", RED],
  ["+2 time count", ORANGE],
  ["+2 volume count cumulative", ORANGE],
  ["+2 volume count average", ORANGE],
  ["+1 time count", YELLOW],
  ["+1 volume count cumulative", YELLOW],
  ["+1 volume count average", YELLOW],
  ["-1 time count", AQUA],
  ["-1 volume count cumulative", AQUA],
  ["-1 volume count average", AQUA],
  ["-2 time count", PERIWINKLE],
  ["-2 volume count cumulative", PERIWINKLE],
  ["-2 volume count average", PERIWINKLE],
  ["-3 time count", BLUE],
  ["-3 volume count cumulative", BLUE],
  ["-3 volume count average", BLUE]
];
var plotConfig = [
  { id: "plot0", title: "OHLC4", color: CLEAR_WHITE, lineWidth: 1 },
  { id: "plot1", title: "Threshold band up", color: CLEAR_WHITE, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Threshold band down", color: CLEAR_WHITE, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Fair value basis", color: defaultInputs.upColorLine, lineWidth: 1 },
  { id: "plot4", title: "Fair value deviation band up 1x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  { id: "plot5", title: "Fair value deviation band down 1x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  { id: "plot6", title: "Fair value deviation band up 2x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  { id: "plot7", title: "Fair value deviation band down 2x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  { id: "plot8", title: "Fair value deviation band up 3x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  { id: "plot9", title: "Fair value deviation band down 3x", color: defaultInputs.deviationBandColor, lineWidth: 1 },
  ...DW.map(([title, col], k) => ({
    id: `plot${10 + k}`,
    title,
    color: c(col, 100),
    lineWidth: 1,
    display: "data_window"
  }))
];
var fillConfig = [
  { id: "fill0", plot1: "plot8", plot2: "plot6", title: "Extreme fair value deviation band up fill" },
  { id: "fill1", plot1: "plot9", plot2: "plot7", title: "Extreme fair value deviation band down fill" },
  { id: "fill2", plot1: "plot0", plot2: "plot2", title: "Extreme fair value deviation up hue fill" },
  { id: "fill3", plot1: "plot0", plot2: "plot1", title: "Extreme fair value deviation down hue fill" },
  { id: "fill4", plot1: "plot1", plot2: "plot2", title: "Threshold band fill" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["label", "table"];
var alertConditions = [
  { id: "alert0", title: "Deviation band +1 cross", message: "High cross above +1 band detected." },
  { id: "alert1", title: "Deviation band +2 cross", message: "High cross above +2 band detected." },
  { id: "alert2", title: "Deviation band +3 cross", message: "High cross above +3 band detected." },
  { id: "alert3", title: "Deviation band -1 cross", message: "Low cross below -1 band detected." },
  { id: "alert4", title: "Deviation band -2 cross", message: "Low cross below -2 band detected." },
  { id: "alert5", title: "Deviation band -3 cross", message: "Low cross below -3 band detected." },
  { id: "alert6", title: "Low at fair value basis in an uptrend", message: "Low at fair value basis in an uptrend detected." },
  { id: "alert7", title: "High at fair value basis in a downtrend", message: "High at fair value basis  in a downtrend detected." },
  { id: "alert8", title: "New trend up", message: "New trend up detected" },
  { id: "alert9", title: "New trend down", message: "New trend down detected" },
  { id: "alert10", title: "Deviation band -1 cross or +1 cross", message: "Low cross below -1/high cross above +1 band detected." },
  { id: "alert11", title: "Deviation band -2 cross or +2 cross", message: "Low cross below -2/high cross above +2 band detected." },
  { id: "alert12", title: "Deviation band -3 cross or +3 cross", message: "Low cross below -3/high cross above +3 band detected." },
  { id: "alert13", title: "New trend up or new trend down", message: "New trend up/down detected." }
];
var metadata = {
  title: "Fair value bands / Flowly Indicators",
  shortTitle: "Fair value bands / Flowly Indicators",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a - b >= -EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && b - a >= -EPS;
var nan = (v) => v === null || v === void 0 ? NaN : v;
function priceOf(name, b) {
  switch (name) {
    case "Open":
      return b.open;
    case "High":
      return b.high;
    case "Low":
      return b.low;
    case "Close":
      return b.close;
    case "HL2":
      return (b.high + b.low) / 2;
    case "HLC3":
      return (b.high + b.low + b.close) / 3;
    default:
      return (b.open + b.high + b.low + b.close) / 4;
  }
}
function sourceOf(name, b) {
  switch (name) {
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
    case "hlcc4":
      return (b.high + b.low + b.close + b.close) / 4;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    default:
      return b.volume ?? NaN;
  }
}
var MedianList = class {
  constructor(limit) {
    this.limit = limit;
  }
  list = [];
  sorted = [];
  /** First position whose value sorts after x (`after`) or not before x */
  position(x, after) {
    let lo = 0;
    let hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      const d = this.sorted[mid] - x;
      if (after ? !(d > 0) : d < 0)
        lo = mid + 1;
      else
        hi = mid;
    }
    return lo;
  }
  /** Remove the first element when the size is above the limit, then push */
  pushLimited(value, push = true) {
    if (this.list.length > this.limit) {
      const first = this.list.shift();
      if (!Number.isNaN(first))
        this.sorted.splice(this.position(first, false), 1);
    }
    if (!push)
      return;
    this.list.push(value);
    if (!Number.isNaN(value))
      this.sorted.splice(this.position(value, true), 0, value);
  }
  /** array.median: the middle value, or the mean of the two middle values for an even count; na without values */
  median() {
    const sorted = this.sorted;
    if (!sorted.length)
      return NaN;
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = cfg.length;
  resetDrawings({ label: 500, line: 500 });
  const src = new Series(bars, (b) => priceOf(cfg.sourceString, b));
  const vol = new Series(bars, (b) => b.volume ?? NaN);
  let basis;
  switch (cfg.smoothingType) {
    case "SMA":
      basis = ta.sma(src, len);
      break;
    case "EMA":
      basis = ta.ema(src, len);
      break;
    case "HMA":
      basis = ta.hma(src, len);
      break;
    case "RMA":
      basis = ta.rma(src, len);
      break;
    case "VWMA":
      basis = ta.vwma(src, len, vol);
      break;
    case "Median":
      basis = ta.median(src, len);
      break;
    case "VWAP": {
      const anchor = periodChanges(bars, cfg.anchorTf, chart);
      basis = ta.vwap(src, vol, Series.fromArray(bars, anchor.map((a) => a ? 1 : 0)));
      break;
    }
    default:
      basis = ta.wma(src, len);
  }
  const fair = basis.toArray().map(nan);
  const devUpList = new MedianList(1e3);
  const devDownList = new MedianList(1e3);
  const upperBand = new Array(n);
  const lowerBand = new Array(n);
  const upperBoosted = new Array(n);
  const lowerBoosted = new Array(n);
  const dirSwitch = new Array(n);
  let dir = 0;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const f = fair[i];
    const inside = lt(b.low, f) && gt(b.high, f);
    devUpList.pushLimited(inside ? b.high / f : NaN);
    devDownList.pushLimited(inside ? b.low / f : NaN);
    upperBand[i] = f * devUpList.median();
    lowerBand[i] = f * devDownList.median();
    upperBoosted[i] = f + (upperBand[i] - f) * cfg.boost;
    lowerBoosted[i] = f - (f - lowerBand[i]) * cfg.boost;
    const prev = i > 0 ? fair[i - 1] : NaN;
    const ruleUp = cfg.trendMode === "Cross" ? gt(priceOf(cfg.thresholdUpString, b), upperBoosted[i]) : gt(f, prev);
    const ruleDown = cfg.trendMode === "Cross" ? lt(priceOf(cfg.thresholdDownString, b), lowerBoosted[i]) : lt(f, prev);
    if (ruleDown)
      dir = -1;
    else if (ruleUp)
      dir = 1;
    dirSwitch[i] = dir;
  }
  const spread = Series.fromArray(bars, bars.map((b, i) => (b.open + b.high + b.low + b.close) / 4 / fair[i]));
  const pivotUp = ta.pivothigh(spread, 5, 5).toArray().map(nan);
  const pivotDown = ta.pivotlow(spread, 5, 5).toArray().map(nan);
  const pivotUps = new MedianList(2e3);
  const pivotDowns = new MedianList(2e3);
  const band1Up = new Array(n);
  const band1Down = new Array(n);
  const band2Up = new Array(n);
  const band2Down = new Array(n);
  const band3Up = new Array(n);
  const band3Down = new Array(n);
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const f = fair[i];
    const pushUp = gt(b.low, upperBand[i]);
    const pushDown = !pushUp && lt(b.high, lowerBand[i]);
    pivotUps.pushLimited(pivotUp[i], pushUp);
    pivotDowns.pushLimited(pivotDown[i], pushDown);
    const upSpread = (f * pivotUps.median() - f) * cfg.bandBoost;
    const downSpread = (f - f * pivotDowns.median()) * cfg.bandBoost;
    band1Up[i] = f + upSpread;
    band1Down[i] = f - downSpread;
    band2Up[i] = band1Up[i] + upSpread;
    band2Down[i] = band1Down[i] - downSpread;
    band3Up[i] = band2Up[i] + upSpread;
    band3Down[i] = band2Down[i] - downSpread;
  }
  const volSma = ta.sma(vol, 20).toArray().map(nan);
  const counts = [0, 0, 0, 0, 0, 0];
  const vols = [0, 0, 0, 0, 0, 0];
  const dw = DW.map(() => new Array(n).fill(NaN));
  const barColors = [];
  const zoneColors = [RED, ORANGE, YELLOW, AQUA, PERIWINKLE, BLUE];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const crossSrcs = [cfg.crossSrc1, cfg.crossSrc2, cfg.crossSrc3, cfg.crossSrc4];
  const crossMethods = [cfg.crossMethod1, cfg.crossMethod2, cfg.crossMethod3, cfg.crossMethod4];
  const crossRefs = [cfg.crossRef1, cfg.crossRef2, cfg.crossRef3, cfg.crossRef4];
  const refSeries = (ref) => ref === "+1" ? band1Up : ref === "+2" ? band2Up : ref === "+3" ? band3Up : ref === "-1" ? band1Down : ref === "-2" ? band2Down : band3Down;
  const crossFlags = crossRefs.map((ref, k) => {
    if (ref === "Off")
      return null;
    const s = Series.fromArray(bars, bars.map((b) => sourceOf(crossSrcs[k], b)));
    const r = Series.fromArray(bars, refSeries(ref));
    return (crossMethods[k] === "Above" ? ta.crossover(s, r) : ta.crossunder(s, r)).toArray();
  });
  const high = Series.fromArray(bars, bars.map((b) => b.high));
  const low = Series.fromArray(bars, bars.map((b) => b.low));
  const flagsOf = (s) => s.toArray().map((v) => !!v);
  const x1Up = flagsOf(ta.crossover(high, Series.fromArray(bars, band1Up)));
  const x2Up = flagsOf(ta.crossover(high, Series.fromArray(bars, band2Up)));
  const x3Up = flagsOf(ta.crossover(high, Series.fromArray(bars, band3Up)));
  const x1Down = flagsOf(ta.crossunder(low, Series.fromArray(bars, band1Down)));
  const x2Down = flagsOf(ta.crossunder(low, Series.fromArray(bars, band2Down)));
  const x3Down = flagsOf(ta.crossunder(low, Series.fromArray(bars, band3Down)));
  const fairInUp = [];
  const fairInDown = [];
  const newUp = [];
  const newDown = [];
  const midLine = [];
  const midFill = [];
  const line = (values, col) => bars.map((b, i) => ({
    time: b.time,
    value: Number.isFinite(values[i]) ? values[i] : NaN,
    color: col
  }));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time;
    const f = fair[i];
    const s = priceOf(cfg.sourceString, b);
    const volMultiplier = Number.isNaN(volSma[i]) ? 0 : (b.volume ?? NaN) / volSma[i];
    const zones = [
      gt(s, band2Up[i]),
      gt(s, band1Up[i]) && le(s, band2Up[i]),
      gt(s, f) && le(s, band1Up[i]),
      lt(s, f) && ge(s, band1Down[i]),
      lt(s, band1Down[i]) && ge(s, band2Down[i]),
      lt(s, band2Down[i])
    ];
    zones.forEach((z, k) => {
      if (z) {
        counts[k] += 1;
        vols[k] += volMultiplier;
      }
    });
    const allCounts = counts[5] + counts[1] + counts[2] + counts[3] + counts[4] + counts[0];
    if (cfg.btCheck) {
      const k = [5, 4, 3, 2, 1, 0].find((z) => zones[z]);
      if (k !== void 0)
        barColors.push({ id: "barcolor0", time: t, color: zoneColors[k] });
      dw[0][i] = volMultiplier;
      dw[1][i] = allCounts;
      for (let k2 = 0; k2 < 6; k2++) {
        dw[2 + 3 * k2][i] = counts[k2];
        dw[3 + 3 * k2][i] = vols[k2];
        dw[4 + 3 * k2][i] = vols[k2] / counts[k2];
      }
    }
    const d = dirSwitch[i];
    midLine.push({ time: t, value: Number.isFinite(f) ? f : NaN, color: d === 1 ? cfg.upColorLine : cfg.downColorLine });
    midFill.push(d === 1 ? cfg.upColorFill : cfg.downColorFill);
    const confirmed = i < n - 1 || lastConfirmed;
    const prevDir = i > 0 ? dirSwitch[i - 1] : NaN;
    fairInUp.push(d === 1 && le(b.low, upperBoosted[i]));
    fairInDown.push(d === -1 && ge(b.high, lowerBoosted[i]));
    newUp.push(prevDir === -1 && d === 1 && confirmed);
    newDown.push(prevDir === 1 && d === -1 && confirmed);
    crossFlags.forEach((flags, k) => {
      if (!flags || !flags[i])
        return;
      const above = crossMethods[k] === "Above";
      const ref = crossRefs[k];
      label.new(
        i,
        above ? b.high : b.low,
        above ? `${ref}
\u25BC` : `\u25B2
${ref}`,
        "bar_index",
        "price",
        c(AQUA, 100),
        above ? "label_down" : "label_up",
        above ? cfg.crossAboveCol : cfg.crossBelowCol,
        "normal"
      );
    });
    if (i === n - 1) {
      const pos = cfg.tablePos === "Top right" ? "top_right" : cfg.tablePos === "Bottom right" ? "bottom_right" : cfg.tablePos === "Bottom left" ? "bottom_left" : "top_left";
      const size = cfg.tableSize === 1 ? "tiny" : cfg.tableSize === 2 ? "small" : cfg.tableSize === 3 ? "normal" : cfg.tableSize === 4 ? "huge" : "large";
      const tbl = table.new(pos, 50, 50, c(BLACK, 80), void 0, void 0, "rgb(23, 23, 23)", 3);
      const nl = "\n";
      const l = "\u23AF\u23AF";
      const vl = "\uFF5C";
      const perc = (k, digits) => math.round(counts[k] / allCounts, digits) * 100;
      const avg = (k) => math.round(vols[k] / counts[k], 2);
      const cellText = (head, k, digits) => `${head}${nl}${l}${nl}${str.tostring(perc(k, digits))}%${nl}${l}${nl}${str.tostring(avg(k))}x`;
      const lengthText = cfg.smoothingType === "VWAP" ? `${str.tostring(timeframe.in_seconds(cfg.anchorTf) / 3600)}H` : str.tostring(len);
      const settingsText = `Settings${nl}\u23AF\u23AF\u23AF\u23AF\u23AF\u23AF\u23AF\u23AF\u23AF${nl}${cfg.sourceString}${vl}${cfg.smoothingType}${vl}${lengthText}${nl}` + (cfg.trendMode === "Cross" ? `Cross${vl}\u25B2 ${cfg.thresholdUpString}${vl}\u25BC ${cfg.thresholdDownString}` : "Direction") + `${nl}Mid: ${str.tostring(cfg.boost)}${vl}Out: ${str.tostring(cfg.bandBoost)}`;
      table.cell(tbl, 1, 0, `Position${nl}\u23AF\u23AF\u23AF\u23AF${nl}Time${nl}\u23AF\u23AF\u23AF\u23AF${nl}Volume`, void 0, void 0, WHITE, "left", void 0, size);
      table.cell(tbl, 2, 0, cellText("+3", 0, 3), void 0, void 0, WHITE, "center", void 0, size, c(RED, 70));
      table.cell(tbl, 3, 0, cellText("+2", 1, 2), void 0, void 0, WHITE, "center", void 0, size, c(RED, 90));
      table.cell(tbl, 4, 0, cellText("+1", 2, 2), void 0, void 0, WHITE, "center", void 0, size, c(GRAY, 80));
      table.cell(tbl, 6, 0, cellText("-1 ", 3, 2), void 0, void 0, WHITE, "center", void 0, size, c(GRAY, 80));
      table.cell(tbl, 7, 0, cellText("-2", 4, 2), void 0, void 0, WHITE, "center", void 0, size, c(BLUE, 90));
      table.cell(tbl, 8, 0, cellText("-3", 5, 3), void 0, void 0, WHITE, "center", void 0, size, c(BLUE, 70));
      table.cell(tbl, 10, 0, settingsText, void 0, void 0, WHITE, "left", "top", size, c("#100e48", 80));
    }
  }
  setDrawingBar(null);
  const gradient = (top, bottom, topColor) => ({
    topValue: top,
    bottomValue: bottom,
    topColor: new Array(n).fill(topColor),
    bottomColor: new Array(n).fill(c(GRAY, 100))
  });
  const fills = [
    { id: "fill0", plot1: "plot8", plot2: "plot6", options: { title: fillConfig[0].title, color: cfg.extremeUpColor }, colors: new Array(n).fill(cfg.extremeUpColor) },
    { id: "fill1", plot1: "plot9", plot2: "plot7", options: { title: fillConfig[1].title, color: cfg.extremeDownColor }, colors: new Array(n).fill(cfg.extremeDownColor) },
    { id: "fill2", plot1: "plot0", plot2: "plot2", options: { title: fillConfig[2].title }, gradient: gradient(band3Down, lowerBoosted, cfg.extremeDeviationDown) },
    { id: "fill3", plot1: "plot0", plot2: "plot1", options: { title: fillConfig[3].title }, gradient: gradient(band3Up, upperBoosted, cfg.extremeDeviationUp) },
    { id: "fill4", plot1: "plot1", plot2: "plot2", options: { title: fillConfig[4].title }, colors: midFill }
  ];
  const plots = {
    plot0: line(bars.map((b) => (b.open + b.high + b.low + b.close) / 4), CLEAR_WHITE),
    plot1: line(upperBoosted, CLEAR_WHITE),
    plot2: line(lowerBoosted, CLEAR_WHITE),
    plot3: midLine,
    plot4: line(band1Up, cfg.deviationBandColor),
    plot5: line(band1Down, cfg.deviationBandColor),
    plot6: line(band2Up, cfg.deviationBandColor),
    plot7: line(band2Down, cfg.deviationBandColor),
    plot8: line(band3Up, cfg.deviationBandColor),
    plot9: line(band3Down, cfg.deviationBandColor)
  };
  dw.forEach((values, k) => {
    plots[`plot${10 + k}`] = bars.map((b, i) => ({ time: b.time, value: Number.isFinite(values[i]) ? values[i] : NaN }));
  });
  const or = (a, b2) => a.map((v, i) => v || b2[i]);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    barColors,
    ...drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s"),
    alerts: alertStates(alertConditions, bars, [
      x1Up,
      x2Up,
      x3Up,
      x1Down,
      x2Down,
      x3Down,
      fairInUp,
      fairInDown,
      newUp,
      newDown,
      or(x1Down, x1Up),
      or(x2Down, x2Up),
      or(x3Down, x3Up),
      or(newUp, newDown)
    ])
  };
}
var FairValueBandsFlowlyIndicators = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  barColorConfig,
  drawingKinds,
  alertConditions
};
export {
  FairValueBandsFlowlyIndicators,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
