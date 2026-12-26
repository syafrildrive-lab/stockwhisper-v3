import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/smarter-snr.ts
import {
  ta,
  Series,
  str,
  math,
  color,
  callsite,
  timeframe,
  getSourceSeries,
  barInterval,
  barTime,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  showSnr: true,
  showTL: true,
  showZZ: false,
  zzCol: "#363A45",
  showPriceSnr: true,
  snrType: "Swing HiLo",
  snrPeriod: 20,
  lStyleSRI: "Solid",
  linWidth: 1,
  lineExtendI: "None",
  supCol: "#363A4500",
  supTextCol: "#FF5252",
  supLineCol: "#FF5252",
  resCol: "#363A4500",
  resTextCol: "#2962FF",
  resLineCol: "#2962FF",
  showPriceTl: true,
  newestTL: true,
  newestBreak: true,
  tlPeriod: 20,
  srcI: "Close Body",
  lStyleI: "Dashed",
  y2Mult: 1,
  lWidth: 1,
  lColor: "#363A45",
  dash: true,
  dashTitle: "\u{1F60E} Smarter Dashboard \u{1F60E}",
  dashColor: "#512DA8A6",
  dashTextCol: "#FFFFFF",
  dashDist: 50,
  showTable: true,
  quote: "\u{1F393} Smarter Trade Give Better Pain & Gain \u{1F393}",
  tabPosQuote: "Top",
  tabColor: "#512DA8A6",
  borderCol: "#363A45",
  tabTextCol: "#FFFFFF",
  useTab: true,
  tf1: "",
  tf2: "45",
  tf3: "D",
  tabPosI: "Bot",
  bullCol: "#4CAF50",
  bearCol: "#FF5252",
  neutralCol: "#BBD9FB",
  textCol: "#FFFFFF",
  textSizeI: "Small",
  rsiSource: "close",
  rsiPeriod: 14,
  obRsi: 80,
  osRsi: 20,
  stochSource: "close",
  stochPeriod: 14,
  periodK: 14,
  periodD: 3,
  smoothK: 1,
  obStoch: 80,
  osStoch: 20
};
var GR1 = "General";
var GR3 = "Support and Ressistance";
var GR5 = "Trendlines";
var GR6 = "Dashboard";
var GR50 = "QUOTES";
var GR10 = "Table";
var GR11 = "RSI";
var GR12 = "Stochastic";
var LINE_STYLES = ["Solid", "Dashed", "Dotted"];
var PLACES = ["Top", "Middle", "Bot"];
var inputConfig = [
  { id: "showSnr", type: "bool", title: "SnR", defval: true, group: GR1 },
  { id: "showTL", type: "bool", title: "TrendLine", defval: true, group: GR1 },
  { id: "showZZ", type: "bool", title: "Show Zigzag", defval: false, group: GR1, inline: "1" },
  { id: "zzCol", type: "color", title: "", defval: "#363A45", group: GR1, inline: "1" },
  { id: "showPriceSnr", type: "bool", title: "Show Price", defval: true, group: GR3 },
  { id: "snrType", type: "string", title: "SnR Type", defval: "Swing HiLo", options: ["Volume", "Swing HiLo"], group: GR3 },
  { id: "snrPeriod", type: "int", title: "Swing Period", defval: 20, min: 1, group: GR3 },
  { id: "lStyleSRI", type: "string", title: "Line Style", defval: "Solid", options: LINE_STYLES, group: GR3 },
  { id: "linWidth", type: "int", title: "Linewidth", defval: 1, group: GR3 },
  { id: "lineExtendI", type: "string", title: "Line Extend", defval: "None", options: ["None", "Left", "Right", "Both"], group: GR3 },
  { id: "supCol", type: "color", title: "Support Label", defval: "#363A4500", group: GR3, inline: "1" },
  { id: "supTextCol", type: "color", title: "Text", defval: "#FF5252", group: GR3, inline: "1" },
  { id: "supLineCol", type: "color", title: "Line", defval: "#FF5252", group: GR3, inline: "1" },
  { id: "resCol", type: "color", title: "Ressistance Label", defval: "#363A4500", group: GR3, inline: "2" },
  { id: "resTextCol", type: "color", title: "Text", defval: "#2962FF", group: GR3, inline: "2" },
  { id: "resLineCol", type: "color", title: "Line", defval: "#2962FF", group: GR3, inline: "2" },
  { id: "showPriceTl", type: "bool", title: "Show Price", defval: true, group: GR5 },
  { id: "newestTL", type: "bool", title: "Show Newest", defval: true, group: GR5 },
  { id: "newestBreak", type: "bool", title: "Show Newest Break Only", defval: true, group: GR5 },
  { id: "tlPeriod", type: "int", title: "Trendline Period", defval: 20, group: GR5 },
  { id: "srcI", type: "string", title: "Source", defval: "Close Body", options: ["Close Body", "Shadow"], group: GR5 },
  { id: "lStyleI", type: "string", title: "Line Style", defval: "Dashed", options: LINE_STYLES, group: GR5, inline: "2" },
  { id: "y2Mult", type: "int", title: "Trendline Length", defval: 1, group: GR5, inline: "2" },
  { id: "lWidth", type: "int", title: "Line Width", defval: 1, group: GR5, inline: "1" },
  { id: "lColor", type: "color", title: "", defval: "#363A45", group: GR5, inline: "1" },
  { id: "dash", type: "bool", title: "Dashboard", defval: true, group: GR6 },
  { id: "dashTitle", type: "string", title: "Title", defval: "\u{1F60E} Smarter Dashboard \u{1F60E}", group: GR6 },
  { id: "dashColor", type: "color", title: "Label", defval: "#512DA8A6", group: GR6, inline: "3" },
  { id: "dashTextCol", type: "color", title: "Text", defval: "#FFFFFF", group: GR6, inline: "3" },
  { id: "dashDist", type: "int", title: "Dashboard Distance", defval: 50, group: GR6 },
  { id: "showTable", type: "bool", title: "Show Quotes Table", defval: true, group: GR50 },
  { id: "quote", type: "string", title: "Drop Your Quotes Here", defval: "\u{1F393} Smarter Trade Give Better Pain & Gain \u{1F393}", group: GR50 },
  { id: "tabPosQuote", type: "string", title: "Table Position", defval: "Top", options: PLACES, group: GR50 },
  { id: "tabColor", type: "color", title: "Background", defval: "#512DA8A6", group: GR50 },
  { id: "borderCol", type: "color", title: "Border", defval: "#363A45", group: GR50 },
  { id: "tabTextCol", type: "color", title: "Text", defval: "#FFFFFF", group: GR50 },
  { id: "useTab", type: "bool", title: "Show Table?", defval: true, group: GR10 },
  { id: "tf1", type: "timeframe", title: "Timeframe - A", defval: "", group: GR10 },
  { id: "tf2", type: "timeframe", title: "Timeframe - B", defval: "45", group: GR10 },
  { id: "tf3", type: "timeframe", title: "Timeframe - C", defval: "D", group: GR10 },
  { id: "tabPosI", type: "string", title: "Table Position", defval: "Bot", options: PLACES, group: GR10 },
  { id: "bullCol", type: "color", title: "Oversold", defval: "#4CAF50", group: GR10, inline: "1" },
  { id: "bearCol", type: "color", title: "Overbought", defval: "#FF5252", group: GR10, inline: "1" },
  { id: "neutralCol", type: "color", title: "Not Over", defval: "#BBD9FB", group: GR10, inline: "1" },
  { id: "textCol", type: "color", title: "Text", defval: "#FFFFFF", group: GR10, inline: "1" },
  { id: "textSizeI", type: "string", title: "Text Size", defval: "Small", options: ["Small", "Tiny", "Normal"], group: GR10 },
  { id: "rsiSource", type: "source", title: "RSI -- Source", defval: "close", group: GR11, inline: "1" },
  { id: "rsiPeriod", type: "int", title: "Period", defval: 14, group: GR11, inline: "1" },
  { id: "obRsi", type: "int", title: "Overbought", defval: 80, group: GR11, inline: "2" },
  { id: "osRsi", type: "int", title: "Oversold  ", defval: 20, group: GR11, inline: "2" },
  { id: "stochSource", type: "source", title: "Stochastic -- Source", defval: "close", group: GR12, inline: "2" },
  { id: "stochPeriod", type: "int", title: "Period", defval: 14, group: GR12, inline: "2" },
  { id: "periodK", type: "int", title: "Period -- K", defval: 14, group: GR12, inline: "1" },
  { id: "periodD", type: "int", title: "D", defval: 3, group: GR12, inline: "1" },
  { id: "smoothK", type: "int", title: "Smooth K", defval: 1, group: GR12, inline: "0" },
  { id: "obStoch", type: "int", title: "Overbought", defval: 80, group: GR12, inline: "2" },
  { id: "osStoch", type: "int", title: "Oversold  ", defval: 20, group: GR12, inline: "2" }
];
var plotConfig = [];
var metadata = {
  title: "Smarter SnR",
  shortTitle: "Smarter SnR",
  overlay: true
};
var MAX_OBJECTS = 500;
var LABEL_TEXT = "#363A45";
var BLACK = "#363A45";
var RED = "#FF5252";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
var lineStyleOf = (name) => name === "Solid" ? "solid" : name === "Dashed" ? "dashed" : "dotted";
var positionOf = (place) => place === "Top" ? "top_right" : place === "Bot" ? "bottom_right" : "middle_right";
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Smarter SnR: the table timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data (choose another timeframe or switch "Show Table?" off)`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function levels(bars, cfg, chart) {
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (v) => Series.fromArray(bars, v);
  const vw = (cond, src, occurrence) => A(ta.valuewhen(S(cond.map((c) => c ? 1 : 0)), S(src), occurrence));
  const index = bars.map((_b, i) => i);
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const ms = n > 0 && bars[0].time >= 1e12;
  const time = bars.map((b) => ms ? b.time : b.time * 1e3);
  const dec = str.tostring(mintickOf(chart)).length - 2;
  const factor = math.pow(10, dec);
  const truncate = (v) => isNaN(v) ? NaN : Math.trunc(v * factor) / factor;
  const P = Math.trunc(cfg.snrPeriod);
  const back = (v, k) => v.map((_x, i) => i >= k ? v[i - k] : NaN);
  const ph = A(ta.pivothigh(S(high), P, P)).map(truthy);
  const pl = A(ta.pivotlow(S(low), P, P)).map(truthy);
  const closeP = back(close, P);
  const highP = back(high, P);
  const lowP = back(low, P);
  const either = ph.map((v, i) => v || pl[i]);
  const ph1 = vw(ph, closeP, 1);
  const pl1 = vw(pl, closeP, 1);
  const P1 = vw(either, closeP, 1);
  const barsSince = (cond, count) => vw(cond, index, count).map((v, i) => i - v);
  const windowOf = (cond) => barsSince(cond, 1).map((v) => Math.trunc(Math.max(1, isNaN(v) ? 0 : v)));
  const barPl1 = windowOf(pl);
  const barPh1 = windowOf(ph);
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const highest1 = highP.map((v, i) => highestSite(v, barPl1[i]));
  const lowest1 = lowP.map((v, i) => lowestSite(v, barPh1[i]));
  const highestbars1 = A(ta.highestbars(S(highP), S(barPl1)));
  const lowestbars1 = A(ta.lowestbars(S(lowP), S(barPh1)));
  const h = ph;
  const hA = pl.map((v, i) => v && eq(P1[i], pl1[i]));
  const l = pl;
  const lA = ph.map((v, i) => v && eq(P1[i], ph1[i]));
  const h0 = vw(h, highP, 0);
  const h1 = vw(h, highP, 1);
  const hA0 = vw(hA, highest1, 0);
  const l0 = vw(l, lowP, 0);
  const l1 = vw(l, lowP, 1);
  const lA0 = vw(lA, lowest1, 0);
  const fixPh = hA.map((v, i) => v || h[i]);
  const fixPl = lA.map((v, i) => v || l[i]);
  const lastFixPhClose = vw(fixPh, close, 0);
  const lastHClose = vw(h, close, 0);
  const lastFixPlClose = vw(fixPl, close, 0);
  const lastLClose = vw(l, close, 0);
  const realHigh = lastFixPhClose.map((v, i) => eq(v, lastHClose[i]));
  const realLow = lastFixPlClose.map((v, i) => eq(v, lastLClose[i]));
  const fixPhVal = h0.map((v, i) => realHigh[i] ? v : hA0[i]);
  const fixPlVal = l0.map((v, i) => realLow[i] ? v : lA0[i]);
  const sinceFixPh = barsSince(fixPh, 0);
  const sinceFixPl = barsSince(fixPl, 0);
  const offsetPhAt = (i) => -sinceFixPh[i] + (realHigh[i] ? -P : highestbars1[i] - P);
  const offsetPlAt = (i) => -sinceFixPl[i] + (realLow[i] ? -P : lowestbars1[i] - P);
  const offsetPh = index.map((i) => fixPh[i] || fixPl[i] ? offsetPhAt(i) : NaN);
  const offsetPl = index.map((i) => fixPh[i] || fixPl[i] ? offsetPlAt(i) : NaN);
  const sinceL1 = barsSince(l, 1);
  const sinceH1 = barsSince(h, 1);
  const series3 = (x, xVal, xBar) => [0, 1, 2].map((k) => {
    const since = barsSince(x, k);
    return { price: vw(x, xVal, k).map(truncate), bar: vw(x, xBar, k).map((v, i) => v - since[i]) };
  });
  const supports = series3(fixPl, fixPlVal, offsetPl);
  const resistances = series3(fixPh, fixPhVal, offsetPh);
  const period = Math.trunc(cfg.tlPeriod);
  const srcH = cfg.srcI === "Shadow" ? high : close;
  const srcL = cfg.srcI === "Shadow" ? low : close;
  const phFound = A(ta.pivothigh(S(srcH), period, period)).map(truthy);
  const plFound = A(ta.pivotlow(S(srcL), period, period)).map(truthy);
  const trendline = (found, src, upper2) => {
    const srcBack = back(src, period);
    const val = vw(found, srcBack, 0);
    const val1 = vw(found, srcBack, 1);
    const cond = found.map((v, i) => v && (upper2 ? lt(val[i], val1[i]) : gt(val[i], val1[i])) && cfg.showTL);
    const since1 = barsSince(found, 1);
    const since0 = barsSince(found, 0);
    const timeBack = (i, k) => isNaN(k) ? time[i] : i - k >= 0 ? time[i - k] : NaN;
    const x1 = vw(cond, index.map((i) => cond[i] ? timeBack(i, since1[i] + period) : NaN), 0);
    const x2 = vw(cond, index.map((i) => cond[i] ? timeBack(i, since0[i] + period) : NaN), 0);
    const y1 = vw(cond, val1, 0);
    const y2 = vw(cond, val, 0);
    const slope = vw(cond, index.map((i) => (y2[i] - y1[i]) / (x2[i] - x1[i])), 0);
    const price = index.map((i) => truncate(y2[i] + (time[i] - x2[i]) * slope[i]));
    return { cond, x1, y1, x2, price };
  };
  const upper = trendline(phFound, srcH, true);
  const lower = trendline(plFound, srcL, false);
  const breakUpper = index.map((i) => i > 0 && lt(srcH[i - 1], upper.price[i - 1]) && gt(srcH[i], upper.price[i]));
  const breakLower = index.map((i) => i > 0 && gt(srcL[i - 1], lower.price[i - 1]) && lt(srcL[i], lower.price[i]));
  return {
    time,
    P,
    h,
    hA,
    l,
    lA,
    h1,
    l1,
    hA0,
    lA0,
    fixPhVal,
    fixPlVal,
    offsetPh,
    offsetPl,
    sinceL1,
    sinceH1,
    supports,
    resistances,
    upper,
    lower,
    breakUpper,
    breakLower
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const v = levels(bars, cfg, chart);
  const { P } = v;
  const ms = n > 0 && bars[0].time >= 1e12;
  const chartTf = chartTimeframe(bars, chart).replace(/^1(?=[DWM]$)/, "");
  const rows = cfg.useTab && n > 0 ? [cfg.tf1, cfg.tf2, cfg.tf3].map((tf) => {
    const { htf, latest } = timeframeBars(bars, tf, chart);
    const at = latest[n - 1];
    const S = (fn) => new Series(htf, fn);
    const stoch = ta.stoch(S((b) => b.close), S((b) => b.high), S((b) => b.low), Math.trunc(cfg.periodK));
    const k = ta.sma(stoch, Math.trunc(cfg.smoothK)).toArray();
    const r = ta.rsi(getSourceSeries(htf, cfg.rsiSource), Math.trunc(cfg.rsiPeriod)).toArray();
    const kNow = at >= 0 ? k[at] ?? NaN : NaN;
    const rNow = at >= 0 ? r[at] ?? NaN : NaN;
    return {
      name: tf === "" ? chartTf : tf,
      stoch: gt(kNow, cfg.obStoch) ? "Overbought" : lt(kNow, cfg.osStoch) ? "Oversold" : "Not Over",
      rsi: gt(rNow, cfg.obRsi) ? "Overbought" : lt(rNow, cfg.osRsi) ? "Oversold" : "Not Over"
    };
  }) : [];
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const lineKind = /* @__PURE__ */ new Map();
  const labelOf = /* @__PURE__ */ new Map();
  const newLine = (kind, x1, y1, x2, y2, byTime = false) => {
    const l = line.new(x1, y1, x2, y2, byTime ? "bar_time" : "bar_index");
    lineKind.set(l, kind);
    return l;
  };
  const newLabel = (kind, bar, x, y) => {
    const l = label.new(x, y);
    labelOf.set(l, { kind, bar });
    return l;
  };
  const removeLine = (o) => {
    if (o)
      line.delete(o);
  };
  const removeLabel = (o) => {
    if (o)
      label.delete(o);
  };
  const lastConfirmed = lastBarConfirmedOf(chart);
  const snrLine = [null, null, null, null, null, null];
  const snrLabel = [null, null, null, null, null, null];
  const tlLine = [null, null];
  const tlLabel = [varDrawing(), varDrawing()];
  const breakLabel = [varDrawing(), varDrawing()];
  let dashLabel = null;
  const sides = [...v.supports, ...v.resistances];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (cfg.showZZ) {
      if (v.hA[i]) {
        newLine(0, i + v.offsetPh[i], v.hA0[i], i - P, v.fixPlVal[i]);
        newLine(0, i - v.sinceL1[i] - P, v.l1[i], i + v.offsetPh[i], v.hA0[i]);
      }
      if (v.lA[i]) {
        newLine(0, i + v.offsetPl[i], v.lA0[i], i - P, v.fixPhVal[i]);
        newLine(0, i - v.sinceH1[i] - P, v.h1[i], i + v.offsetPl[i], v.lA0[i]);
      }
      if (v.h[i])
        newLine(0, i - P, v.fixPhVal[i], i + v.offsetPl[i], v.fixPlVal[i]);
      if (v.l[i])
        newLine(0, i - P, v.fixPlVal[i], i + v.offsetPh[i], v.fixPhVal[i]);
    }
    if (truthy(bars[i].close) && cfg.showSnr) {
      for (let k = 0; k < 6; k++) {
        const y = sides[k].price[i];
        const before = snrLine[k];
        snrLine[k] = newLine(k < 3 ? 1 : 2, i + sides[k].bar[i], y, i + 10, y);
        removeLine(before);
        if (cfg.showPriceSnr) {
          const labelBefore = snrLabel[k];
          snrLabel[k] = newLabel(k, i, i + 10, y);
          removeLabel(labelBefore);
        }
      }
    }
    [v.upper, v.lower].forEach((t, side) => {
      if (truthy(bars[i].close) && cfg.newestTL) {
        const before = tlLine[side];
        tlLine[side] = newLine(3, t.x1[i], t.y1[i], v.time[i], t.price[i], true);
        removeLine(before);
      }
      if (t.cond[i] && !cfg.newestTL) {
        const barTimeMs = i > 0 ? v.time[i] - v.time[i - 1] : NaN;
        newLine(3, t.x1[i], t.y1[i], t.x2[i] + cfg.y2Mult * barTimeMs * 25, t.price[i], true);
      }
      if (cfg.showPriceTl) {
        const before = tlLabel[side].value ?? null;
        tlLabel[side].value = newLabel(6 + side, i, i + 10, t.price[i]);
        removeLabel(before);
      }
    });
    if (i < n - 1 || lastConfirmed) {
      [v.breakUpper[i], v.breakLower[i]].forEach((broken, side) => {
        if (!broken)
          return;
        const before = breakLabel[side].value ?? null;
        breakLabel[side].value = newLabel(8 + side, i, i, side === 0 ? bars[i].low : bars[i].high);
        if (cfg.newestBreak)
          removeLabel(before);
      });
    }
    if (cfg.dash) {
      const before = dashLabel;
      dashLabel = newLabel(10, i, i + Math.trunc(cfg.dashDist), bars[i].close);
      removeLabel(before);
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const fromMs = (t) => ms ? t : t / 1e3;
  const snrStyle = lineStyleOf(cfg.lStyleSRI);
  const snrExtend = cfg.lineExtendI === "None" ? "none" : cfg.lineExtendI === "Left" ? "left" : cfg.lineExtendI === "Both" ? "both" : "right";
  const tlStyle = lineStyleOf(cfg.lStyleI);
  const outLines = line.all().filter((l) => ![l.x1, l.y1, l.x2, l.y2].some((c) => isNaN(c))).map((l) => {
    const kind = lineKind.get(l) ?? 0;
    const byTime = l.xloc === "bar_time";
    const time1 = byTime ? fromMs(l.x1) : T(l.x1);
    const time2 = byTime ? fromMs(l.x2) : T(l.x2);
    if (kind === 0)
      return { time1, price1: l.y1, time2, price2: l.y2, color: cfg.zzCol };
    if (kind === 3)
      return { time1, price1: l.y1, time2, price2: l.y2, color: cfg.lColor, style: tlStyle, width: cfg.lWidth };
    return {
      time1,
      price1: l.y1,
      time2,
      price2: l.y2,
      color: kind === 1 ? cfg.supLineCol : cfg.resLineCol,
      style: snrStyle,
      width: cfg.linWidth,
      extend: snrExtend
    };
  });
  const NAMES = ["S1", "S2", "S3", "R1", "R2", "R3"];
  const noneCol = String(color.new(RED, 100));
  const dashText = (i) => {
    const price = (k) => str.tostring(sides[k].price[i]);
    const wave = "\n\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F\u3030\uFE0F";
    const snrText = cfg.showSnr ? `${wave}
Support and Resistance
S1 = ${price(0)}, R1 = ${price(3)}
S2 = ${price(1)}, R2 = ${price(4)}
S3 = ${price(2)}, R3 = ${price(5)}` : "";
    const trendlineText = cfg.showTL ? `${wave}
Trendline Price
\u{1F538} Upper = ${str.tostring(v.upper.price[i])}
\u{1F538} Lower = ${str.tostring(v.lower.price[i])}` : "";
    return cfg.dashTitle + snrText + trendlineText;
  };
  const outLabels = label.all().filter((o) => !isNaN(o.y)).map((o) => {
    const l = { ...labelOf.get(o), y: o.y };
    if (l.kind < 6) {
      return {
        time: T(l.bar + 10),
        price: l.y,
        text: `${NAMES[l.kind]} -> ${str.tostring(l.y)}`,
        color: l.kind < 3 ? cfg.supCol : cfg.resCol,
        style: "label_left",
        textColor: l.kind < 3 ? cfg.supTextCol : cfg.resTextCol
      };
    }
    if (l.kind < 8) {
      return {
        time: T(l.bar + 10),
        price: l.y,
        text: `${l.kind === 6 ? "Upper" : "Lower"} -> ${str.tostring(l.y)}`,
        color: noneCol,
        style: "label_left",
        textColor: l.kind === 6 ? cfg.resTextCol : cfg.supTextCol
      };
    }
    if (l.kind === 8)
      return { time: T(l.bar), price: l.y, text: "\u{1F53C}", color: cfg.resTextCol, style: "label_up", textColor: LABEL_TEXT };
    if (l.kind === 9)
      return { time: T(l.bar), price: l.y, text: "\u{1F53D}", color: cfg.supTextCol, style: "label_down", textColor: LABEL_TEXT };
    return {
      time: T(l.bar + Math.trunc(cfg.dashDist)),
      price: l.y,
      text: dashText(l.bar),
      color: cfg.dashColor,
      style: "label_center",
      textColor: cfg.dashTextCol
    };
  });
  const tables = [];
  if (n > 0) {
    tables.push({
      position: positionOf(cfg.tabPosQuote),
      columns: 1,
      rows: 1,
      bgColor: cfg.tabColor,
      frameColor: cfg.borderCol,
      frameWidth: 1,
      borderColor: cfg.borderCol,
      borderWidth: 1,
      cells: cfg.showTable ? [{ column: 0, row: 0, text: cfg.quote, textColor: cfg.tabTextCol, textSize: "small" }] : []
    });
    const textSize = cfg.textSizeI === "Small" ? "small" : cfg.textSizeI === "Tiny" ? "tiny" : "normal";
    const cell = (column, row, text, bgColor) => ({ column, row, text, textColor: cfg.textCol, textSize, bgColor });
    const stateColor = (state) => state === "Overbought" ? cfg.bearCol : state === "Oversold" ? cfg.bullCol : cfg.neutralCol;
    const cells = [];
    if (rows.length > 0) {
      cells.push(cell(0, 0, "Timeframe", cfg.dashColor), cell(1, 0, "Stochastic", cfg.dashColor), cell(2, 0, "RSI", cfg.dashColor));
      rows.forEach((r, k) => {
        cells.push(cell(0, k + 1, r.name, cfg.dashColor), cell(1, k + 1, r.stoch, stateColor(r.stoch)), cell(2, k + 1, r.rsi, stateColor(r.rsi)));
      });
    }
    tables.push({
      position: positionOf(cfg.tabPosI),
      columns: 50,
      rows: 50,
      bgColor: String(color.new(BLACK, 100)),
      frameColor: BLACK,
      frameWidth: 1,
      borderColor: BLACK,
      borderWidth: 1,
      cells
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: outLines,
    labels: outLabels,
    tables,
    alerts: alertStates(alertConditions, bars, alertFlags(bars, v, lastConfirmed))
  };
}
function alertFlags(bars, v, lastConfirmed) {
  const n = bars.length;
  const close = bars.map((b) => b.close);
  const confirmed = (i) => i < n - 1 || lastConfirmed;
  const any = (lists) => close.map((_c, i) => lists.some((f) => f[i]));
  const sCO = any(v.supports.map((s) => crossedOver(close, s.price)));
  const sCU = any(v.supports.map((s) => crossedUnder(close, s.price)));
  const rCO = any(v.resistances.map((r) => crossedOver(close, r.price)));
  const rCU = any(v.resistances.map((r) => crossedUnder(close, r.price)));
  return [
    v.breakUpper.map((b, i) => b && confirmed(i)),
    v.breakLower.map((b, i) => b && confirmed(i)),
    rCO,
    rCU,
    sCO,
    sCU
  ];
}
var alertConditions = [
  { id: "alert0", title: "Upper Trendline Breaked", message: "Alert Fired!" },
  { id: "alert1", title: "Lower Trendline Breaked", message: "Alert Fired!" },
  { id: "alert2", title: "Close Price Crossover  The Resistance", message: "Alert Fired!" },
  { id: "alert3", title: "Close Price Crossunder The Resistance", message: "Alert Fired!" },
  { id: "alert4", title: "Close Price Crossover  The Support", message: "Alert Fired!" },
  { id: "alert5", title: "Close Price Crossunder The Support", message: "Alert Fired!" }
];
var SmarterSnr = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmarterSnr,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
