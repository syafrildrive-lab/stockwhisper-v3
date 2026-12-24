import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/itg-scalper.ts
import {
  ta,
  Series,
  color,
  str,
  timeframe,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  shc: true,
  cc: true,
  showtext: true,
  uselabel: true,
  showperc: false,
  nfilter: true,
  useCurrentRes: true,
  resCustom: "60",
  len: 14,
  FfastLength: 12,
  FslowLength: 26,
  FsignalLength: 9
};
var inputConfig = [
  { id: "shc", type: "bool", title: "Plot TEMA?", defval: true },
  { id: "cc", type: "bool", title: "Green/redshift on/off?", defval: true },
  { id: "showtext", type: "bool", title: "Show buy/sell?", defval: true },
  { id: "uselabel", type: "bool", title: "Use labels? (max 50)", defval: true },
  { id: "showperc", type: "bool", title: "Show % change since last buy/sell", defval: false },
  { id: "nfilter", type: "bool", title: "Noise filter on/off?", defval: true },
  { id: "useCurrentRes", type: "bool", title: "Use Current Chart Resolution for filter?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe for filter? Uncheck Box Above", defval: "60" },
  { id: "len", type: "int", title: "TEMA period", defval: 14 },
  { id: "FfastLength", type: "int", title: "Filter fast length", defval: 12, min: 1 },
  { id: "FslowLength", type: "int", title: "Filter slow length", defval: 26, min: 1 },
  { id: "FsignalLength", type: "int", title: "Filter signal length", defval: 9, min: 1 }
];
var LIME = "#00E676";
var RED = "#FF5252";
var AQUA = "#00BCD4";
var ORANGE = "#FF9800";
var YELLOW = "#FFEB3B";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "TEMA", color: LIME, lineWidth: 2 }
];
var metadata = {
  title: "ITG Scalper Buy/Sell [Complector]",
  shortTitle: "ITG_Scalper",
  overlay: true
};
var MAX_LABELS = 50;
var EPS = 1e-10;
var ge = (a, b) => a - b >= -EPS;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
function truncate(value, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.trunc(value * factor) / factor;
}
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`ITG Scalper: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const realC = Series.fromArray(bars, bars.map((b) => b.close));
  const ema1 = ta.ema(realC, cfg.len);
  const ema2 = ta.ema(ema1, cfg.len);
  const ema3 = A(ta.ema(ema2, cfg.len));
  const e1 = A(ema1);
  const e2 = A(ema2);
  const out1 = e1.map((v, i) => 3 * (v - e2[i]) + ema3[i]);
  const { htf, latest } = timeframeBars(bars, cfg.useCurrentRes ? "" : cfg.resCustom, chart);
  const fSource = Series.fromArray(htf, htf.map((b) => b.close));
  const fastMA = A(ta.ema(fSource, cfg.FfastLength));
  const slowMA = A(ta.ema(fSource, cfg.FslowLength));
  const fMacd = fastMA.map((v, i) => v - slowMA[i]);
  const fSignal = A(ta.sma(Series.fromArray(htf, fMacd), cfg.FsignalLength));
  const plot0 = [];
  const markers = [];
  resetDrawings({ label: MAX_LABELS });
  const percLab = varDrawing();
  let buyprice = 0;
  let sellprice = 0;
  let lastTran = false;
  const longFlags = [];
  const shortFlags = [];
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const bar = bars[i];
      const prev = i > 0 ? out1[i - 1] : NaN;
      const maUp = ge(out1[i], prev);
      const maDown = lt(out1[i], prev);
      const col = cfg.cc ? maUp ? LIME : maDown ? RED : LIME : AQUA;
      const tNon = maUp === maDown;
      const outMacD = latest[i] >= 0 ? fMacd[latest[i]] : NaN;
      const outSignal = latest[i] >= 0 ? fSignal[latest[i]] : NaN;
      const fBuy = ge(outMacD, outSignal) || !cfg.nfilter;
      const fSell = lt(outMacD, outSignal) || !cfg.nfilter;
      plot0.push({ time: bar.time, value: out1[i], color: cfg.shc ? col : String(color.new(col, 100)) });
      const confirmed = i < n - 1 || lastBarConfirmedOf(chart);
      const long = maUp && !lastTran && !tNon && fBuy && confirmed;
      const short = maDown && lastTran && !tNon && fSell && confirmed;
      longFlags.push(long);
      shortFlags.push(short);
      if (long) {
        buyprice = bar.close;
        lastTran = true;
      }
      if (short) {
        sellprice = bar.close;
        lastTran = false;
      }
      if (cfg.showperc) {
        const percVal = lastTran ? 100 * (bar.close - buyprice) / buyprice : 100 * (bar.close - sellprice) / sellprice;
        const percCol = ge(percVal, 0) ? LIME : ORANGE;
        if (percLab.value)
          label.delete(percLab.value);
        percLab.value = label.new(i, bar.high, `${str.tostring(truncate(percVal, 2))} %`, "bar_index", "abovebar", BLACK, "none", percCol);
      }
      const goodshort = short && gt(sellprice, buyprice);
      const sellColor = goodshort ? RED : YELLOW;
      if (cfg.showtext && long) {
        if (cfg.uselabel) {
          label.new(i, bar.high, str.tostring(truncate(buyprice, 8)), "bar_index", "belowbar", LIME, "triangleup", WHITE, "small");
        } else {
          markers.push({ time: bar.time, position: "belowBar", shape: "triangleUp", color: LIME, size: "small" });
        }
      }
      if (cfg.showtext && short) {
        if (cfg.uselabel) {
          label.new(i, bar.high, str.tostring(truncate(sellprice, 8)), "bar_index", "abovebar", sellColor, "triangledown", WHITE, "small");
        } else {
          markers.push({ time: bar.time, position: "aboveBar", shape: "triangleDown", color: sellColor, size: "small" });
        }
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const labels = label.all().map((l) => ({
    time: bars[l.x].time,
    price: l.y,
    text: l.text ?? "",
    yloc: l.yloc,
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    ...l.size !== void 0 ? { size: l.size } : {}
  }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers,
    labels,
    // alertcondition(long, 'Buy alert') / alertcondition(short, 'Sell alert')
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy alert", message: "Buy alert" },
  { id: "alert1", title: "Sell alert", message: "Sell alert" }
];
var ItgScalper = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ItgScalper,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
