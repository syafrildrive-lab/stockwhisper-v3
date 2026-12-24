import {
  foregroundColorOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/market-sentiment-technicals.ts
import {
  ta,
  taCore,
  Series,
  color,
  str,
  math,
  timeframe,
  getSourceSeries,
  resample,
  periodsOf
} from "oakscriptjs";
var defaultInputs = {
  indiTf: "Chart",
  hOffset: 17,
  bullColor: "#085def",
  bearColor: "#f10707",
  panelShow: true,
  panelHeight: 3,
  mrktMtrShow: true,
  mrktOscShow: true,
  mrktOscDivergence: "None",
  mrktOscLnWidth: 1,
  mrktOscHeight: 3.5,
  rsiSource: "close",
  rsiLength: 14,
  stochLengthK: 14,
  stochSmoothK: 3,
  stochRsiLengthK: 14,
  stochRsiSmoothK: 3,
  stochRsiSourceRsi: "close",
  stochRsiLengthRsi: 14,
  cciSource: "hlc3",
  cciLength: 20,
  bbpLength: 13,
  maType: "SMA",
  maLength: 20,
  vwapAnchor: "Auto",
  vwapStDev: 2,
  bbType: "SMA",
  bbSource: "close",
  bbLength: 20,
  bbMult: 2,
  stPeriod: 10,
  stFactor: 3,
  lrSource: "close",
  lrLength: 25,
  msLength: 5,
  normSmooth: 3
};
var MA_TYPES = ["SMA", "EMA", "HMA", "RMA", "WMA", "VWMA"];
var G_GENERIC = "Generic Settings";
var G_PANEL = "Indicators Sentiment Panel";
var G_OSC = "Market Sentiment Oscillator";
var G_RSI = "Relative Strength Index Settings";
var G_STOCH = "Stochastic %K Settings";
var G_STOCH_RSI = "Stochastic RSI Fast Settings";
var G_CCI = "Commodity Channel Index Settings";
var G_VWAP = "VWAP Settings";
var G_BB = "Bollinger Bands Settings";
var G_ST = "Supertrend Settings";
var G_LR = "Linear Regression Settings";
var inputConfig = [
  { id: "indiTf", type: "string", title: "Timeframe", defval: "Chart", options: ["Chart", "5 Minutes", "15 Minutes", "1 Hour", "4 Hours", "1 Day", "1 Week", "1 Month"], group: G_GENERIC },
  { id: "hOffset", type: "int", title: "Horizontal Offset", defval: 17, min: 10, max: 360, group: G_GENERIC },
  { id: "bullColor", type: "color", title: "Gradient Colors: Bullish", defval: "#085def", inline: "CSS", group: G_GENERIC },
  { id: "bearColor", type: "color", title: "Bearish", defval: "#f10707", inline: "CSS", group: G_GENERIC },
  { id: "panelShow", type: "bool", title: "Indicators Sentiment Panel", defval: true, group: G_PANEL },
  { id: "panelHeight", type: "int", title: "  Panel Height", defval: 3, min: 2, max: 7, group: G_PANEL },
  { id: "mrktMtrShow", type: "bool", title: "Market Sentiment Meter", defval: true, group: "Market Sentiment Meter" },
  { id: "mrktOscShow", type: "bool", title: "Market Sentiment Oscillator", defval: true, group: G_OSC },
  { id: "mrktOscDivergence", type: "string", title: "  Show Divergence", defval: "None", options: ["Regular", "Hidden", "All", "None"], group: G_OSC },
  { id: "mrktOscLnWidth", type: "int", title: "  Oscillator Line Width", defval: 1, min: 1, group: G_OSC },
  { id: "mrktOscHeight", type: "float", title: "  Oscillator Height", defval: 3.5, min: 0, step: 0.5, group: G_OSC },
  { id: "rsiSource", type: "source", title: "  Source", defval: "close", group: G_RSI },
  { id: "rsiLength", type: "int", title: "  Length", defval: 14, min: 1, group: G_RSI },
  { id: "stochLengthK", type: "int", title: "  Stochastic %K Length", defval: 14, min: 1, group: G_STOCH },
  { id: "stochSmoothK", type: "int", title: "  %K Smoothing", defval: 3, min: 1, group: G_STOCH },
  { id: "stochRsiLengthK", type: "int", title: "  Stochastic Length", defval: 14, min: 1, group: G_STOCH_RSI },
  { id: "stochRsiSmoothK", type: "int", title: "  %K Smoothing", defval: 3, min: 1, group: G_STOCH_RSI },
  { id: "stochRsiSourceRsi", type: "source", title: "  RSI Source", defval: "close", group: G_STOCH_RSI },
  { id: "stochRsiLengthRsi", type: "int", title: "  RSI Length", defval: 14, min: 1, group: G_STOCH_RSI },
  { id: "cciSource", type: "source", title: "  Source", defval: "hlc3", group: G_CCI },
  { id: "cciLength", type: "int", title: "  Length", defval: 20, min: 1, group: G_CCI },
  { id: "bbpLength", type: "int", title: "  Length", defval: 13, min: 1, group: "Bull Bear Power Settings" },
  { id: "maType", type: "string", title: "  Type", defval: "SMA", options: MA_TYPES, group: "MA Settings" },
  { id: "maLength", type: "int", title: "  Length", defval: 20, min: 1, group: "MA Settings" },
  { id: "vwapAnchor", type: "string", title: "  Anchor", defval: "Auto", options: ["Auto", "Day", "Week", "Month", "Quarter", "Year"], group: G_VWAP },
  { id: "vwapStDev", type: "float", title: "  StdDev", defval: 2, min: 1, group: G_VWAP },
  { id: "bbType", type: "string", title: "  Basis Type", defval: "SMA", options: MA_TYPES, group: G_BB },
  { id: "bbSource", type: "source", title: "  Source", defval: "close", group: G_BB },
  { id: "bbLength", type: "int", title: "  Length", defval: 20, min: 1, group: G_BB },
  { id: "bbMult", type: "float", title: "  StdDev", defval: 2, min: 0.01, max: 50, group: G_BB },
  { id: "stPeriod", type: "int", title: "  ATR Length", defval: 10, min: 1, group: G_ST },
  { id: "stFactor", type: "float", title: "  Factor", defval: 3, min: 2, step: 0.1, group: G_ST },
  { id: "lrSource", type: "source", title: "  Source", defval: "close", group: G_LR },
  { id: "lrLength", type: "int", title: "  Length", defval: 25, min: 1, group: G_LR },
  { id: "msLength", type: "int", title: "  Length", defval: 5, min: 1, group: "Market Structure Settings" },
  { id: "normSmooth", type: "int", title: "  Smoothing", defval: 3, min: 1, group: "Normalization Settings - Trend Indicators" }
];
var GRAY = "#787b86";
var LEVEL_CSS = String(color.new(GRAY, 63));
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Overbought Level", color: LEVEL_CSS, lineWidth: 1 },
  { id: "plot2", title: "Equilibrium Level", color: LEVEL_CSS, lineWidth: 1 },
  { id: "plot3", title: "Oversold Level", color: LEVEL_CSS, lineWidth: 1 },
  { id: "plot4", title: "Regular Bullish", color: "#085def", lineWidth: 2, offset: -5 },
  { id: "plot5", title: "Hidden Bullish", color: String(color.new("#085def", 73)), lineWidth: 2, offset: -5 },
  { id: "plot6", title: "Regular Bearish", color: "#f10707", lineWidth: 2, offset: -5 },
  { id: "plot7", title: "Hidden Bearish", color: String(color.new("#f10707", 73)), lineWidth: 2, offset: -5 },
  { id: "plot8", title: "Panel Location", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Market Sentiment Technicals [LuxAlgo]",
  shortTitle: "LuxAlgo - Market Sentiment Technicals",
  overlay: true
};
var LABEL_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var interpolate = (value, valueHigh, valueLow, rangeHigh, rangeLow) => rangeLow + (value - valueLow) * (rangeHigh - rangeLow) / (valueHigh - valueLow);
function timeframeBars(bars, tf, context) {
  const exchange = securityBars(bars, tf, context);
  if (exchange) {
    const htf2 = exchange.htf.map((b, k) => ({ ...b, time: bars[exchange.first[k]].time }));
    return { htf: htf2, latest: exchange.latest };
  }
  const n = bars.length;
  const starts = periodStarts(bars, tf);
  const { bars: grouped, group } = resample(bars, starts);
  const first = [];
  group.forEach((g, i) => {
    if (g === first.length)
      first.push(i);
  });
  const htf = grouped.map((b, k) => ({ ...b, time: bars[first[k]].time }));
  const ms = n > 0 && bars[0].time >= 1e12;
  const weekend = (t) => {
    const wd = new Date(ms ? t : t * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  };
  const interval = barInterval(bars);
  const closes = bars.map((b) => ({ time: b.time + interval }));
  const calendar = bars.some((b) => weekend(b.time)) && closes.some((b) => weekend(b.time));
  const closeStarts = calendar ? periodStarts(closes, tf) : [];
  let lastEnds = true;
  if (!calendar && n > 1) {
    const DAY = 864e5;
    const toMs = (t) => ms ? t : t * 1e3;
    const lastMs = toMs(bars[n - 1].time);
    const day = Math.floor(lastMs / DAY) * DAY;
    let next = lastMs + toMs(interval);
    let sessionOver = true;
    if (toMs(interval) < DAY) {
      let j = n - 2;
      while (j >= 0 && toMs(bars[j].time) >= day)
        j--;
      sessionOver = j < 0 || lastMs - day >= toMs(bars[j].time) % DAY;
    }
    if (sessionOver) {
      next = day + DAY;
      while (weekend(ms ? next : next / 1e3))
        next += DAY;
    }
    const withNext = periodStarts([...bars, { time: ms ? next : next / 1e3 }], tf);
    lastEnds = withNext[n] !== withNext[n - 1];
  }
  const reaches = bars.map((_b, i) => (!calendar || closeStarts[i] !== starts[i]) && (i < n - 1 || lastEnds));
  const { latest } = periodsOf(starts, starts, reaches);
  return { htf, latest };
}
function scoreLeft(value) {
  const steps = [
    [48.5, 13],
    [45.3, 12],
    [45, 11],
    [42, 10],
    [38.63, 9],
    [35.2, 8],
    [33.3, 7],
    [31.5, 6],
    [27.5, 5],
    [23.1, 4],
    [20, 3],
    [15.5, 2],
    [0, 1]
  ];
  for (const [level, score] of steps)
    if (ge(value, level))
      return score;
  return NaN;
}
function scoreRight(value) {
  const steps = [
    [51.6, 0],
    [54.75, 1],
    [55.5, 2],
    [58.1, 3],
    [61.39, 4],
    [64.8, 5],
    [66.5, 6],
    [68.6, 7],
    [72.53, 8],
    [76.3, 9],
    [78.8, 10],
    [82.5, 11],
    [90, 12]
  ];
  for (const [level, score] of steps)
    if (lt(value, level))
      return score;
  return le(value, 100) ? 13 : NaN;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const CHART_FG = foregroundColorOf(chart);
  const TICKER = tickerOf(chart);
  const { bullColor, bearColor, hOffset } = cfg;
  const height = cfg.mrktOscHeight;
  const chartTf = chartTimeframe(bars, chart);
  const period = chartTf.replace(/^1([DWM])$/, "$1");
  const chartInfo = chartTf === "" ? null : timeframe.info(chartTf);
  const chartMinutes = chartTf === "" ? NaN : timeframe.in_seconds(chartTf) / 60;
  const intraday = chartInfo !== null && chartInfo.isintraday;
  const daily = chartInfo !== null && chartInfo.isdaily;
  const weekly = chartInfo !== null && chartInfo.isweekly;
  let tf = period;
  if (cfg.indiTf === "5 Minutes" && chartMinutes <= 5)
    tf = "5";
  else if (cfg.indiTf === "15 Minutes" && chartMinutes <= 15)
    tf = "15";
  else if (cfg.indiTf === "1 Hour" && chartMinutes <= 60)
    tf = "60";
  else if (cfg.indiTf === "4 Hours" && chartMinutes <= 240)
    tf = "240";
  else if (cfg.indiTf === "1 Day" && intraday)
    tf = "D";
  else if (cfg.indiTf === "1 Week" && (daily || intraday))
    tf = "W";
  else if (cfg.indiTf === "1 Month" && (weekly || daily || intraday))
    tf = "M";
  const sameTf = chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
  const { htf: hb, latest } = sameTf ? { htf: bars, latest: bars.map((_b, i) => i) } : timeframeBars(bars, tf, chart);
  const m = hb.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(hb, a);
  const hClose = hb.map((b) => b.close);
  const hHigh = hb.map((b) => b.high);
  const hLow = hb.map((b) => b.low);
  const hVolume = hb.map((b) => b.volume ?? NaN);
  const closeS = S(hClose);
  const src = (s) => getSourceSeries(hb, s);
  const movingAverageValue = (source, length, type) => {
    switch (type) {
      case "SMA":
        return A(ta.sma(source, length));
      case "EMA":
        return A(ta.ema(source, length));
      case "HMA":
        return A(ta.hma(source, length));
      case "RMA":
        return A(ta.rma(source, length));
      case "WMA":
        return A(ta.wma(source, length));
      case "VWMA":
        return A(ta.vwma(source, length, S(hVolume)));
      default:
        return new Array(m).fill(NaN);
    }
  };
  const normalize = (buy, sell) => {
    let os = 0;
    let max = NaN;
    let min = NaN;
    const raw = [];
    for (let k = 0; k < m; k++) {
      const prev = k > 0 ? os : NaN;
      os = buy(k) ? 1 : sell(k) ? -1 : os;
      const c = hClose[k];
      max = os > prev ? c : os < prev ? max : Math.max(c, max);
      min = os < prev ? c : os > prev ? min : Math.min(c, min);
      raw.push((c - min) / (max - min));
    }
    return A(ta.sma(S(raw), cfg.normSmooth)).map((v) => v * 100);
  };
  const stochScore = (stoch) => gt(stoch, 80) ? interpolate(stoch, 100, 80, 100, 75) : gt(stoch, 50) ? interpolate(stoch, 80, 50, 75, 50) : gt(stoch, 20) ? interpolate(stoch, 50, 20, 50, 25) : ge(stoch, 0) ? interpolate(stoch, 20, 0, 25, 0) : NaN;
  const rsiValue = A(ta.rsi(src(cfg.rsiSource), cfg.rsiLength)).map((rsi) => gt(rsi, 70) ? interpolate(rsi, 100, 70, 100, 75) : gt(rsi, 50) ? interpolate(rsi, 70, 50, 75, 50) : gt(rsi, 30) ? interpolate(rsi, 50, 30, 50, 25) : ge(rsi, 0) ? interpolate(rsi, 30, 0, 25, 0) : NaN);
  const stochValue = A(ta.sma(ta.stoch(closeS, S(hHigh), S(hLow), cfg.stochLengthK), cfg.stochSmoothK)).map(stochScore);
  const rsiForStoch = ta.rsi(src(cfg.stochRsiSourceRsi), cfg.stochRsiLengthRsi);
  const stochRsiValue = A(ta.sma(ta.stoch(rsiForStoch, rsiForStoch, rsiForStoch, cfg.stochRsiLengthK), cfg.stochRsiSmoothK)).map(stochScore);
  const cciSrc = A(src(cfg.cciSource));
  const cciMa = A(ta.sma(S(cciSrc), cfg.cciLength));
  const cciDev = A(ta.dev(S(cciSrc), cfg.cciLength));
  const cciValue = cciSrc.map((x, k) => {
    const cci = (x - cciMa[k]) / (0.015 * cciDev[k]);
    if (gt(cci, 100))
      return gt(cci, 300) ? 100 : interpolate(cci, 300, 100, 100, 75);
    if (ge(cci, 0))
      return interpolate(cci, 100, 0, 75, 50);
    if (lt(cci, -100))
      return lt(cci, -300) ? 0 : interpolate(cci, -100, -300, 25, 0);
    if (lt(cci, 0))
      return interpolate(cci, 0, -100, 50, 25);
    return NaN;
  });
  const bbpEma = A(ta.ema(closeS, cfg.bbpLength));
  const bbpRaw = hb.map((b, k) => b.high + b.low - 2 * bbpEma[k]);
  const [, bbpUpperS, bbpLowerS] = ta.bb(S(bbpRaw), 100, 2);
  const bbpUpper = A(bbpUpperS);
  const bbpLower = A(bbpLowerS);
  const bbpValue = bbpRaw.map((bbp, k) => {
    const upper = bbpUpper[k];
    const lower = bbpLower[k];
    if (gt(bbp, upper))
      return gt(bbp, 1.5 * upper) ? 100 : interpolate(bbp, 1.5 * upper, upper, 100, 75);
    if (gt(bbp, 0))
      return interpolate(bbp, upper, 0, 75, 50);
    if (lt(bbp, lower))
      return lt(bbp, 1.5 * lower) ? 0 : interpolate(bbp, lower, 1.5 * lower, 25, 0);
    if (lt(bbp, 0))
      return interpolate(bbp, 0, lower, 50, 25);
    return NaN;
  });
  const maBasis = movingAverageValue(closeS, cfg.maLength, cfg.maType);
  const maValue = normalize((k) => gt(hClose[k], maBasis[k]), (k) => lt(hClose[k], maBasis[k]));
  const tfInfo = chartTf === "" ? null : timeframe.info(sameTf ? chartTf : tf);
  let anchorTf = "";
  switch (cfg.vwapAnchor) {
    case "Auto":
      if (tfInfo === null)
        anchorTf = "";
      else if (tfInfo.isintraday)
        anchorTf = tfInfo.multiplier <= 15 ? "D" : "W";
      else if (tfInfo.isdaily)
        anchorTf = "M";
      else if (tfInfo.isweekly)
        anchorTf = "3M";
      else if (tfInfo.ismonthly)
        anchorTf = "12M";
      break;
    case "Day":
      anchorTf = "D";
      break;
    case "Week":
      anchorTf = "W";
      break;
    case "Month":
      anchorTf = "M";
      break;
    case "Quarter":
      anchorTf = "3M";
      break;
    default:
      anchorTf = "12M";
  }
  let vwapUpper = new Array(m).fill(NaN);
  let vwapLower = new Array(m).fill(NaN);
  if (anchorTf !== "") {
    const anchorStarts = periodStarts(hb, anchorTf, chart && !sameTf ? { ...chart, timeframe: tf } : chart);
    const anchor = anchorStarts.map((s, k) => k > 0 && s !== anchorStarts[k - 1]);
    const [, upper, lower] = taCore.vwap(hClose, hVolume, anchor, cfg.vwapStDev);
    vwapUpper = Array.from(upper, (v) => v ?? NaN);
    vwapLower = Array.from(lower, (v) => v ?? NaN);
  }
  const vwapValue = normalize((k) => gt(hClose[k], vwapUpper[k]), (k) => lt(hClose[k], vwapLower[k]));
  const bbSrc = src(cfg.bbSource);
  const bbBasis = movingAverageValue(bbSrc, cfg.bbLength, cfg.bbType);
  const bbDev = A(ta.stdev(bbSrc, cfg.bbLength)).map((v) => cfg.bbMult * v);
  const bbValue = normalize((k) => gt(hClose[k], bbBasis[k] + bbDev[k]), (k) => lt(hClose[k], bbBasis[k] - bbDev[k]));
  const supertrend = A(ta.supertrend(hb, cfg.stFactor, cfg.stPeriod)[0]);
  const stValue = normalize((k) => gt(hClose[k], supertrend[k]), (k) => lt(hClose[k], supertrend[k]));
  const regValue = A(ta.correlation(src(cfg.lrSource), S(hb.map((_b, k) => k)), cfg.lrLength)).map((v) => 50 * v + 50);
  const ph = A(ta.pivothigh(S(hHigh), cfg.msLength, cfg.msLength));
  const pl = A(ta.pivotlow(S(hLow), cfg.msLength, cfg.msLength));
  const msBull = [];
  const msBear = [];
  {
    let phY = NaN;
    let plY = NaN;
    let phCross = false;
    let plCross = false;
    for (let k = 0; k < m; k++) {
      let bull = false;
      let bear = false;
      if (!isNaN(ph[k])) {
        phY = ph[k];
        phCross = false;
      }
      if (!isNaN(pl[k])) {
        plY = pl[k];
        plCross = false;
      }
      if (gt(hClose[k], phY) && !phCross) {
        phCross = true;
        bull = true;
      }
      if (lt(hClose[k], plY) && !plCross) {
        plCross = true;
        bear = true;
      }
      msBull.push(bull);
      msBear.push(bear);
    }
  }
  const msValue = normalize((k) => msBull[k], (k) => msBear[k]);
  const scores = [rsiValue, stochValue, stochRsiValue, cciValue, bbpValue, maValue, vwapValue, bbValue, stValue, regValue, msValue];
  const VWAP = 6;
  const onChart = (values, i) => latest[i] >= 0 ? values[latest[i]] : NaN;
  const sentiment = [];
  for (let i = 0; i < n; i++) {
    let sum = 0;
    scores.forEach((values, j) => {
      const v = onChart(values, i);
      sum += j === VWAP && isNaN(v) ? 50 : v;
    });
    sentiment.push(sum / scores.length);
  }
  const show = cfg.mrktOscShow;
  const isRegular = cfg.mrktOscDivergence === "All" || cfg.mrktOscDivergence === "Regular";
  const isHidden = cfg.mrktOscDivergence === "All" || cfg.mrktOscDivergence === "Hidden";
  const osc = sentiment.map((v) => height * v / 100);
  const lbR = 5;
  const lbL = 5;
  const rUpper = 60;
  const rLower = 5;
  const C = (a) => Series.fromArray(bars, a);
  const plFound = A(ta.pivotlow(C(osc), lbL, lbR)).map((v) => !isNaN(v));
  const phFound = A(ta.pivothigh(C(osc), lbL, lbR)).map((v) => !isNaN(v));
  const back = (a) => a.map((_v, i) => i >= lbR ? a[i - lbR] : NaN);
  const oscBack = back(osc);
  const lowBack = back(bars.map((b) => b.low));
  const highBack = back(bars.map((b) => b.high));
  const flag = (a) => C(a.map((v) => v ? 1 : 0));
  const prevFlag = (a) => C(a.map((_v, i) => i > 0 && a[i - 1] ? 1 : 0));
  const when = (cond, source) => A(ta.valuewhen(flag(cond), C(source), 1));
  const inRange = (cond) => A(ta.barssince(prevFlag(cond))).map((v) => rLower <= v && v <= rUpper);
  const plInRange = inRange(plFound);
  const phInRange = inRange(phFound);
  const plOsc = when(plFound, oscBack);
  const plLow = when(plFound, lowBack);
  const phOsc = when(phFound, oscBack);
  const phHigh = when(phFound, highBack);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const plot5 = [];
  const plot6 = [];
  const plot7 = [];
  const plot8 = [];
  const markers = [];
  const bullHidden = String(color.new(bullColor, 73));
  const bearHidden = String(color.new(bearColor, 73));
  const bullSolid = String(color.new(bullColor, 0));
  const bearSolid = String(color.new(bearColor, 0));
  const locator = 5.25 + cfg.panelHeight + cfg.panelHeight + 0.5;
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    plot0.push({
      time,
      value: show ? osc[i] : NaN,
      color: String(color.from_gradient(height * sentiment[i], 0, height * 100, bearColor, bullColor) ?? "transparent")
    });
    plot1.push({ time, value: show ? height * 0.75 : NaN });
    plot2.push({ time, value: show ? height * 0.5 : NaN });
    plot3.push({ time, value: show ? height * 0.25 : NaN });
    plot8.push({ time, value: locator, color: "transparent" });
    const oscHL = gt(oscBack[i], plOsc[i]) && plInRange[i];
    const priceLL = lt(lowBack[i], plLow[i]);
    const bullCond = show && isRegular && priceLL && oscHL && plFound[i];
    const oscLL = lt(oscBack[i], plOsc[i]) && plInRange[i];
    const priceHL = gt(lowBack[i], plLow[i]);
    const hiddenBullCond = show && isHidden && priceHL && oscLL && plFound[i];
    const oscLH = lt(oscBack[i], phOsc[i]) && phInRange[i];
    const priceHH = gt(highBack[i], phHigh[i]);
    const bearCond = show && isRegular && priceHH && oscLH && phFound[i];
    const oscHH = gt(oscBack[i], phOsc[i]) && phInRange[i];
    const priceLH = lt(highBack[i], phHigh[i]);
    const hiddenBearCond = show && isHidden && priceLH && oscHH && phFound[i];
    if (i >= lbR) {
      const t = bars[i - lbR].time;
      const price = oscBack[i];
      plot4.push({ time: t, value: plFound[i] ? price : NaN, color: bullCond ? bullColor : "transparent" });
      plot5.push({ time: t, value: plFound[i] ? price : NaN, color: hiddenBullCond ? bullHidden : "transparent" });
      plot6.push({ time: t, value: phFound[i] ? price : NaN, color: bearCond ? bearColor : "transparent" });
      plot7.push({ time: t, value: phFound[i] ? price : NaN, color: hiddenBearCond ? bearHidden : "transparent" });
      if (!isNaN(price)) {
        if (bullCond)
          markers.push({ time: t, id: "shape0", position: "atPriceBottom", price, shape: "labelUp", color: bullSolid });
        if (hiddenBullCond)
          markers.push({ time: t, id: "shape1", position: "atPriceBottom", price, shape: "labelUp", color: bullHidden });
        if (bearCond)
          markers.push({ time: t, id: "shape2", position: "atPriceTop", price, shape: "labelDown", color: bearSolid });
        if (hiddenBearCond)
          markers.push({ time: t, id: "shape3", position: "atPriceTop", price, shape: "labelDown", color: bearHidden });
      }
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const boxes = [];
  const labels = [];
  const lines = [];
  const polylines = [];
  const gradient = (value, top) => String(color.from_gradient(value, 0, top, bearColor, bullColor) ?? "transparent");
  if (n > 0) {
    const last = n - 1;
    const sent = sentiment[last];
    const x0 = hOffset + last;
    if (cfg.panelShow) {
      const size = cfg.panelHeight;
      const offset = 5.25 + cfg.panelHeight;
      const label = (x, y, text, style, textColor, extra = {}) => {
        labels.push({ time: T(x), price: y, text, color: "transparent", style, textColor, ...extra });
      };
      const box = (left, top, right, bottom, borderColor, bgColor) => {
        if ([left, top, right, bottom].some((v) => isNaN(v)))
          return;
        boxes.push({ time1: T(left), price1: top, time2: T(right), price2: bottom, borderColor, bgColor });
      };
      const oscIndies = scores.slice(0, 5).map((values) => onChart(values, last));
      const oscNames = ["R\nS\nI", "%\nK", "S\nT\nR\nS\nI", "C\nC\nI", "B\nB\nP"];
      const oscTitles = ["Relative Strength Index (RSI)", "Stochastic %K", "Stochastic RSI %K", "Commodity Channel Index", "Bull Bear Power"];
      const trendIndies = scores.slice(5).map((values, j) => {
        const v = onChart(values, last);
        return j + 5 === VWAP && isNaN(v) ? 50 : v;
      });
      const trendNames = ["M\nA", "V\nW\nA\nP", "B\nB", "S\nT", "R\nE\nG", "M\nS"];
      const trendTitles = [
        str.format("Moving Average ({0} {1})", cfg.maType, cfg.maLength),
        "Volume Weighted Average Price",
        "Bollinger Bands",
        "Supertrend",
        "Linear Regression",
        "Market Structure"
      ];
      const pSize = oscIndies.length + trendIndies.length;
      const width = 3 * (pSize + 1);
      let tfText = tf;
      if (!/[DWMS]/.test(tf)) {
        const minutes = Number(tf);
        tfText = minutes < 60 ? tf + "m" : str.tostring(minutes / 60) + "H";
      }
      const closeValue = latest[last] >= 0 ? hClose[latest[last]] : NaN;
      label(
        x0 + Math.trunc((width - 1) / 2),
        size + offset + 0.5,
        TICKER + " (" + str.tostring(closeValue) + ") \xB7 " + tfText,
        "label_down",
        CHART_FG
      );
      const level = (score2) => interpolate(score2, 100, 0, size, 0) + offset;
      label(x0, level(75), "Overbought", "label_right", bullColor);
      label(x0, level(50), "Neutral", "label_right", GRAY);
      label(x0, level(25), "Oversold", "label_right", bearColor);
      label(x0 + width, level(75), "Strong Bullish Trend", "label_left", bullColor);
      label(x0 + width, level(50), "Trendless", "label_left", GRAY);
      label(x0 + width, level(25), "Strong Bearish Trend", "label_left", bearColor);
      const levelBox = (score2, css) => {
        const y = offset + interpolate(score2, 100, 0, size, 0);
        box(x0 - 1, y, x0 + width, y, String(color.new(css, 50)), css);
      };
      levelBox(75, bullColor);
      levelBox(50, GRAY);
      levelBox(25, bearColor);
      box(x0, offset + size + 0.5, x0 + width - 1, offset + size + 0.25, String(color.new(GRAY, 73)), String(color.new(GRAY, 83)));
      box(
        x0,
        offset + size + 0.5,
        x0 + math.round((width - 1) * sent / 100),
        offset + size + 0.25,
        String(color.new(CHART_FG, 73)),
        gradient(sent, 100)
      );
      const divider = x0 + 3 + 3 * oscIndies.length - 2;
      box(divider, offset + size * 0.85, divider, offset + size * -0.2, String(color.new(GRAY, 75)), "transparent");
      const score = (title, element) => title + "\n Calculated Score: " + str.tostring(element, "#.##");
      oscIndies.forEach((element, index) => {
        box(
          x0 + 3 * index,
          offset + interpolate(size * 0.5, 1, 0, 1, 0),
          x0 + 3 * index + 2,
          offset + interpolate(size * element, 100, 0, 1, 0),
          "transparent",
          gradient(element, 100)
        );
        label(x0 + 3 * index + 1, offset, oscNames[index], "label_up", CHART_FG, { size: "tiny", tooltip: score(oscTitles[index], element) });
      });
      trendIndies.forEach((element, index) => {
        const x = x0 + 3 + 3 * (oscIndies.length + index);
        box(x, offset + size * 0.5, x + 2, offset + size * (element - 0) / 100, "transparent", gradient(element, 100));
        label(x + 1, offset, trendNames[index], "label_up", CHART_FG, { size: "tiny", tooltip: score(trendTitles[index], element) });
      });
    }
    if (cfg.mrktMtrShow) {
      const radius = 13;
      const coefficient = 0.15;
      const base = 1.1;
      const degrees = -(sent - 100) * 9 / 5;
      const centre = last + hOffset + 17;
      const arc = (k) => base + coefficient * Math.sqrt(Math.pow(radius, 2) - Math.pow(k, 2));
      const line = (x1, y1, x2, y2, css, width, style) => {
        if ([x1, y1, x2, y2].some((v) => isNaN(v)))
          return;
        lines.push({ time1: T(x1), price1: y1, time2: T(x2), price2: y2, color: css, width, ...style ? { style } : {} });
      };
      const circulus = [];
      for (let segment = radius; segment >= 0; segment--) {
        circulus.push({ time: T(centre - segment), price: arc(segment) });
        if (ge(sent, 50) || radius - segment <= scoreLeft(sent)) {
          line(centre - segment, arc(segment), centre - segment - 1, arc(segment + 1), gradient(radius - segment, 26), 5);
        }
      }
      for (let segment = radius; segment >= 0; segment--) {
        circulus.push({ time: T(centre + radius - segment), price: arc(radius - segment) });
        if (gt(sent, 50) && radius - segment < scoreRight(sent)) {
          line(
            centre - segment + radius,
            arc(radius - segment),
            centre - segment + radius + 1,
            arc(radius - segment + 1),
            gradient(2 * radius - segment - 1, 26),
            5
          );
        }
      }
      polylines.push({ points: circulus, curved: false, closed: false, lineColor: String(color.new(CHART_FG, 73)), lineWidth: 5 });
      const rad = math.toradians(degrees);
      const needleX = centre + math.round((radius - 3) * Math.cos(rad));
      const needleY = base + coefficient * ((radius - 3) * Math.sin(rad));
      line(centre, base + coefficient, needleX, needleY, String(color.new(CHART_FG, 50)), 3);
      line(centre, base + coefficient, needleX, needleY, String(color.new(CHART_FG, 15)), 1, "arrow_right");
      labels.push({
        time: T(centre),
        price: base + coefficient,
        text: "",
        color: String(color.new(CHART_FG, 15)),
        style: "circle",
        textColor: LABEL_TEXT,
        size: "auto",
        tooltip: str.tostring(sent, "#.#")
      });
      const mark = (angle, text, style, textColor) => {
        const a = math.toradians(angle);
        labels.push({
          time: T(centre + math.round(radius * Math.cos(a))),
          price: base + coefficient * (radius * Math.sin(a)),
          text,
          color: "transparent",
          style,
          textColor
        });
      };
      mark(160, "Strong\nBearish", "label_right", le(sent, 20) ? bearColor : GRAY);
      mark(130, "Bearish", "label_lower_right", gt(sent, 20) && le(sent, 40) ? bearColor : GRAY);
      mark(90, "Neutral", "label_down", gt(sent, 40) && le(sent, 60) ? CHART_FG : GRAY);
      mark(50, "Bullish", "label_lower_left", gt(sent, 60) && le(sent, 80) ? bullColor : GRAY);
      mark(20, "Strong\nBullish", "label_left", gt(sent, 80) ? bullColor : GRAY);
    }
  }
  const fillN = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6, plot7, plot8 },
    fills: [
      {
        plot1: "plot0",
        plot2: "plot2",
        options: { title: "Bullish Gradient Fill" },
        gradient: {
          topValue: fillN(height * 1),
          bottomValue: fillN(height * 0.5),
          topColor: fillN(String(color.new(bullColor, 0))),
          bottomColor: fillN(String(color.new(bullColor, 100)))
        }
      },
      {
        plot1: "plot0",
        plot2: "plot2",
        options: { title: "Bearish Gradient Fill" },
        gradient: {
          topValue: fillN(height * 0.5),
          bottomValue: fillN(height * 0),
          topColor: fillN(String(color.new(bearColor, 100))),
          bottomColor: fillN(String(color.new(bearColor, 0)))
        }
      }
    ],
    markers,
    boxes,
    labels,
    lines,
    polylines
  };
}
var MarketSentimentTechnicals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketSentimentTechnicals,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
