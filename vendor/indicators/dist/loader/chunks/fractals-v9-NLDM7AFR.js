import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/fractals-v9.ts
import { timeframe } from "oakscriptjs";
var defaultInputs = {
  showPatterns: true,
  showBarColors: false,
  filterBw: false,
  showHHLL: false,
  timeframe1: "240",
  showTimeFractals1: false,
  repaint: true,
  showChannel1: false,
  showChannel2: false,
  showChannel3: false,
  showZigZag: true
};
var inputConfig = [
  { id: "showPatterns", type: "bool", title: "Show Patterns?", defval: true },
  { id: "showBarColors", type: "bool", title: "Show Bar Colors?", defval: false },
  { id: "filterBw", type: "bool", title: "Filter Bill Williams Fractals?", defval: false },
  { id: "showHHLL", type: "bool", title: "Show HH/LL Pivot labels?", defval: false },
  { id: "timeframe1", type: "string", title: "Timeframe:", defval: "240", inline: "tf" },
  { id: "showTimeFractals1", type: "bool", title: "Show Higher Timeframe Fractals?", defval: false, inline: "tf" },
  { id: "repaint", type: "bool", title: "Repaint?", defval: true, inline: "tf" },
  { id: "showChannel1", type: "bool", title: "1, ", defval: false, inline: "ch" },
  { id: "showChannel2", type: "bool", title: "2, ", defval: false, inline: "ch" },
  { id: "showChannel3", type: "bool", title: "3, Show Channels?", defval: false, inline: "ch" },
  { id: "showZigZag", type: "bool", title: "Show ZigZag?", defval: true }
];
var RED = "#FF5252";
var LIME = "#00E676";
var MAROON = "#880E4F";
var GREEN = "#4CAF50";
var BLACK = "#363A45";
var GRAY = "#787B86";
var SILVER = "#B2B5BE";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "Top Channel 1", color: BLACK, lineWidth: 1 },
  { id: "plot1", title: "Bottom Channel 1", color: BLACK, lineWidth: 1 },
  { id: "plot2", title: "Top Channel 2", color: GRAY, lineWidth: 1 },
  { id: "plot3", title: "Bottom Channel 2", color: GRAY, lineWidth: 1 },
  { id: "plot4", title: "Top Channel 3", color: SILVER, lineWidth: 1 },
  { id: "plot5", title: "Bottom Channel 3", color: SILVER, lineWidth: 1 },
  { id: "plot6", title: "ZigZag", color: BLACK, lineWidth: 1 }
];
var metadata = {
  title: "[RS]Fractals V9",
  shortTitle: "[RS]Fractals V9",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b) || a === Infinity && b === Infinity;
var le = (a, b) => lt(a, b) || eq(a, b);
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    const same = bars.map((_b, i) => i);
    return { htf: bars, group: same, latest: same };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
var NONE = -Infinity;
var PATTERNS = [
  { text: "AB=CD", bearTitle: "ABCD", abc: [0.382, 0.886], bcd: [1.13, 2.618] },
  { text: "Bat", bearTitle: "Bat", xab: [0.382, 0.5], abc: [0.382, 0.886], bcd: [1.618, 2.618], xad: [NONE, 0.886] },
  { text: "Alt Bat", bearTitle: "Alt Bat", xab: [NONE, 0.382], abc: [0.382, 0.886], bcd: [2, 3.618], xad: [NONE, 1.13] },
  { text: "Butterfly", bearTitle: "Butterfly", xab: [NONE, 0.786], abc: [0.382, 0.886], bcd: [1.618, 2.618], xad: [1.27, 1.618] },
  { text: "Gartley", bearTitle: "Gartley", xab: [0.5, 0.618], abc: [0.382, 0.886], bcd: [1.13, 2.618], xad: [0.75, 0.875] },
  { text: "Crab", bearTitle: "Crab", xab: [0.75, 0.875], abc: [0.382, 0.886], bcd: [2, 3.618], xad: [1.5, 1.625] },
  { text: "Shark", bearTitle: "Shark", xab: [0.5, 0.875], abc: [1.13, 1.618], bcd: [1.27, 2.24], xad: [0.88, 1.13] },
  { text: "5-O", bearTitle: "5-O", xab: [1.13, 1.618], abc: [1.618, 2.24], bcd: [0.5, 0.625], xad: [0, 0.236] },
  { text: "Wolf Wave", bearTitle: "Wolf Wave", xab: [1.27, 1.618], abc: [0, 5], bcd: [1.27, 1.618], xad: [0, 5] },
  { text: "Head and Shoulders", bearTitle: "Head and Shoulders", xab: [2, 10], abc: [0.9, 1.1], bcd: [0.236, 0.88], xad: [0.9, 1.1] },
  { text: "Contracting Triangle", bearTitle: "Contracting triangle", xab: [0.382, 0.618], abc: [0.382, 0.618], bcd: [0.382, 0.618], xad: [0.236, 0.764] },
  { text: "Expanding Triangle", bearTitle: "Expanding Triangle", xab: [1.236, 1.618], abc: [1, 1.618], bcd: [1.236, 2], xad: [2, 2.236] }
];
var inRange = (v, r) => r === void 0 || (r[0] === NONE || ge(v, r[0])) && le(v, r[1]);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const needsTimeframe = cfg.showTimeFractals1 || cfg.showChannel3;
  let tfh = new Array(n).fill(NaN);
  let tfl = new Array(n).fill(NaN);
  try {
    const { htf, group, latest } = timeframeBars(bars, cfg.timeframe1, chart);
    const at = cfg.repaint ? group : latest;
    tfh = at.map((g) => g >= 0 ? htf[g].high : NaN);
    tfl = at.map((g) => g >= 0 ? htf[g].low : NaN);
  } catch (e) {
    if (needsTimeframe)
      throw e;
  }
  const top = new Array(n);
  const bot = new Array(n);
  const higherHigh = new Array(n);
  const lowerHigh = new Array(n);
  const higherLow = new Array(n);
  const lowerLow = new Array(n);
  const higherHHigh = new Array(n);
  const lowerLLow = new Array(n);
  const zigzag = new Array(n);
  const bear = PATTERNS.map(() => new Array(n).fill(false));
  const bull = PATTERNS.map(() => new Array(n).fill(false));
  const tops = [];
  const bots = [];
  const zz = [];
  const back = (list, k) => list.length > k ? list[list.length - 1 - k] : NaN;
  let lastHigherHigh = NaN;
  let lastLowerLow = NaN;
  let topCount = NaN;
  let botCount = NaN;
  const prevIs = PATTERNS.map(() => [false, false]);
  for (let i = 0; i < n; i++) {
    const h0 = H(i), h1 = H(i - 1), h2 = H(i - 2), h3 = H(i - 3), h4 = H(i - 4);
    const l0 = L(i), l1 = L(i - 1), l2 = L(i - 2), l3 = L(i - 3), l4 = L(i - 4);
    top[i] = cfg.filterBw ? lt(h4, h3) && lt(h3, h2) && gt(h2, h1) && gt(h1, h0) : lt(h4, h2) && le(h3, h2) && ge(h2, h1) && gt(h2, h0);
    bot[i] = cfg.filterBw ? gt(l4, l3) && gt(l3, l2) && lt(l2, l1) && lt(l1, l0) : gt(l4, l2) && ge(l3, l2) && le(l2, l1) && lt(l2, l0);
    if (top[i])
      tops.push(h2);
    if (bot[i])
      bots.push(l2);
    const t0 = back(tops, 0), t1 = back(tops, 1), t2 = back(tops, 2);
    const b0 = back(bots, 0), b1 = back(bots, 1), b2 = back(bots, 2);
    higherHigh[i] = top[i] && lt(t1, t0) && lt(t2, t0);
    lowerHigh[i] = top[i] && gt(t1, t0) && gt(t2, t0);
    higherLow[i] = bot[i] && lt(b1, b0) && lt(b2, b0);
    lowerLow[i] = bot[i] && gt(b1, b0) && gt(b2, b0);
    if (higherHigh[i])
      lastHigherHigh = h2;
    if (lowerLow[i])
      lastLowerLow = l2;
    higherHHigh[i] = higherHigh[i] && ge(lastHigherHigh, tfh[i]);
    lowerLLow[i] = lowerLow[i] && le(lastLowerLow, tfl[i]);
    const isTop = cfg.showTimeFractals1 ? higherHHigh[i] : top[i];
    const isBot = cfg.showTimeFractals1 ? lowerLLow[i] : bot[i];
    const prevTopCount = topCount;
    const prevBotCount = botCount;
    topCount = isTop ? 0 : topCount + 1;
    botCount = isBot ? 0 : botCount + 1;
    zigzag[i] = isTop && prevTopCount > prevBotCount ? h2 : isBot && prevTopCount < prevBotCount ? l2 : NaN;
    if (truthy(zigzag[i]))
      zz.push(zigzag[i]);
    const x = back(zz, 4), a = back(zz, 3), b = back(zz, 2), c = back(zz, 1), d = back(zz, 0);
    const xab = Math.abs(b - a) / Math.abs(x - a);
    const xad = Math.abs(a - d) / Math.abs(x - a);
    const abc = Math.abs(b - c) / Math.abs(a - b);
    const bcd = Math.abs(c - d) / Math.abs(b - c);
    PATTERNS.forEach((p, k) => {
      const ratios = inRange(xab, p.xab) && inRange(abc, p.abc) && inRange(bcd, p.bcd) && inRange(xad, p.xad);
      const isBear = ratios && gt(d, c);
      const isBull = ratios && lt(d, c);
      bear[k][i] = isBear && !prevIs[k][0];
      bull[k][i] = isBull && !prevIs[k][1];
      prevIs[k] = [isBear, isBull];
    });
  }
  const interval = barInterval(bars);
  const T = (i) => barTime(bars, i, interval);
  const shifted = (f) => {
    const out = [];
    for (let i = 2; i < n; i++)
      out.push({ time: T(i - 2), value: f(i) });
    return out;
  };
  const plots = {
    plot0: shifted((i) => cfg.showChannel1 && top[i] ? H(i - 2) : NaN),
    plot1: shifted((i) => cfg.showChannel1 && bot[i] ? L(i - 2) : NaN),
    plot2: shifted((i) => cfg.showChannel2 && higherHigh[i] ? H(i - 2) : NaN),
    plot3: shifted((i) => cfg.showChannel2 && lowerLow[i] ? L(i - 2) : NaN),
    plot4: shifted((i) => cfg.showChannel3 && higherHHigh[i] ? H(i - 2) : NaN),
    plot5: shifted((i) => cfg.showChannel3 && lowerLLow[i] ? L(i - 2) : NaN),
    plot6: shifted((i) => cfg.showZigZag ? zigzag[i] : NaN)
  };
  const markers = [];
  const barColors = [];
  for (let i = 0; i < n; i++) {
    const at2 = i - 2 >= 0 ? T(i - 2) : null;
    const add = (on, time, m) => {
      if (on && time !== null)
        markers.push({ time, ...m });
    };
    add(top[i], at2, { position: "aboveBar", shape: "triangleDown", color: RED, id: "shape0" });
    add(bot[i], at2, { position: "belowBar", shape: "triangleUp", color: LIME, id: "shape1" });
    add(cfg.showHHLL && higherHigh[i], at2, { position: "aboveBar", shape: "square", color: MAROON, text: "[HH]", id: "shape2" });
    add(cfg.showHHLL && lowerHigh[i], at2, { position: "aboveBar", shape: "square", color: MAROON, text: "[LH]", id: "shape3" });
    add(cfg.showHHLL && higherLow[i], at2, { position: "belowBar", shape: "square", color: GREEN, text: "[HL]", id: "shape4" });
    add(cfg.showHHLL && lowerLow[i], at2, { position: "belowBar", shape: "square", color: GREEN, text: "[LL]", id: "shape5" });
    add(cfg.showTimeFractals1 && higherHHigh[i], at2, { position: "aboveBar", shape: "square", color: MAROON, text: "[TH]", id: "shape6" });
    add(cfg.showTimeFractals1 && lowerLLow[i], at2, { position: "belowBar", shape: "square", color: GREEN, text: "[TL]", id: "shape7" });
    if (cfg.showPatterns) {
      PATTERNS.forEach((p, k) => add(bear[k][i], k < 2 ? at2 : T(i), {
        position: "top",
        shape: "labelDown",
        color: MAROON,
        text: k === 0 ? "\nAB=CD" : p.text,
        textColor: WHITE,
        id: `shape${8 + k}`
      }));
      PATTERNS.forEach((p, k) => add(bull[k][i], T(i), {
        position: "bottom",
        shape: "labelUp",
        color: GREEN,
        text: k === 0 ? "AB=CD\n" : p.text,
        textColor: WHITE,
        id: `shape${20 + k}`
      }));
    }
    if (cfg.showBarColors && at2 !== null) {
      const z = zigzag[i];
      const bc = truthy(z) && eq(H(i - 2), z) ? RED : truthy(z) && eq(L(i - 2), z) ? LIME : SILVER;
      barColors.push({ time: at2, color: bc });
    }
  }
  markers.sort((p, q) => p.time - q.time);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    barColors,
    // all_patterns = bear_patterns and bull_patterns: every pattern flag (bear_abcd and ... and bull_exptria)
    alerts: alertStates(alertConditions, bars, [
      bars.map((_b, i) => bear.every((f) => f[i]) && bull.every((f) => f[i]))
    ])
  };
}
var alertConditions = [
  { id: "alert0", title: "all patterns", message: "The Patterns" }
];
var FractalsV9 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FractalsV9,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
