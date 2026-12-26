import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/angle-attack-follow-line-indicator.ts
import {
  ta,
  taCore,
  math,
  Series,
  color,
  callsite,
  timeframe,
  mapToChart
} from "oakscriptjs";
var NO_FILTER = "NO FILTER HIGHER TIME FRAME";
var FILTER = "FILTER HIGHER TIME FRAME";
var defaultInputs = {
  fl: true,
  bbPeriod: 21,
  bbDeviations: 1,
  useAtrFilter: true,
  atrPeriod: 5,
  flh: true,
  aib: true,
  maType: "SMA",
  res: "240",
  len: 21,
  bbDeviationsHtf: 1,
  atrPeriodHtf: 5,
  source: "close",
  md: true,
  mode: NO_FILTER,
  ac: true,
  angleLookback: 8,
  angleAtrPeriod: 10,
  bsa: true,
  buy0: true,
  sell0: true,
  ota: true,
  addBuy0: true,
  addSell0: true,
  addBuy1: false,
  addSell1: false,
  addBuy2: false,
  addSell2: false,
  otr: true,
  maxLevel1: 40,
  maxLevel2: 65,
  minLevel1: -40,
  minLevel2: -65,
  redBuy0: true,
  redBuy1: true,
  redBuy2: false,
  redBuy3: true,
  redBuy4: false,
  redSell0: true,
  redSell1: true,
  redSell2: false,
  redSell3: true,
  redSell4: false,
  oth: true,
  barColor: true,
  hideLabels: false
};
var MA_TYPES = ["RMA", "SMA", "EMA", "WMA", "VWMA", "SMMA", "KMA", "TMA", "HullMA", "DEMA", "TEMA", "CTI"];
var inputConfig = [
  { id: "fl", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530} FOLLOW LINE CURRENT CHART RESOLUTION \u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "bbPeriod", type: "int", title: "Period", defval: 21, min: 1 },
  { id: "bbDeviations", type: "float", title: "Deviations", defval: 1, min: 0.1, step: 0.05 },
  { id: "useAtrFilter", type: "bool", title: "ATR Filter", defval: true },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 5, min: 1 },
  { id: "flh", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} FOLLOW LINE HIGHER TIME FRAME \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "aib", type: "bool", title: "Activate Indicator Background", defval: true },
  { id: "maType", type: "string", title: "Type Of MA", defval: "SMA", options: MA_TYPES },
  { id: "res", type: "timeframe", title: "Resolution", defval: "240" },
  { id: "len", type: "int", title: "Period", defval: 21 },
  { id: "bbDeviationsHtf", type: "float", title: "Deviations", defval: 1, min: 0.1, step: 0.05 },
  { id: "atrPeriodHtf", type: "int", title: "ATR Period", defval: 5, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "md", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} MODE \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "mode", type: "string", title: "Type Of Mode", defval: NO_FILTER, options: [NO_FILTER, FILTER] },
  { id: "ac", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} ANGLE CONFIGURATION \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "angleLookback", type: "int", title: "Angle Period", defval: 8, min: 1 },
  { id: "angleAtrPeriod", type: "int", title: "ATR Period", defval: 10, min: 1 },
  { id: "bsa", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} BUY/SELL \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "buy0", type: "bool", title: "Buy Change Follow Line", defval: true },
  { id: "sell0", type: "bool", title: "Sell Change Follow Line", defval: true },
  { id: "ota", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} OPTIONS TO ADD \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "addBuy0", type: "bool", title: "Option 1 to Add Buy", defval: true },
  { id: "addSell0", type: "bool", title: "Option 1 to Add Sell", defval: true },
  { id: "addBuy1", type: "bool", title: "Option 2 to Add Buy", defval: false },
  { id: "addSell1", type: "bool", title: "Option 2 to Add Sell", defval: false },
  { id: "addBuy2", type: "bool", title: "Option 3 to Add Buy", defval: false },
  { id: "addSell2", type: "bool", title: "Option 3 to Add Sell", defval: false },
  { id: "otr", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} OPTIONS TO REDUCE \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "maxLevel1", type: "int", title: "Max Angle Level 1", defval: 40, min: 1 },
  { id: "maxLevel2", type: "int", title: "Max Angle Level 2", defval: 65, min: 1 },
  { id: "minLevel1", type: "int", title: "Min Angle Level 1", defval: -40, min: -100 },
  { id: "minLevel2", type: "int", title: "Min Angle Level 2", defval: -65, min: -100 },
  { id: "redBuy0", type: "bool", title: "Option 1 to Reduce Buy Max Angle Level 1", defval: true },
  { id: "redBuy1", type: "bool", title: "Option 2 to Reduce Buy Max Angle Level 2", defval: true },
  { id: "redBuy2", type: "bool", title: "Option 3 to Reduce Buy 2 Bars Above Max Angle Level 2", defval: false },
  { id: "redBuy3", type: "bool", title: "Option 4 to Reduce Buy 3 Bars Above Max Angle Level 2", defval: true },
  { id: "redBuy4", type: "bool", title: "Option 5 to Reduce Buy 4 Bars Above Max Angle Level 2", defval: false },
  { id: "redSell0", type: "bool", title: "Option 1 to Reduce Sell Min Angle Level 1", defval: true },
  { id: "redSell1", type: "bool", title: "Option 2 to Reduce Sell Min Angle Level 1", defval: true },
  { id: "redSell2", type: "bool", title: "Option 3 to Reduce Sell 2 bars Below Min Angle Level 2", defval: false },
  { id: "redSell3", type: "bool", title: "Option 4 to Reduce Sell 3 bars Below Min Angle Level 2", defval: true },
  { id: "redSell4", type: "bool", title: "Option 5 to Reduce Sell 4 bars Below Min Angle Level 2", defval: false },
  { id: "oth", type: "bool", title: "\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530} OTHERS \u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}\u{1F530}", defval: true },
  { id: "barColor", type: "bool", title: "Bar Color?", defval: true },
  { id: "hideLabels", type: "bool", title: "Hide Labels", defval: false }
];
var BLUE = "#2196F3";
var RED = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "Angle Follow Line", color: BLUE, lineWidth: 3 },
  { id: "plot1", title: "Angle Follow Line Histogram", color: BLUE, lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Angle Attack Follow Line Indicator ",
  shortTitle: "AAFLI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(Math.abs(a - b) > EPS);
function sourceOf(bars, name) {
  return bars.map((b) => {
    switch (name) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "volume":
        return b.volume ?? NaN;
      default:
        return b.close;
    }
  });
}
function movingAverage(type, src, bars, length) {
  const n = src.length;
  switch (type) {
    case "RMA":
      return taCore.rma(src, length);
    case "SMA":
      return taCore.sma(src, length);
    case "EMA":
      return taCore.ema(src, length);
    case "WMA":
      return taCore.wma(src, length);
    case "VWMA":
      return taCore.vwma(src, length, bars.map((b) => b.volume ?? NaN));
    case "SMMA": {
      const sma = taCore.sma(src, length);
      const out = new Array(n);
      for (let i = 0; i < n; i++) {
        const prev = i > 0 ? out[i - 1] : NaN;
        out[i] = isNaN(prev) ? sma[i] : (prev * (length - 1) + src[i]) / length;
      }
      return out;
    }
    case "HullMA": {
      const half = taCore.wma(src, length / 2);
      const full = taCore.wma(src, length);
      return taCore.wma(half.map((h, i) => 2 * h - full[i]), Math.round(Math.sqrt(length)));
    }
    case "KMA": {
      const noise = src.map((x, i) => i > 0 ? Math.abs(x - src[i - 1]) : NaN);
      const nnoise = math.sum(noise, length);
      const out = new Array(n);
      for (let i = 0; i < n; i++) {
        const nsignal = Math.abs(src[i] - (i >= length ? src[i - length] : NaN));
        const nefratio = !isNaN(nnoise[i]) && Math.abs(nnoise[i]) > EPS ? nsignal / nnoise[i] : 0;
        const nsmooth = Math.pow(nefratio * (0.666 - 0.0645) + 0.0645, 2);
        const prev = i > 0 && !isNaN(out[i - 1]) ? out[i - 1] : 0;
        out[i] = prev + nsmooth * (src[i] - prev);
      }
      return out;
    }
    case "TMA": {
      const close = bars.map((b) => b.close);
      return taCore.sma(taCore.sma(close, length), length);
    }
    case "DEMA": {
      const e = taCore.ema(src, length);
      const e2 = taCore.ema(e, length);
      return e.map((v, i) => 2 * v - e2[i]);
    }
    case "TEMA": {
      const e1 = taCore.ema(src, length);
      const e2 = taCore.ema(e1, length);
      const e3 = taCore.ema(e2, length);
      return e1.map((v, i) => 3 * v - 3 * e2[i] + e3[i]);
    }
    case "CTI": {
      const cd = 0;
      const di = (length - 1) / 2 + 1;
      const c1 = 2 / (di + 1);
      const c2 = 1 - c1;
      const c3 = 3 * (cd * cd + cd * cd * cd);
      const c4 = -3 * (2 * cd * cd + cd + cd * cd * cd);
      const c5 = 3 * cd + 1 + cd * cd * cd + 3 * cd * cd;
      const z = (v) => isNaN(v) ? 0 : v;
      const out = new Array(n);
      let i1 = NaN;
      let i2 = NaN;
      let i3 = NaN;
      let i4 = NaN;
      let i5 = NaN;
      let i6 = NaN;
      for (let i = 0; i < n; i++) {
        i1 = c1 * src[i] + c2 * z(i1);
        i2 = c1 * i1 + c2 * z(i2);
        i3 = c1 * i2 + c2 * z(i3);
        i4 = c1 * i3 + c2 * z(i4);
        i5 = c1 * i4 + c2 * z(i5);
        i6 = c1 * i5 + c2 * z(i6);
        out[i] = -cd * cd * cd * i6 + c3 * i5 + c4 * i4 + c5 * i3;
      }
      return out;
    }
    default:
      return src.slice();
  }
}
function followLine(n, signal, up, down) {
  const line = new Array(n);
  const trend = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = i > 0 ? line[i - 1] : NaN;
    const s = signal(i);
    let v = 0;
    if (s === 1) {
      v = up(i);
      if (lt(v, prev))
        v = prev;
    } else if (s === -1) {
      v = down(i);
      if (gt(v, prev))
        v = prev;
    } else {
      v = prev;
    }
    line[i] = v;
    let t = i > 0 ? trend[i - 1] : NaN;
    if (gt(v, prev))
      t = 1;
    if (lt(v, prev))
      t = -1;
    trend[i] = t;
  }
  return { line, trend };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  const filterMode = cfg.mode === FILTER;
  const noFilterMode = cfg.mode === NO_FILTER;
  const basis = A(ta.sma(S(close), cfg.bbPeriod));
  const dev = A(ta.stdev(S(close), cfg.bbPeriod));
  const bbSignal = close.map((c, i) => {
    const upper = basis[i] + dev[i] * cfg.bbDeviations;
    const lower = basis[i] - dev[i] * cfg.bbDeviations;
    return gt(c, upper) ? 1 : lt(c, lower) ? -1 : 0;
  });
  const tr = bars.map((b, i) => i === 0 ? b.high - b.low : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)));
  const atrWhen = (sig) => callsite.whenCalled(
    bbSignal.map((s) => cfg.useAtrFilter && s === sig),
    (x) => taCore.rma(x, cfg.atrPeriod),
    tr
  );
  const atrUp = atrWhen(1);
  const atrDown = atrWhen(-1);
  const fl = followLine(
    n,
    (i) => bbSignal[i],
    (i) => cfg.useAtrFilter ? bars[i].low - atrUp[i] : bars[i].low,
    (i) => cfg.useAtrFilter ? bars[i].high + atrDown[i] : bars[i].high
  );
  const trendLine = fl.line;
  const iTrend = fl.trend;
  let iTrendHtf = new Array(n).fill(NaN);
  if (cfg.aib || filterMode) {
    const chartTf = chartTimeframe(bars, chart);
    let htf = bars;
    let toChart = (values) => values;
    if (cfg.res.trim() !== "" && chartTf !== "" && timeframe.in_seconds(cfg.res) !== timeframe.in_seconds(chartTf)) {
      if (timeframe.in_seconds(cfg.res) < timeframe.in_seconds(chartTf)) {
        throw new Error(`Angle Attack Follow Line Indicator: the resolution "${cfg.res}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data (switch off the background, or choose a resolution equal to or above the chart timeframe)`);
      }
      const sec = higherTimeframeBars(bars, cfg.res, chart);
      htf = sec.htf;
      toChart = (values) => mapToChart(values, sec.group, sec.latest, false, false);
    }
    const maMtf = toChart(movingAverage(cfg.maType, sourceOf(htf, cfg.source), htf, cfg.len));
    const closeH = toChart(htf.map((b) => b.close));
    const lowH = toChart(htf.map((b) => b.low));
    const highH = toChart(htf.map((b) => b.high));
    const atrH = toChart(A(ta.atr(htf, cfg.atrPeriodHtf)));
    const devH = A(ta.stdev(S(closeH), cfg.len));
    const flH = followLine(
      n,
      (i) => {
        const upper = maMtf[i] + devH[i] * cfg.bbDeviationsHtf;
        const lower = maMtf[i] - devH[i] * cfg.bbDeviationsHtf;
        return gt(closeH[i], upper) ? 1 : lt(closeH[i], lower) ? -1 : 0;
      },
      (i) => lowH[i] - atrH[i],
      (i) => highH[i] + atrH[i]
    );
    iTrendHtf = flH.trend;
  }
  const rad2degree = 180 / 3.14159265359;
  const atrAngle = A(ta.atr(bars, cfg.angleAtrPeriod));
  const lb = cfg.angleLookback;
  const angle = trendLine.map((v, i) => rad2degree * Math.atan((v - (i >= lb ? trendLine[i - lb] : NaN)) / atrAngle[i]));
  const ang = (i, k) => i - k >= 0 ? angle[i - k] : NaN;
  const markers = [];
  const barColors = [];
  const bgColors = [];
  const plot0 = [];
  const plot1 = [];
  const bgBlue = String(color.new(BLUE, 70));
  const bgRed = String(color.new(RED, 70));
  const { maxLevel1: max1, maxLevel2: max2, minLevel1: min1, minLevel2: min2 } = cfg;
  const flags = [[], [], [], [], [], [], []];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const a = angle[i];
    const trend = iTrend[i];
    const prevTrend = i > 0 ? iTrend[i - 1] : NaN;
    const htfUp = eq(iTrendHtf[i], 1);
    const htfDown = eq(iTrendHtf[i], -1);
    const up = gt(trend, 0);
    const down = lt(trend, 0);
    const flatAfter = (m, dir) => {
      const first = ang(i, m);
      if (!(dir > 0 ? gt(first, 0) : lt(first, 0)))
        return false;
      for (let k = 0; k < m; k++)
        if (!eq(ang(i, k), 0))
          return false;
      return true;
    };
    const beyond = (m, level, dir) => {
      const first = ang(i, m);
      if (!(dir > 0 ? lt(first, level) : gt(first, level)))
        return false;
      for (let k = 0; k < m; k++)
        if (!(dir > 0 ? gt(ang(i, k), level) : lt(ang(i, k), level)))
          return false;
      return true;
    };
    const change = (dir) => dir > 0 ? lt(prevTrend, 0) && gt(trend, 0) : gt(prevTrend, 0) && lt(trend, 0);
    const buy0 = change(1) && cfg.buy0 && noFilterMode;
    const sell0 = change(-1) && cfg.sell0 && noFilterMode;
    const buy0A = change(1) && cfg.buy0 && filterMode && htfUp;
    const sell0A = change(-1) && cfg.sell0 && filterMode && htfDown;
    const addBuy1 = flatAfter(2, 1) && up && cfg.addBuy0 && noFilterMode;
    const addSell1 = flatAfter(2, -1) && down && cfg.addSell0 && noFilterMode;
    const addBuy2 = flatAfter(5, 1) && up && cfg.addBuy1 && noFilterMode;
    const addSell2 = flatAfter(5, -1) && down && cfg.addSell1 && noFilterMode;
    const addBuy3 = flatAfter(8, 1) && up && cfg.addBuy2 && noFilterMode;
    const addSell3 = flatAfter(8, -1) && down && cfg.addSell2 && noFilterMode;
    const addBuy1A = flatAfter(2, 1) && up && cfg.addBuy0 && filterMode && htfUp;
    const addSell1A = flatAfter(2, -1) && down && cfg.addSell0 && filterMode && htfDown;
    const addBuy2A = flatAfter(5, 1) && filterMode && htfUp && cfg.addBuy1;
    const addSell2A = flatAfter(5, -1) && filterMode && htfDown && cfg.addSell1;
    const addBuy3A = flatAfter(8, 1) && filterMode && htfUp && cfg.addBuy2;
    const addSell3A = flatAfter(8, -1) && filterMode && htfDown && cfg.addSell2;
    const modeOk = (dir) => noFilterMode || filterMode && (dir > 0 ? htfUp : htfDown);
    const reduBuy = [
      beyond(1, max1, 1) && cfg.redBuy0,
      beyond(1, max2, 1) && cfg.redBuy1,
      beyond(2, max2, 1) && cfg.redBuy2,
      beyond(3, max2, 1) && cfg.redBuy3,
      beyond(4, max2, 1) && cfg.redBuy4
    ].map((c) => c && modeOk(1));
    const reduSell = [
      beyond(1, min1, -1) && cfg.redSell0,
      beyond(1, min2, -1) && cfg.redSell1,
      beyond(2, min2, -1) && cfg.redSell2,
      beyond(3, min2, -1) && cfg.redSell3,
      beyond(4, min2, -1) && cfg.redSell4
    ].map((c) => c && modeOk(-1));
    const sellF = sell0 || sell0A;
    const buyF = buy0 || buy0A;
    const addSellF = addSell1 || addSell1A || addSell2 || addSell3 || addSell2A || addSell3A;
    const addBuyF = addBuy1 || addBuy1A || addBuy2 || addBuy3 || addBuy2A || addBuy3A;
    const reduBuyF = reduBuy.some((c) => c);
    const reduSellF = reduSell.some((c) => c);
    [sellF, buyF, addSellF, addBuyF, reduBuyF, reduSellF, sellF || buyF || addSellF || addBuyF || reduBuyF || reduSellF].forEach((f, k) => flags[k].push(f));
    const lineColor = up ? BLUE : RED;
    const value = Number.isFinite(a) ? a : NaN;
    plot0.push({ time: t, value, color: lineColor });
    plot1.push({ time: t, value, color: lineColor });
    if (!cfg.hideLabels) {
      const mark = (id, price, sell, col, text) => {
        if (!Number.isFinite(price))
          return;
        markers.push({
          time: t,
          position: sell ? "atPriceTop" : "atPriceBottom",
          price,
          shape: sell ? "labelDown" : "labelUp",
          color: col,
          text,
          textColor: "#FFFFFF",
          size: "tiny",
          id
        });
      };
      if (sellF)
        mark("shape0", 5, true, RED, "Sell");
      if (buyF)
        mark("shape1", -5, false, BLUE, "Buy");
      if (addSellF)
        mark("shape2", a + 5, true, RED, "Add");
      if (addBuyF)
        mark("shape3", a - 5, false, BLUE, "Add");
      reduBuy.forEach((c, k) => {
        if (c)
          mark(`shape${4 + k}`, a + 5, true, BLUE, "Red");
      });
      reduSell.forEach((c, k) => {
        if (c)
          mark(`shape${9 + k}`, a - 5, false, RED, "Red");
      });
    }
    if (cfg.aib && gt(iTrendHtf[i], 0))
      bgColors.push({ time: t, color: bgBlue });
    else if (cfg.aib && lt(iTrendHtf[i], 0))
      bgColors.push({ time: t, color: bgRed });
    barColors.push({ time: t, color: lineColor });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    hlines: [
      { value: max1, options: { title: "Max Angle Level 1", color: BLUE, linestyle: "dotted", linewidth: 1 } },
      { value: max2, options: { title: "Max Angle Level 2", color: BLUE, linestyle: "dotted", linewidth: 1 } },
      { value: min1, options: { title: "Min Angle Level 1", color: RED, linestyle: "dotted", linewidth: 1 } },
      { value: min2, options: { title: "Min Angle Level 2", color: RED, linestyle: "dotted", linewidth: 1 } }
    ],
    markers,
    barColors,
    bgColors,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Sell", message: "Sell" },
  { id: "alert1", title: "Buy", message: "Buy" },
  { id: "alert2", title: "Add Sell", message: "Add Sell" },
  { id: "alert3", title: "Add Buy", message: "Add Buy" },
  { id: "alert4", title: "Reduce Buy", message: "Reduce Buy" },
  { id: "alert5", title: "Reduce Sell", message: "Reduce Sell" },
  { id: "alert6", title: "Buy/Sell/Add/Reduce", message: "Buy/Sell/Add/Reduce" }
];
var AngleAttackFollowLineIndicator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AngleAttackFollowLineIndicator,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
