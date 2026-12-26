import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-cipher-b.ts
import {
  ta,
  taStep,
  getSourceSeries,
  math,
  color,
  timeframe,
  heikinAshi,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  wtChannelLen: 9,
  wtAvgLen: 12,
  wtMALen: 3,
  rsiMFIPeriod: 60,
  rsiMFIMult: 150,
  rsiMFIPosY: 2.5,
  obLevel: 53,
  obLevel2: 60,
  obLevel3: 100,
  osLevel: -53,
  osLevel2: -60,
  osLevel3: -75,
  wtBuyShow: true,
  wtGoldShow: true,
  wtSellShow: true,
  wtDivShow: true,
  wtShowDiv: true,
  wtDivOBLevel: 45,
  wtDivOSLevel: -65,
  wtDivOBLevel_add: 15,
  wtDivOSLevel_add: -40,
  rsiLen: 14,
  rsiShowDiv: false,
  rsiDivOBLevel: 60,
  rsiDivOSLevel: 30,
  stochShow: true,
  stochUseLog: true,
  stochAvg: false,
  stochLen: 14,
  stochRsiLen: 14,
  stochKSmooth: 3,
  stochDSmooth: 3,
  stochShowDiv: false,
  sommiFlagShow: false,
  sommiVwapTF: "720",
  sommiVwapBearLevel: 0,
  sommiVwapBullLevel: 0,
  soomiFlagWTBearLevel: 0,
  soomiFlagWTBullLevel: 0,
  soomiRSIMFIBearLevel: 0,
  soomiRSIMFIBullLevel: 0,
  sommiDiamondShow: false,
  sommiHTCRes: "60",
  sommiHTCRes2: "240",
  soomiDiamondWTBearLevel: 0,
  soomiDiamondWTBullLevel: 0
};
var inputConfig = [
  { id: "wtChannelLen", type: "int", title: "WT Channel Length", defval: 9, min: 1 },
  { id: "wtAvgLen", type: "int", title: "WT Average Length", defval: 12, min: 1 },
  { id: "wtMALen", type: "int", title: "WT MA Length", defval: 3, min: 1 },
  { id: "rsiMFIPeriod", type: "int", title: "MFI Period", defval: 60, min: 1 },
  { id: "rsiMFIMult", type: "float", title: "MFI Area multiplier", defval: 150, min: 1 },
  { id: "rsiMFIPosY", type: "float", title: "MFI Area Y Pos", defval: 2.5 },
  { id: "obLevel", type: "int", title: "WT Overbought Level 1", defval: 53 },
  { id: "obLevel2", type: "int", title: "WT Overbought Level 2", defval: 60 },
  { id: "obLevel3", type: "int", title: "WT Overbought Level 3", defval: 100 },
  { id: "osLevel", type: "int", title: "WT Oversold Level 1", defval: -53 },
  { id: "osLevel2", type: "int", title: "WT Oversold Level 2", defval: -60 },
  { id: "osLevel3", type: "int", title: "WT Oversold Level 3", defval: -75 },
  { id: "wtBuyShow", type: "bool", title: "Show Buy dots", defval: true },
  { id: "wtGoldShow", type: "bool", title: "Show Gold dots", defval: true },
  { id: "wtSellShow", type: "bool", title: "Show Sell dots", defval: true },
  { id: "wtDivShow", type: "bool", title: "Show Div. dots", defval: true },
  { id: "wtShowDiv", type: "bool", title: "Show WT Regular Divergences", defval: true },
  { id: "wtDivOBLevel", type: "int", title: "WT Bearish Divergence min", defval: 45 },
  { id: "wtDivOSLevel", type: "int", title: "WT Bullish Divergence min", defval: -65 },
  { id: "wtDivOBLevel_add", type: "int", title: "WT 2nd Bearish Divergence", defval: 15 },
  { id: "wtDivOSLevel_add", type: "int", title: "WT 2nd Bullish Divergence 15 min", defval: -40 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiShowDiv", type: "bool", title: "Show RSI Regular Divergences", defval: false },
  { id: "rsiDivOBLevel", type: "int", title: "RSI Bearish Divergence min", defval: 60 },
  { id: "rsiDivOSLevel", type: "int", title: "RSI Bullish Divergence min", defval: 30 },
  { id: "stochShow", type: "bool", title: "Show Stochastic RSI", defval: true },
  { id: "stochUseLog", type: "bool", title: " Use Log?", defval: true },
  { id: "stochAvg", type: "bool", title: "Use Average of both K & D", defval: false },
  { id: "stochLen", type: "int", title: "Stochastic RSI Length", defval: 14 },
  { id: "stochRsiLen", type: "int", title: "RSI Length ", defval: 14 },
  { id: "stochKSmooth", type: "int", title: "Stochastic RSI K Smooth", defval: 3 },
  { id: "stochDSmooth", type: "int", title: "Stochastic RSI D Smooth", defval: 3 },
  { id: "stochShowDiv", type: "bool", title: "Show Stoch Regular Divergences", defval: false },
  { id: "sommiFlagShow", type: "bool", title: "Show Sommi flag", defval: false },
  { id: "sommiVwapTF", type: "string", title: "Sommi F. Wave timeframe", defval: "720" },
  { id: "sommiVwapBearLevel", type: "int", title: "F. Wave Bear Level (less than)", defval: 0 },
  { id: "sommiVwapBullLevel", type: "int", title: "F. Wave Bull Level (more than)", defval: 0 },
  { id: "soomiFlagWTBearLevel", type: "int", title: "WT Bear Level (more than)", defval: 0 },
  { id: "soomiFlagWTBullLevel", type: "int", title: "WT Bull Level (less than)", defval: 0 },
  { id: "soomiRSIMFIBearLevel", type: "int", title: "Money flow Bear Level (less than)", defval: 0 },
  { id: "soomiRSIMFIBullLevel", type: "int", title: "Money flow Bull Level (more than)", defval: 0 },
  { id: "sommiDiamondShow", type: "bool", title: "Show Sommi diamond", defval: false },
  { id: "sommiHTCRes", type: "string", title: "HTF Candle Res. 1", defval: "60" },
  { id: "sommiHTCRes2", type: "string", title: "HTF Candle Res. 2", defval: "240" },
  { id: "soomiDiamondWTBearLevel", type: "int", title: "WT Bear Level (More than)", defval: 0 },
  { id: "soomiDiamondWTBullLevel", type: "int", title: "WT Bull Level (Less than)", defval: 0 }
];
var plotConfig = [
  { id: "wt1", title: "WT Wave 1", color: "#4994EC", lineWidth: 2, style: "area" },
  { id: "wt2", title: "WT Wave 2", color: "#1F1559", lineWidth: 1, style: "area" },
  { id: "vwap", title: "VWAP (WT1-WT2)", color: "#FFFFFF80", lineWidth: 2, style: "area" },
  { id: "mfiArea", title: "MFI Area", color: "#3EE145", lineWidth: 1, style: "area" },
  { id: "crossDot", title: "Cross Dot", color: "#00FF00", lineWidth: 3, style: "circles" },
  { id: "crossLine", title: "Cross Line", color: "#000000", lineWidth: 5 },
  { id: "mfiBarTop", title: "MFI Bar TOP Line", color: "transparent", lineWidth: 1 },
  { id: "mfiBarBottom", title: "MFI Bar BOTTOM Line", color: "transparent", lineWidth: 1 },
  { id: "stochK", title: "Stoch K", color: String(color.new("#21baf3", 70)), lineWidth: 2 },
  { id: "stochD", title: "Stoch D", color: String(color.new("#673ab7", 90)), lineWidth: 1 }
];
var metadata = {
  title: "Market Cipher B",
  shortTitle: "MCB",
  overlay: false
};
var COLOR_RED = "#ff0000";
var COLOR_GREEN = "#3fff00";
var COLOR_ORANGE = "#e2a400";
var COLOR_PINK = "#ff00f0";
var COLOR_BLUELIGHT = "#31c0ff";
var num = (a) => a.map((v) => v == null ? NaN : v);
function waveTrend(bars, chlen, avg, malen) {
  const hlc3 = getSourceSeries(bars, "hlc3");
  const esa = ta.ema(hlc3, chlen);
  const de = ta.ema(math.abs(hlc3.sub(esa)), chlen);
  const ci = hlc3.sub(esa).div(de.mul(0.015));
  const wt1 = ta.ema(ci, avg);
  const wt2 = ta.sma(wt1, malen);
  return { wt1: num(wt1.toArray()), wt2: num(wt2.toArray()) };
}
var Divs = class {
  constructor(topLimit, botLimit, useLimits) {
    this.topLimit = topLimit;
    this.botLimit = botLimit;
    this.useLimits = useLimits;
  }
  src = [];
  vwHigh = [];
  vwHighPrice = [];
  vwLow = [];
  vwLowPrice = [];
  fractalBot = [];
  lowPrev = [];
  bearSignal = [];
  bullSignal = [];
  get series() {
    return [this.src, this.vwHigh, this.vwHighPrice, this.vwLow, this.vwLowPrice, this.fractalBot, this.lowPrev, this.bearSignal, this.bullSignal];
  }
  bar(i, value, bars) {
    const { src, vwHigh, vwHighPrice, vwLow, vwLowPrice, useLimits } = this;
    src[i] = value;
    const at = (a, k) => k >= 0 ? a[k] : NaN;
    const s0 = value, s1 = at(src, i - 1), s2 = at(src, i - 2), s3 = at(src, i - 3), s4 = at(src, i - 4);
    const top = s4 < s2 && s3 < s2 && s2 > s1 && s2 > s0;
    const bot = s4 > s2 && s3 > s2 && s2 < s1 && s2 < s0;
    const fractalize = top ? 1 : bot ? -1 : 0;
    const ft = fractalize > 0 && (useLimits ? s2 >= this.topLimit : true) ? s2 : NaN;
    const fb = fractalize < 0 && (useLimits ? s2 <= this.botLimit : true) ? s2 : NaN;
    const fractalTop = !Number.isNaN(ft) && ft !== 0;
    const fractalBot = !Number.isNaN(fb) && fb !== 0;
    this.fractalBot[i] = fractalBot;
    const high2 = i >= 2 ? bars[i - 2].high : NaN;
    const low2 = i >= 2 ? bars[i - 2].low : NaN;
    vwHigh[i] = fractalTop ? s2 : i > 0 ? vwHigh[i - 1] : NaN;
    vwHighPrice[i] = fractalTop ? high2 : i > 0 ? vwHighPrice[i - 1] : NaN;
    vwLow[i] = fractalBot ? s2 : i > 0 ? vwLow[i - 1] : NaN;
    vwLowPrice[i] = fractalBot ? low2 : i > 0 ? vwLowPrice[i - 1] : NaN;
    const highPrev = at(vwHigh, i - 2);
    const highPrice = at(vwHighPrice, i - 2);
    const lowPrev = at(vwLow, i - 2);
    this.lowPrev[i] = lowPrev;
    const lowPrice = at(vwLowPrice, i - 2);
    this.bearSignal[i] = fractalTop && high2 > highPrice && s2 < highPrev;
    this.bullSignal[i] = fractalBot && low2 < lowPrice && s2 > lowPrev;
  }
};
function smaAt(src, i, len) {
  if (i < len - 1)
    return NaN;
  let sum = 0;
  for (let j = i - len + 1; j <= i; j++)
    sum += src[j];
  return sum / len;
}
function stochAt(src, i, len) {
  if (i < len - 1)
    return NaN;
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = i - len + 1; j <= i; j++) {
    if (Number.isNaN(src[j]))
      return NaN;
    lo = Math.min(lo, src[j]);
    hi = Math.max(hi, src[j]);
  }
  return hi - lo > 0 ? 100 * (src[i] - lo) / (hi - lo) : NaN;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const {
    wtChannelLen,
    wtAvgLen,
    wtMALen,
    rsiMFIPeriod,
    rsiMFIMult,
    rsiMFIPosY,
    obLevel,
    obLevel2,
    obLevel3,
    osLevel,
    osLevel2,
    osLevel3
  } = cfg;
  const hlc3 = barSource("hlc3");
  const warmup = wtChannelLen + wtAvgLen;
  const mfiWarmup = rsiMFIPeriod;
  const toVal = (v, i, wu) => {
    if (v == null || i < wu || !isFinite(v))
      return NaN;
    return v;
  };
  const buyCircle = String(color.new(COLOR_GREEN, 50));
  const sellCircle = String(color.new(COLOR_RED, 50));
  const gold = String(color.new(COLOR_ORANGE, 15));
  return {
    init() {
      const esa = taStep.ema(wtChannelLen);
      const de = taStep.ema(wtChannelLen);
      const wt1Ema = taStep.ema(wtAvgLen);
      const wt2Sma = taStep.sma();
      const mfiSma = taStep.sma();
      const rsiStep = taStep.rsi(cfg.rsiLen);
      const stochRsiStep = taStep.rsi(cfg.stochRsiLen);
      const divs = [
        new Divs(cfg.wtDivOBLevel, cfg.wtDivOSLevel, true),
        new Divs(cfg.wtDivOBLevel_add, cfg.wtDivOSLevel_add, true),
        new Divs(cfg.rsiDivOBLevel, cfg.rsiDivOSLevel, true),
        new Divs(0, 0, false)
      ];
      const s = {
        esa,
        de,
        wt1Ema,
        wt2Sma,
        mfiSma,
        rsiStep,
        stochRsiStep,
        wt1: [],
        wt2: [],
        rsi: [],
        rsiMFI: [],
        stochRsi: [],
        stochRaw: [],
        kk: [],
        stochK: [],
        stochD: [],
        rsiWhen: [],
        cross: [],
        crossUp: [],
        crossDown: [],
        divs,
        wt1Plot: [],
        wt2Plot: [],
        vwapPlot: [],
        mfiPlot: [],
        crossDotPlot: [],
        crossLinePlot: [],
        mfiBarTop: [],
        mfiBarBottom: [],
        mfiBarColors: [],
        stochKPlot: [],
        stochDPlot: [],
        kdColors: [],
        marksA: [],
        marksB: [],
        flags: [[], [], [], null, [], null, [], [], []],
        steps: [esa, de, wt1Ema, wt2Sma, mfiSma, rsiStep, stochRsiStep],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [
        s.wt1,
        s.wt2,
        s.rsi,
        s.rsiMFI,
        s.stochRsi,
        s.stochRaw,
        s.kk,
        s.stochK,
        s.stochD,
        s.rsiWhen,
        s.cross,
        s.crossUp,
        s.crossDown,
        ...divs.flatMap((d) => d.series),
        s.wt1Plot,
        s.wt2Plot,
        s.vwapPlot,
        s.mfiPlot,
        s.crossDotPlot,
        s.crossLinePlot,
        s.mfiBarTop,
        s.mfiBarBottom,
        s.mfiBarColors,
        s.stochKPlot,
        s.stochDPlot,
        s.kdColors,
        s.marksA,
        s.marksB,
        ...s.flags.filter((f) => f !== null)
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = hlc3(b);
      const esa = s.esa.step(src);
      const de = s.de.step(Math.abs(src - esa));
      const ci = (src - esa) / (de * 0.015);
      const c1 = s.wt1Ema.step(ci);
      const c2 = s.wt2Sma.step(c1, wtMALen);
      s.wt1[i] = c1;
      s.wt2[i] = c2;
      const range = b.high - b.low;
      const mfiRaw = range > 0 ? (b.close - b.open) / range * rsiMFIMult : 0;
      const mfi = s.mfiSma.step(mfiRaw, rsiMFIPeriod);
      s.wt1Plot[i] = { time, value: toVal(c1, i, warmup) };
      s.wt2Plot[i] = { time, value: toVal(c2, i, warmup) };
      s.vwapPlot[i] = isNaN(c1) || isNaN(c2) || i < warmup ? { time, value: NaN } : { time, value: c1 - c2 };
      const val = toVal(mfi, i, mfiWarmup) - rsiMFIPosY;
      const rsiMFI = isFinite(val) ? val : NaN;
      s.mfiPlot[i] = { time, value: rsiMFI, color: val > 0 ? "#3EE14580" : "#FF3D2E80" };
      s.rsiMFI[i] = rsiMFI;
      const p1 = i > 0 ? s.wt1[i - 1] : NaN;
      const p2 = i > 0 ? s.wt2[i - 1] : NaN;
      if (i < warmup + 1 || isNaN(c1) || isNaN(c2) || isNaN(p1) || isNaN(p2)) {
        s.crossDotPlot[i] = { time, value: NaN };
        s.crossLinePlot[i] = { time, value: NaN };
      } else if (p1 <= p2 && c1 > c2 || p1 >= p2 && c1 < c2) {
        s.crossLinePlot[i] = { time, value: c2 };
        s.crossDotPlot[i] = { time, value: c2, color: c2 - c1 > 0 ? "#FF5252" : "#00E676" };
      } else {
        s.crossDotPlot[i] = { time, value: NaN };
        s.crossLinePlot[i] = { time, value: NaN };
      }
      const rsi = s.rsiStep.step(b.close);
      s.rsi[i] = rsi;
      s.stochRsi[i] = s.stochRsiStep.step(cfg.stochUseLog ? Math.log(b.close) : b.close);
      s.stochRaw[i] = stochAt(s.stochRsi, i, cfg.stochLen);
      const kk = smaAt(s.stochRaw, i, cfg.stochKSmooth);
      s.kk[i] = kk;
      const stochD = smaAt(s.kk, i, cfg.stochDSmooth);
      s.stochD[i] = stochD;
      const stochK = cfg.stochAvg ? (kk + stochD) / 2 : kk;
      s.stochK[i] = stochK;
      const [wtDiv, wtDivAdd, rsiDiv, stochDiv] = s.divs;
      wtDiv.bar(i, c2, bars);
      wtDivAdd.bar(i, c2, bars);
      rsiDiv.bar(i, rsi, bars);
      stochDiv.bar(i, stochK, bars);
      s.rsiWhen[i] = wtDiv.fractalBot[i] ? i >= 2 ? s.rsi[i - 2] : NaN : i > 0 ? s.rsiWhen[i - 1] : NaN;
      const wtCross = c1 > c2 && p1 <= p2 || c1 < c2 && p1 >= p2;
      const wtCrossUp = c2 - c1 <= 0;
      const wtCrossDown = c2 - c1 >= 0;
      s.cross[i] = wtCross;
      s.crossUp[i] = wtCrossUp;
      s.crossDown[i] = wtCrossDown;
      const buySignal = wtCross && wtCrossUp && c2 <= osLevel;
      const sellSignal = wtCross && wtCrossDown && c2 >= obLevel;
      const buySignalDiv = cfg.wtShowDiv && wtDiv.bullSignal[i] || cfg.wtShowDiv && wtDivAdd.bullSignal[i] || cfg.stochShowDiv && stochDiv.bullSignal[i] || cfg.rsiShowDiv && rsiDiv.bullSignal[i];
      const sellSignalDiv = cfg.wtShowDiv && wtDiv.bearSignal[i] || cfg.wtShowDiv && wtDivAdd.bearSignal[i] || cfg.stochShowDiv && stochDiv.bearSignal[i] || cfg.rsiShowDiv && rsiDiv.bearSignal[i];
      const lastRsi = i >= 2 ? s.rsiWhen[i - 2] : NaN;
      const wtLowPrev = wtDiv.lowPrev[i];
      const wtGoldBuy = (cfg.wtShowDiv && wtDiv.bullSignal[i] || cfg.rsiShowDiv && rsiDiv.bullSignal[i]) && wtLowPrev <= osLevel3 && c2 > osLevel3 && wtLowPrev - c2 <= -5 && lastRsi < 30;
      const f = s.flags;
      f[0][i] = buySignal;
      f[1][i] = buySignalDiv;
      f[2][i] = wtGoldBuy;
      f[4][i] = wtCross && wtCrossUp;
      f[6][i] = sellSignal;
      f[7][i] = sellSignalDiv;
      f[8][i] = wtCross && wtCrossDown;
      const char = (id, at, price, ch, css, size) => ({ id, time: bars[at].time, position: "atPriceMiddle", price, shape: "circle", char: ch, color: css, size });
      let a = null;
      if (cfg.wtBuyShow && buySignal)
        (a ??= []).push(char("char4", i, -107, "\xB7", buyCircle, "small"));
      if (cfg.wtSellShow && sellSignal)
        (a ??= []).push(char("char5", i, 105, "\xB7", sellCircle, "small"));
      s.marksA[i] = a;
      if (i >= 2) {
        let m = null;
        if (cfg.wtDivShow && buySignalDiv) {
          const css = wtDiv.bullSignal[i] ? String(color.new(COLOR_GREEN, 15)) : wtDivAdd.bullSignal[i] ? String(color.new(COLOR_GREEN, 60)) : cfg.rsiShowDiv ? String(color.new(COLOR_GREEN, 15)) : "transparent";
          (m ??= []).push(char("char6", i - 2, -106, "\u2022", css, "small"));
        }
        if (cfg.wtDivShow && sellSignalDiv) {
          const css = wtDiv.bearSignal[i] ? String(color.new(COLOR_RED, 15)) : wtDivAdd.bearSignal[i] ? String(color.new(COLOR_RED, 60)) : rsiDiv.bearSignal[i] ? String(color.new(COLOR_RED, 15)) : "transparent";
          (m ??= []).push(char("char7", i - 2, 106, "\u2022", css, "small"));
        }
        if (wtGoldBuy && cfg.wtGoldShow)
          (m ??= []).push(char("char8", i - 2, -106, "\u2022", gold, "normal"));
        s.marksB[i - 2] = m;
      }
      s.marksB[i] = null;
      s.mfiBarTop[i] = { time, value: -95 };
      s.mfiBarBottom[i] = { time, value: -99 };
      s.mfiBarColors[i] = String(color.new(rsiMFI > 0 ? "#3ee145" : "#ff3d2e", 75));
      s.stochKPlot[i] = { time, value: cfg.stochShow && Number.isFinite(stochK) ? stochK : NaN };
      s.stochDPlot[i] = { time, value: cfg.stochShow && Number.isFinite(stochD) ? stochD : NaN };
      s.kdColors[i] = String(stochK >= stochD ? color.new("#21baf3", 95) : color.new("#673ab7", 90));
    },
    // The Sommi flag and diamond read the higher timeframes of the whole bar set (the diamond with lookahead): they
    // are found again on each update
    result(s, bars, chart) {
      const n = bars.length;
      const chartTf = chartTimeframe(bars, chart);
      const securityOf = (tf) => {
        if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) <= timeframe.in_seconds(chartTf))
          return null;
        return higherTimeframeBars(bars, tf, chart);
      };
      const flagSec = securityOf(cfg.sommiVwapTF);
      let hwtVwap;
      if (flagSec) {
        const h = waveTrend(flagSec.htf, wtChannelLen, wtAvgLen, wtMALen);
        hwtVwap = mapToChart(h.wt1.map((v, g) => v - h.wt2[g]), flagSec.group, flagSec.latest, false, false);
      } else {
        hwtVwap = s.wt1.map((v, i) => v - s.wt2[i]);
      }
      const candleBodyDir = (tf) => {
        const sec = securityOf(tf);
        const ha = heikinAshi(sec ? sec.htf : bars);
        const dir = ha.map((hb) => hb.close > hb.open ? 1 : 0);
        const onChart = sec ? mapToChart(dir, sec.group, sec.latest, true, false) : dir;
        return onChart.map((v) => v === 1);
      };
      const dir1 = candleBodyDir(cfg.sommiHTCRes);
      const dir2 = candleBodyDir(cfg.sommiHTCRes2);
      const bull = new Array(n);
      const bear = new Array(n);
      const markers = [];
      const char = (id, i, price, ch, css) => {
        markers.push({ id, time: bars[i].time, position: "atPriceMiddle", price, shape: "circle", char: ch, color: css, size: "tiny" });
      };
      for (let i = 0; i < n; i++) {
        const c2 = s.wt2[i];
        const wtCross = s.cross[i];
        const sommiBearish = s.rsiMFI[i] < cfg.soomiRSIMFIBearLevel && c2 > cfg.soomiFlagWTBearLevel && wtCross && s.crossDown[i] && hwtVwap[i] < cfg.sommiVwapBearLevel;
        const sommiBullish = s.rsiMFI[i] > cfg.soomiRSIMFIBullLevel && c2 < cfg.soomiFlagWTBullLevel && wtCross && s.crossUp[i] && hwtVwap[i] > cfg.sommiVwapBullLevel;
        const sommiBearishDiamond = c2 >= cfg.soomiDiamondWTBearLevel && wtCross && s.crossDown[i] && !dir1[i] && !dir2[i];
        const sommiBullishDiamond = c2 <= cfg.soomiDiamondWTBullLevel && wtCross && s.crossUp[i] && dir1[i] && dir2[i];
        bull[i] = sommiBullish || sommiBullishDiamond;
        bear[i] = sommiBearish || sommiBearishDiamond;
        if (cfg.sommiFlagShow && sommiBearish)
          char("char0", i, 108, "\u2691", COLOR_PINK);
        if (cfg.sommiFlagShow && sommiBullish)
          char("char1", i, -108, "\u2691", COLOR_BLUELIGHT);
        if (cfg.sommiDiamondShow && sommiBearishDiamond)
          char("char2", i, 108, "\u25C6", COLOR_PINK);
        if (cfg.sommiDiamondShow && sommiBullishDiamond)
          char("char3", i, -108, "\u25C6", COLOR_BLUELIGHT);
        const a = s.marksA[i];
        if (a)
          for (const m of a)
            markers.push(m);
        const m2 = s.marksB[i];
        if (m2)
          for (const m of m2)
            markers.push(m);
      }
      const flags = s.flags.map((f, k) => f ?? (k === 3 ? bull : bear));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "wt1": s.wt1Plot.slice(),
          "wt2": s.wt2Plot.slice(),
          "vwap": s.vwapPlot.slice(),
          "mfiArea": s.mfiPlot.slice(),
          "crossDot": s.crossDotPlot.slice(),
          "crossLine": s.crossLinePlot.slice(),
          "mfiBarTop": s.mfiBarTop.slice(),
          "mfiBarBottom": s.mfiBarBottom.slice(),
          "stochK": s.stochKPlot.slice(),
          "stochD": s.stochDPlot.slice()
        },
        fills: [
          { plot1: "mfiBarTop", plot2: "mfiBarBottom", options: { title: "MFI Bar Colors" }, colors: s.mfiBarColors.slice() },
          { plot1: "stochK", plot2: "stochD", options: { title: "KD Fill" }, colors: s.kdColors.slice() }
        ],
        hlines: [
          { value: 0, options: { color: "#FFFFFF80", linestyle: "solid", title: "Zero" } },
          { value: obLevel, options: { color: "#FFFFFF26", linestyle: "dashed", title: "OB1 (53)" } },
          { value: osLevel, options: { color: "#FFFFFF26", linestyle: "dashed", title: "OS1 (-53)" } },
          { value: obLevel2, options: { color: "#FFFFFF15", linestyle: "dashed", title: "OB2 (60)" } },
          { value: osLevel2, options: { color: "#FFFFFF15", linestyle: "dashed", title: "OS2 (-60)" } },
          { value: obLevel3, options: { color: "#FFFFFF0A", linestyle: "dotted", title: "OB3 (100)" } },
          { value: osLevel3, options: { color: "#FFFFFF0A", linestyle: "dotted", title: "OS3 (-75)" } }
        ],
        markers,
        alerts: alertStates(alertConditions, bars, flags)
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Buy (Big green circle)", message: "Green circle WaveTrend Oversold" },
  { id: "alert1", title: "Buy (Big green circle + Div)", message: "Buy & WT Bullish Divergence & WT Overbought" },
  { id: "alert2", title: "GOLD Buy (Big GOLDEN circle)", message: "Green & GOLD circle WaveTrend Overbought" },
  { id: "alert3", title: "Sommi bullish flag/diamond", message: "Blue flag/diamond" },
  { id: "alert4", title: "Buy (Small green dot)", message: "Buy small circle" },
  { id: "alert5", title: "Sommi bearish flag/diamond", message: "Purple flag/diamond" },
  { id: "alert6", title: "Sell (Big red circle)", message: "Red Circle WaveTrend Overbought" },
  { id: "alert7", title: "Sell (Big red circle + Div)", message: "Buy & WT Bearish Divergence & WT Overbought" },
  { id: "alert8", title: "Sell (Small red dot)", message: "Sell small circle" }
];
var MarketCipherB = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MarketCipherB,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
