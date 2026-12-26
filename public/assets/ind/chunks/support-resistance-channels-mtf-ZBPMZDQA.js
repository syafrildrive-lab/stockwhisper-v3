import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/support-resistance-channels-mtf.ts
import {
  array,
  callsite,
  color,
  math,
  str,
  timeframe,
  resample
} from "oakscriptjs";
var defaultInputs = {
  tf: "D",
  prd: 5,
  loopback: 250,
  channelW: 6,
  minstrength: 2,
  maxnumsr: 6,
  showsrfit: true,
  showtable: true,
  tableposy: "bottom",
  tableposx: "left",
  resCol: "rgba(255, 82, 82, 0.25)",
  supCol: "rgba(0, 230, 118, 0.25)",
  inchCol: "rgba(120, 123, 134, 0.25)"
};
var inputConfig = [
  { id: "tf", type: "timeframe", title: "Higher Time Frame", defval: "D" },
  {
    id: "prd",
    type: "int",
    title: "Pivot Period",
    defval: 5,
    min: 1,
    max: 30,
    tooltip: "Used while calculating Pivot Points, checks left&right bars"
  },
  {
    id: "loopback",
    type: "int",
    title: "Loopback Period",
    defval: 250,
    min: 50,
    max: 400,
    tooltip: "While calculating S/R levels it checks Pivots in Loopback Period"
  },
  {
    id: "channelW",
    type: "float",
    title: "Maximum Channel Width %",
    defval: 6,
    min: 1,
    max: 15,
    tooltip: "Calculated using Highest/Lowest levels in 300 bars"
  },
  {
    id: "minstrength",
    type: "int",
    title: "Minimum Strength",
    defval: 2,
    min: 1,
    tooltip: "Channel must contain at least X Pivot Points"
  },
  {
    id: "maxnumsr",
    type: "int",
    title: "Maximum Number of S/R",
    defval: 6,
    min: 1,
    max: 10,
    tooltip: "Maximum number of Support/Resistance Channels to Show"
  },
  { id: "showsrfit", type: "bool", title: "Show S/Rs that fits the Chart", defval: true },
  { id: "showtable", type: "bool", title: "Show S/R channels in a table", defval: true },
  { id: "tableposy", type: "string", title: "Chart Location", defval: "bottom", options: ["bottom", "middle", "top"], inline: "chartpos" },
  { id: "tableposx", type: "string", title: "", defval: "left", options: ["left", "center", "right"], inline: "chartpos" },
  { id: "resCol", type: "color", title: "Resistance Color", defval: "rgba(255, 82, 82, 0.25)" },
  { id: "supCol", type: "color", title: "Support Color", defval: "rgba(0, 230, 118, 0.25)" },
  { id: "inchCol", type: "color", title: "Color When Price in Channel", defval: "rgba(120, 123, 134, 0.25)" }
];
var plotConfig = [];
var metadata = {
  title: "Support Resistance Channels/Zones Multi Time Frame",
  shortTitle: "SRMTF",
  overlay: true
};
var usesVisibleRange = true;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => a - b <= EPS;
var isZero = (a) => Math.abs(a) <= EPS;
var sameColour = (a, b) => color.r(a) === color.r(b) && color.g(a) === color.g(b) && color.b(a) === color.b(b) && color.t(a) === color.t(b);
function timeframeHighLow(bars, tf, chart) {
  const chartTf = chartTimeframe(bars, chart);
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))
    return bars;
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error("You should choose Time Frame wisely");
  }
  const exchange = securityBars(bars, tf, chart);
  if (exchange)
    return exchange.htf;
  return resample(bars, periodStarts(bars, tf, chart)).bars;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { prd, loopback, minstrength, showsrfit, showtable } = cfg;
  const maxnumsr = cfg.maxnumsr - 1;
  const boxes = [];
  const tables = [];
  const n = bars.length;
  const flags = [new Array(n).fill(false), new Array(n).fill(false)];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    tables,
    alerts: alertStates(alertConditions, bars, flags)
  });
  if (n === 0)
    return result();
  if (loopback < prd * 10) {
    throw new Error("There is not enough candles on Time Frame you choose. You better choose Time Frame wisely");
  }
  const htf = timeframeHighLow(bars, cfg.tf, chart);
  const highs = [];
  const lows = [];
  for (let x = 0; x < loopback; x++) {
    const b = htf[htf.length - 1 - x];
    highs.push(b ? b.high : NaN);
    lows.push(b ? b.low : NaN);
  }
  const pivotvals = [];
  for (let x = prd; x <= highs.length - prd - 1; x++) {
    if (ge(highs[x], array.max(highs.slice(x - prd, x + prd + 1))))
      pivotvals.push(highs[x]);
    if (le(lows[x], array.min(lows.slice(x - prd, x + prd + 1))))
      pivotvals.push(lows[x]);
  }
  const count = pivotvals.length;
  if (count === 0)
    throw new Error("Index 0 is out of bounds, array size is 0");
  const last = n - 1;
  const close = bars[last].close;
  let chartHighest = NaN;
  let chartLowest = NaN;
  if (showsrfit) {
    const range = visibleRangeOf(bars, chart);
    const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
    const visible = range.left <= range.right && bars[range.left].time * toMs >= range.leftTime && bars[range.right].time * toMs <= range.rightTime;
    const visibleBars = visible && range.right === last ? last - range.left + 1 : 1;
    const highestSite = callsite.highest();
    const lowestSite = callsite.lowest();
    for (let i = 0; i < n; i++) {
      const length = i === last ? visibleBars : 1;
      chartHighest = highestSite(bars[i].high, length, i);
      chartLowest = lowestSite(bars[i].low, length, i);
    }
    chartHighest += (chartHighest - chartLowest) * 0.05;
    chartLowest -= (chartHighest - chartLowest) * 0.05;
  }
  const cwidth = (array.max(pivotvals) - array.min(pivotvals)) * cfg.channelW / 100;
  const supres = [];
  for (let x = 0; x < count; x++) {
    let lo = pivotvals[x];
    let hi = lo;
    let numpp = 0;
    for (let y = 0; y < count; y++) {
      const cpp = pivotvals[y];
      const wdth = le(cpp, hi) ? hi - cpp : cpp - lo;
      if (le(wdth, cwidth)) {
        if (le(cpp, hi))
          lo = Math.min(lo, cpp);
        else
          hi = Math.max(hi, cpp);
        numpp += 20;
      }
    }
    supres.push(numpp, hi, lo);
  }
  const inside = (v, h, l) => le(v, h) && ge(v, l);
  for (let x = 0; x < count; x++) {
    const h = supres[x * 3 + 1];
    const l = supres[x * 3 + 2];
    let s = 0;
    for (let y = 0; y <= 499 && last - y >= 0; y++) {
      const b = bars[last - y];
      if (inside(b.high, h, l) || inside(b.low, h, l) || inside(b.open, h, l) || inside(b.close, h, l))
        s++;
    }
    supres[x * 3] += s;
  }
  const suportresistance = new Array(20).fill(0);
  const stren = new Array(10).fill(0);
  let src = 0;
  for (let x = 0; x < count; x++) {
    let stv = -1;
    let stl = -1;
    for (let y = 0; y < count; y++) {
      if (gt(supres[y * 3], stv) && ge(supres[y * 3], minstrength * 20)) {
        stv = supres[y * 3];
        stl = y;
      }
    }
    if (stl >= 0) {
      const hh = supres[stl * 3 + 1];
      const ll = supres[stl * 3 + 2];
      suportresistance[src * 2] = hh;
      suportresistance[src * 2 + 1] = ll;
      stren[src] = supres[stl * 3];
      for (let y = 0; y < count; y++) {
        if (inside(supres[y * 3 + 1], hh, ll) || inside(supres[y * 3 + 2], hh, ll))
          supres[y * 3] = -1;
      }
      src += 1;
      if (src >= 10)
        break;
    }
  }
  for (let x = 0; x <= 8; x++) {
    for (let y = x + 1; y <= 9; y++) {
      if (gt(stren[y], stren[x])) {
        stren[y] = stren[x];
        for (const k of [0, 1]) {
          const tmp = suportresistance[y * 2 + k];
          suportresistance[y * 2 + k] = suportresistance[x * 2 + k];
          suportresistance[x * 2 + k] = tmp;
        }
      }
    }
  }
  const getLevel = (ind) => ind < suportresistance.length && !isZero(suportresistance[ind]) ? suportresistance[ind] : NaN;
  const getColor = (ind) => {
    if (ind >= suportresistance.length || isZero(suportresistance[ind]))
      return null;
    if (gt(suportresistance[ind], close) && gt(suportresistance[ind + 1], close))
      return cfg.resCol;
    if (lt(suportresistance[ind], close) && lt(suportresistance[ind + 1], close))
      return cfg.supCol;
    return cfg.inchCol;
  };
  const cells = [];
  if (showtable) {
    cells.push({
      column: 0,
      row: 0,
      text: `TF:${cfg.tf} Sorted by the Strength`,
      textColor: String(color.rgb(0, 0, 250)),
      bgColor: "#FFEB3B",
      textSize: "auto"
    });
  }
  const mintick = mintickOf(chart);
  let rowindex = 1;
  for (let x = 0; x <= Math.min(9, maxnumsr); x++) {
    const srcol = getColor(x * 2);
    if (srcol === null)
      continue;
    const top = getLevel(x * 2);
    const bottom = getLevel(x * 2 + 1);
    if (!showsrfit || le(bottom, chartHighest) && ge(top, chartLowest)) {
      const time1 = last - 300 >= 0 ? bars[last - 300].time : bars[0].time;
      const time2 = barTime(bars, last + 1);
      if (!Number.isNaN(top) && !Number.isNaN(bottom) && !Number.isNaN(time2)) {
        boxes.push({ time1, price1: top, time2, price2: bottom, borderColor: srcol, borderWidth: 1, extend: "both", bgColor: srcol });
      }
    }
    if (showtable) {
      const isRes = sameColour(srcol, cfg.resCol);
      const textColor = isRes ? "#FFFFFF" : "#363A45";
      const bgColor = String(isRes ? color.rgb(200, 0, 0) : color.rgb(0, 200, 0));
      const texts = [
        str.tostring(rowindex),
        isRes ? "Resistance" : "Support",
        str.tostring(math.round_to_mintick(bottom, mintick)),
        str.tostring(math.round_to_mintick(top, mintick))
      ];
      texts.forEach((text, column) => cells.push({ column, row: rowindex, text, textColor, bgColor, textSize: "auto" }));
      rowindex += 1;
    }
  }
  if (showtable) {
    tables.push({
      position: `${cfg.tableposy}_${cfg.tableposx}`,
      columns: 5,
      rows: 11,
      frameWidth: 1,
      frameColor: "#787B86",
      borderWidth: 1,
      borderColor: "#787B86",
      cells,
      merges: [{ startColumn: 0, startRow: 0, endColumn: 3, endRow: 0 }]
    });
  }
  let notInChannel = true;
  for (let x = 0; x <= Math.min(9, maxnumsr); x++) {
    if (le(close, suportresistance[x * 2]) && ge(close, suportresistance[x * 2 + 1]))
      notInChannel = false;
  }
  if (notInChannel) {
    const close1 = last > 0 ? bars[last - 1].close : NaN;
    for (let x = 0; x <= Math.min(9, maxnumsr); x++) {
      if (le(close1, suportresistance[x * 2]) && gt(close, suportresistance[x * 2]))
        flags[0][last] = true;
      if (ge(close1, suportresistance[x * 2 + 1]) && lt(close, suportresistance[x * 2 + 1]))
        flags[1][last] = true;
    }
  }
  return result();
}
var alertConditions = [
  { id: "alert0", title: "Resistance Broken", message: "Resistance Broken" },
  { id: "alert1", title: "Support Broken", message: "Support Broken" }
];
var SupportResistanceChannelsMtf = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupportResistanceChannelsMtf,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
