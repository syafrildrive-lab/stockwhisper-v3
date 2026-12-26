import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval
} from "./chunk-KSXRRFTI.js";

// src/community/bjorgum-superscript.ts
import { ta, Series, getSourceSeries, color, str, array, heikinAshi } from "oakscriptjs";
import { executeScript, ta as scriptTa } from "oakscriptjs/script";
var hasAlertFunction = true;
var alertConditions = [
  { id: "alert0", title: "TRM Buy", message: "TRM Buy on {{interval}} chart. Price is {{close}}" },
  { id: "alert1", title: "TRM Sell", message: "TRM Sell on {{interval}} chart. Price is {{close}}" },
  { id: "alert2", title: "Bj Reversal", message: "Reversal candle is forming on {{interval}} chart. Price is {{close}}" },
  { id: "alert3", title: "T3 Crossing T3", message: "A new trend may be forming on {{interval}} chart. Price is {{close}}" },
  { id: "alert4", title: "Reversal Up", message: "Reversal up on {{interval}} chart. Price is {{close}}" },
  { id: "alert5", title: "Reversal Down", message: "Reversal down on {{interval}} chart. Price is {{close}}" },
  { id: "alert6", title: "MA Alert", message: "Price is crossing MAs on {{interval}} chart. Price is {{close}}" },
  { id: "alert7", title: "MA Cross Up", message: "MA crossed up on {{interval}} chart. Price is {{close}}" },
  { id: "alert8", title: "MA Cross Down", message: "MA crossed down on {{interval}} chart. Price is {{close}}" },
  { id: "alert9", title: "RSI Signal", message: "RSI crossed 50 on {{interval}} chart. Price is {{close}}" },
  { id: "alert10", title: "RSI Cross Up", message: "RSI crossed up 50 on {{interval}} chart. Price is {{close}}" },
  { id: "alert11", title: "RSI Cross Down", message: "RSI crossed down 50 on {{interval}} chart. Price is {{close}}" },
  { id: "alert12", title: "RSI Overbought", message: "RSI crossed overbought on {{interval}} chart. Price is {{close}}" },
  { id: "alert13", title: "RSI Oversold", message: "RSI crossed oversold on {{interval}} chart. Price is {{close}}" },
  { id: "alert14", title: "RSI momo down", message: "RSI crossed down 70 on {{interval}} chart. Price is {{close}}" },
  { id: "alert15", title: "RSI momo up", message: "RSI crossed up 30 on {{interval}} chart. Price is {{close}}" },
  { id: "alert16", title: "TSI Curl Up", message: "TSI curled up on {{interval}} chart. Price is {{close}}" },
  { id: "alert17", title: "TSI Curl Down", message: "TSI curled down on {{interval}} chart. Price is {{close}}" },
  { id: "alert18", title: "Sar Up", message: "SAR triggered up {{interval}} chart. Price is {{close}}" },
  { id: "alert19", title: "Sar Down", message: "SAR triggered down {{interval}} chart. Price is {{close}}" }
];
var BLUE = "#64b5f6";
var RED = "#ef5350";
var DARK_RED = "#d32f2f";
var defaultInputs = {
  strat: "Bj Reversal",
  source: "close",
  alphaInput: 0.7,
  t3vis: false,
  hemavis: false,
  psarvis: false,
  arrowvis: false,
  showTable: false,
  disable: false,
  tsistrat: "Fast",
  rsistrat: "Slow",
  candleType: "Hollow",
  haover: false,
  rPrice: false,
  alertMode: "once_per_bar_close",
  alertTrmBuy: false,
  alertTrmSell: false,
  alertRevUp: false,
  alertRevDown: false,
  alertMaCrossUp: false,
  alertMaCrossDown: false,
  alertRsiUp50: false,
  alertRsiDown50: false,
  alertRsiUp70: false,
  alertRsiDown30: false,
  alertRsiDown70: false,
  alertRsiUp30: false,
  alertTsiCurlUp: false,
  alertTsiCurlDown: false,
  alertSarUp: false,
  alertSarDown: false,
  textSize: "small",
  tableYpos: "bottom",
  tableXpos: "right",
  bullRev5: BLUE,
  bearRev5: RED,
  bullRev8: BLUE,
  bearRev8: RED,
  bullRevF: `${BLUE}33`,
  bearRevF: `${RED}33`,
  bullHema1: `${BLUE}73`,
  bearHema1: `${DARK_RED}73`,
  bullHema2: `${BLUE}8c`,
  bearHema2: `${DARK_RED}8c`,
  bullHema3: `${BLUE}a6`,
  bearHema3: `${DARK_RED}a6`,
  bullHema1F: `${BLUE}26`,
  bearHema1F: `${DARK_RED}26`,
  bullHema2F: `${BLUE}33`,
  bearHema2F: `${DARK_RED}33`,
  bullHema3F: `${BLUE}40`,
  bearHema3F: `${DARK_RED}40`,
  bullSar: BLUE,
  bearSar: RED,
  aLength: 5,
  length: 8,
  hemaslow: 5,
  hemaslow2: 9,
  hemaslow3: 21,
  maType1: "HEMA",
  maType2: "HEMA",
  maType3: "HEMA",
  bullcol: "#64b5f6",
  bearcol: "#ef5350",
  bullrev: "#fff176",
  bearrev: "#fff176",
  hemabull: "#64b5f6",
  hemabear: "#e91e63",
  hemahold: "#b2b5be",
  trmbull: "#3BB3E4",
  trmbear: "#ffeb3b",
  trmhold: "#b2b5be",
  rsi5: "#17ff00",
  rsi10: "#17ff00",
  rsi15: "#ffffff",
  rsi20: "#ffffff",
  rsi25: "#ffffff",
  rsi30: "#ffffff",
  rsi35: "#ffffff",
  rsi40: "#ffffff",
  rsi45: "#ffffff",
  rsi50: "#ffffff",
  rsi55: "#2196f3",
  rsi60: "#2196f3",
  rsi65: "#2196f3",
  rsi70: "#2196f3",
  rsi75: "#2196f3",
  rsi80: "#2196f3",
  rsi85: "#9c27b0",
  rsi90: "#9c27b0",
  rsi95: "#ff0000",
  rsi100: "#ff0000",
  longf: 25,
  shortf: 5,
  signalf: 14,
  lenf: 5,
  longs: 25,
  shorts: 13,
  signals: 13,
  lens: 14,
  start: 0.043,
  inc: 0.043,
  max: 0.34
};
var G_STRAT = "Strategy Selector";
var G_OVER = "Strategy Overides";
var G_SPEED = "Select a Speed";
var G_HA = "Heikin-Ashi Overlay";
var G_ALERT = "Variable Alerts";
var G_TABLE = "Table";
var G_T3 = "T3 MA (Bull, Bear, Fill, Length)";
var G_MA = "MA (Bull, Bear, Fill, Length, Type)";
var G_SAR = "SAR (Bull, Bear)";
var G_BAR = "Bar Color";
var G_FAST = "TSI Fast Settings";
var G_SLOW = "TSI Slow Settings";
var G_PSAR = "PSAR";
var MA_TYPES = ["SMA", "EMA", "HEMA", "T3", "DEMA", "TEMA", "HMA", "WMA", "VWMA", "SWMA", "VWAP"];
var d = defaultInputs;
var bool = (id, title, group) => ({ id, type: "bool", title, defval: d[id], group });
var col = (id, title, group, inline) => ({ id, type: "color", title, defval: d[id], group, ...inline ? { inline } : {} });
var int = (id, title, group, inline) => ({ id, type: "int", title, defval: d[id], group, ...inline ? { inline } : {} });
var inputConfig = [
  { id: "strat", type: "string", title: "Select a Strategy", defval: d.strat, options: ["Bj Reversal", "MA", "TRM", "RSI Color"], group: G_STRAT },
  { id: "source", type: "source", title: "MA source", defval: d.source, group: G_STRAT },
  { id: "alphaInput", type: "float", title: "T3 Alpha", defval: d.alphaInput, group: G_STRAT },
  bool("t3vis", "Show Tilson MA's", G_OVER),
  bool("hemavis", "Show HEMA MA's", G_OVER),
  bool("psarvis", "Show PSAR", G_OVER),
  bool("arrowvis", "Show Arrows", G_OVER),
  bool("showTable", "Show Bjorgum Buy Rating", G_OVER),
  bool("disable", "Disable Current MA", G_OVER),
  { id: "tsistrat", type: "string", title: "TRM Speed Control", defval: d.tsistrat, options: ["Fast", "Slow"], group: G_SPEED },
  { id: "rsistrat", type: "string", title: "RSI Bar Color Speed Control", defval: d.rsistrat, options: ["Slow", "Fast"], group: G_SPEED },
  { id: "candleType", type: "string", title: "Candle Type", defval: d.candleType, options: ["Hollow", "Bars", "Candles"], group: G_HA },
  {
    id: "haover",
    type: "bool",
    title: "Overlays HA Plotcandle",
    defval: d.haover,
    group: G_HA,
    tooltip: "(Must 'mute' main candle series while in use. Toggle '\u{1F441}' symbol next to ticker name to hide candles)"
  },
  {
    id: "rPrice",
    type: "bool",
    title: "Actual Close Value",
    defval: d.rPrice,
    group: G_HA,
    tooltip: "Displays real close value - useful when using HA overlay"
  },
  {
    id: "alertMode",
    type: "string",
    title: "Alerts Mode",
    defval: d.alertMode,
    options: ["once_per_bar", "once_per_bar_close"],
    group: G_ALERT,
    tooltip: "Using the alert() function call will allow use of only one alert for any of the following selected. Any current settings in the script will be what is saved at the time the alert is set"
  },
  bool("alertTrmBuy", "TRM Buy", G_ALERT),
  bool("alertTrmSell", "TRM Sell", G_ALERT),
  bool("alertRevUp", "Reversal Up", G_ALERT),
  bool("alertRevDown", "Reversal Down", G_ALERT),
  bool("alertMaCrossUp", "MA Cross Up", G_ALERT),
  bool("alertMaCrossDown", "MA Cross Down", G_ALERT),
  bool("alertRsiUp50", "RSI Cross Up 50", G_ALERT),
  bool("alertRsiDown50", "RSI Cross Down 50", G_ALERT),
  bool("alertRsiUp70", "RSI Cross Up 70", G_ALERT),
  bool("alertRsiDown30", "RSI Cross Down 30", G_ALERT),
  bool("alertRsiDown70", "RSI Cross Down 70", G_ALERT),
  bool("alertRsiUp30", "RSI Cross Up 30", G_ALERT),
  bool("alertTsiCurlUp", "TSI Curl Up", G_ALERT),
  bool("alertTsiCurlDown", "TSI Curl Down", G_ALERT),
  bool("alertSarUp", "Sar Up", G_ALERT),
  bool("alertSarDown", "Sar Down", G_ALERT),
  { id: "textSize", type: "string", title: "Text Size", defval: d.textSize, options: ["tiny", "small", "normal", "large", "huge", "auto"], group: G_TABLE },
  { id: "tableYpos", type: "string", title: "Position", defval: d.tableYpos, options: ["top", "middle", "bottom"], group: G_TABLE },
  { id: "tableXpos", type: "string", title: "", defval: d.tableXpos, options: ["left", "center", "right"], group: G_TABLE },
  col("bullRev5", "", G_T3, "1"),
  col("bearRev5", "", G_T3, "1"),
  col("bullRev8", "", G_T3, "2"),
  col("bearRev8", "", G_T3, "2"),
  col("bullRevF", "", G_T3, "1"),
  col("bearRevF", "", G_T3, "2"),
  col("bullHema1", "", G_MA, "4"),
  col("bearHema1", "", G_MA, "4"),
  col("bullHema2", "", G_MA, "5"),
  col("bearHema2", "", G_MA, "5"),
  col("bullHema3", "", G_MA, "6"),
  col("bearHema3", "", G_MA, "6"),
  col("bullHema1F", "", G_MA, "4"),
  col("bearHema1F", "", G_MA, "4"),
  col("bullHema2F", "", G_MA, "5"),
  col("bearHema2F", "", G_MA, "5"),
  col("bullHema3F", "", G_MA, "6"),
  col("bearHema3F", "", G_MA, "6"),
  col("bullSar", "", G_SAR, "7"),
  col("bearSar", "", G_SAR, "7"),
  int("aLength", "", G_T3, "1"),
  int("length", "", G_T3, "2"),
  int("hemaslow", "", G_MA, "4"),
  int("hemaslow2", "", G_MA, "5"),
  int("hemaslow3", "", G_MA, "6"),
  { id: "maType1", type: "string", title: "", defval: d.maType1, options: MA_TYPES, group: G_MA, inline: "4" },
  { id: "maType2", type: "string", title: "", defval: d.maType2, options: MA_TYPES, group: G_MA, inline: "5" },
  { id: "maType3", type: "string", title: "", defval: d.maType3, options: MA_TYPES, group: G_MA, inline: "6" },
  col("bullcol", "Bull Trend Color", G_BAR),
  col("bearcol", "Bear Trend Color", G_BAR),
  col("bullrev", "Bullish Reversal Color", G_BAR),
  col("bearrev", "Bearish Reversal Color", G_BAR),
  col("hemabull", "MA Bull Color", G_BAR),
  col("hemabear", "MA Bear Color", G_BAR),
  col("hemahold", "MA Hold Color", G_BAR),
  col("trmbull", "TRM Buy", G_BAR),
  col("trmbear", "TRM Sell", G_BAR),
  col("trmhold", "TRM Hold", G_BAR),
  col("rsi5", "RSI 0-5", G_BAR),
  col("rsi10", "RSI 5-10", G_BAR),
  col("rsi15", "RSI 10-15", G_BAR),
  col("rsi20", "RSI 15-20", G_BAR),
  col("rsi25", "RSI 20-25", G_BAR),
  col("rsi30", "RSI 25-30", G_BAR),
  col("rsi35", "RSI 30-35", G_BAR),
  col("rsi40", "RSI 35-40", G_BAR),
  col("rsi45", "RSI 40-45", G_BAR),
  col("rsi50", "RSI 45-50", G_BAR),
  col("rsi55", "RSI 50-55", G_BAR),
  col("rsi60", "RSI 55-60", G_BAR),
  col("rsi65", "RSI 60-65", G_BAR),
  col("rsi70", "RSI 65-70", G_BAR),
  col("rsi75", "RSI 70-75", G_BAR),
  col("rsi80", "RSI 75-80", G_BAR),
  col("rsi85", "RSI 80-85", G_BAR),
  col("rsi90", "RSI 85-90", G_BAR),
  col("rsi95", "RSI 90-95", G_BAR),
  col("rsi100", "RSI 95-100", G_BAR),
  int("longf", "Long Length", G_FAST),
  int("shortf", "Short Length", G_FAST),
  int("signalf", "Signal Length", G_FAST),
  int("lenf", "RSI Length", G_FAST),
  int("longs", "Long Length", G_SLOW),
  int("shorts", "Short Length", G_SLOW),
  int("signals", "Signal Length", G_SLOW),
  int("lens", "RSI Length", G_SLOW),
  { id: "start", type: "float", title: "Start", defval: d.start, group: G_PSAR },
  { id: "inc", type: "float", title: "Increment", defval: d.inc, group: G_PSAR },
  { id: "max", type: "float", title: "Max", defval: d.max, group: G_PSAR }
];
var PLOT_BLUE = "#2962ff";
var CURL_UP = "#17ff00";
var CURL_DOWN = "#FFEB3B";
var WICK = "#b2b5be";
var REAL_CLOSE_OFFSET = -9999;
var plotConfig = [
  { id: "plot0", title: "T3 Fast", color: PLOT_BLUE, lineWidth: 1 },
  { id: "plot1", title: "T3 Slow", color: PLOT_BLUE, lineWidth: 1 },
  { id: "plot2", title: "EMA 5", color: PLOT_BLUE, lineWidth: 1 },
  { id: "plot3", title: "EMA 9", color: PLOT_BLUE, lineWidth: 1 },
  { id: "plot4", title: "EMA 21", color: PLOT_BLUE, lineWidth: 1 },
  { id: "plot5", title: "EMA fast", color: "#FF000000", lineWidth: 1, display: "none" },
  { id: "plot6", title: "SAR", color: PLOT_BLUE, lineWidth: 1, style: "circles" },
  { id: "plot7", title: "Real Close", color: PLOT_BLUE, lineWidth: 1, offset: REAL_CLOSE_OFFSET }
];
var metadata = {
  title: "Bjorgum SuperScript",
  shortTitle: "Bj SuperScript",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var DAY_SECONDS = 86400;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const NA = "transparent";
  const bjrev = cfg.strat === "Bj Reversal";
  const hema = cfg.strat === "MA";
  const trm = cfg.strat === "TRM";
  const rsicol = cfg.strat === "RSI Color";
  const tsifast = cfg.tsistrat === "Fast";
  const tsislow = cfg.tsistrat === "Slow";
  const rsifast = cfg.rsistrat === "Fast";
  const rsislow = cfg.rsistrat === "Slow";
  const hollow = cfg.candleType === "Hollow";
  const barsType = cfg.candleType === "Bars";
  const candle = cfg.candleType === "Candles";
  const shortvar = tsifast ? cfg.shortf : cfg.shorts;
  const longvar = tsifast ? cfg.longf : cfg.longs;
  const signalvar = tsifast ? cfg.signalf : cfg.signals;
  const len = tsifast ? cfg.lenf : tsislow ? cfg.lens : rsifast ? cfg.lenf : rsislow ? cfg.lens : cfg.lens;
  const close = bars.map((b) => b.close);
  const closeS = S(close);
  const source = getSourceSeries(bars, cfg.source);
  const volume = bars.map((b) => b.volume ?? NaN);
  const gd = (src, length, alpha) => {
    const e1 = ta.ema(src, length);
    const e1a = A(e1);
    const e2 = A(ta.ema(e1, length));
    return S(e1a.map((v, i) => v * (1 + alpha) - e2[i] * alpha));
  };
  const t3 = (src, length, alpha) => gd(gd(gd(src, length, alpha), length, alpha), length, alpha);
  const ha = heikinAshi(bars);
  const haO = ha.map((b) => b.open);
  const haH = ha.map((b) => b.high);
  const haL = ha.map((b) => b.low);
  const haC = ha.map((b) => b.close);
  const ma = (type, length) => {
    switch (type) {
      case "EMA":
        return A(ta.ema(source, length));
      case "HEMA":
        return A(ta.ema(S(haO), length));
      case "SMA":
        return A(ta.sma(source, length));
      case "HMA":
        return A(ta.hma(source, length));
      case "WMA":
        return A(ta.wma(source, length));
      case "VWMA":
        return A(ta.vwma(source, length, S(volume)));
      case "DEMA": {
        const ema1 = ta.ema(source, length);
        const ema2 = A(ta.ema(ema1, length));
        return A(ema1).map((v, i) => 2 * v - ema2[i]);
      }
      case "TEMA": {
        const ema1 = ta.ema(source, length);
        const ema2 = ta.ema(ema1, length);
        const ema3 = A(ta.ema(ema2, length));
        const e1 = A(ema1);
        const e2 = A(ema2);
        return e1.map((v, i) => 3 * (v - e2[i]) + ema3[i]);
      }
      case "T3":
        return A(t3(source, length, cfg.alphaInput));
      case "SWMA":
        return A(ta.swma(source));
      case "VWAP": {
        const interval = barInterval(bars);
        if (interval > 0 && interval < DAY_SECONDS) {
          if (chart?.timezone === void 0 || chart.session === void 0) {
            throw new Error(
              'Bjorgum SuperScript: the type "VWAP" works on daily and higher timeframes only: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session.'
            );
          }
          let vwap = [];
          executeScript(() => {
            vwap = A(scriptTa.vwap(source));
          }, bars, {}, chart);
          return vwap;
        }
        const src = A(source);
        return src.map((v, i) => v * volume[i] / volume[i]);
      }
      default:
        return new Array(n).fill(NaN);
    }
  };
  const tsi = A(ta.tsi(closeS, shortvar, longvar));
  const tsl = A(ta.ema(S(tsi), signalvar));
  const rsi = A(ta.rsi(closeS, len));
  const anT3 = A(t3(source, cfg.aLength, cfg.alphaInput));
  const nT3 = A(t3(source, cfg.length, cfg.alphaInput));
  const slow1 = ma(cfg.maType1, cfg.hemaslow);
  const slow2 = ma(cfg.maType2, cfg.hemaslow2);
  const slow3 = ma(cfg.maType3, cfg.hemaslow3);
  const fast = A(ta.ema(S(bars.map((b) => (b.high + b.low) / 2)), 1));
  const sar = A(ta.sar(bars, cfg.start, cfg.inc, cfg.max));
  const showT3 = cfg.t3vis || !cfg.disable && bjrev;
  const showMa = cfg.hemavis || !cfg.disable && hema;
  const fillMa = cfg.hemavis || hema;
  const fillT3 = cfg.t3vis || bjrev;
  const rsiBands = [
    cfg.rsi5,
    cfg.rsi10,
    cfg.rsi15,
    cfg.rsi20,
    cfg.rsi25,
    cfg.rsi30,
    cfg.rsi35,
    cfg.rsi40,
    cfg.rsi45,
    cfg.rsi50,
    cfg.rsi55,
    cfg.rsi60,
    cfg.rsi65,
    cfg.rsi70,
    cfg.rsi75,
    cfg.rsi80,
    cfg.rsi85,
    cfg.rsi90,
    cfg.rsi95,
    cfg.rsi100
  ];
  const t3Fast = [];
  const t3Slow = [];
  const ma1 = [];
  const ma2 = [];
  const ma3 = [];
  const sarPlot = [];
  const fill1 = [];
  const fill2 = [];
  const fill3 = [];
  const fillRev = [];
  const markers = [];
  const barColors = [];
  const candles = [];
  const haBars = [];
  const haBarColor = new Array(n);
  const cells = [];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const dataFlags = new Array(n);
  const dtatFlags = new Array(n);
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const c = close[i];
    const prev = (a) => i > 0 ? a[i - 1] : NaN;
    const buy = gt(tsi[i], tsl[i]) && gt(rsi[i], 50);
    const sell = gt(tsl[i], tsi[i]) && gt(50, rsi[i]);
    const data = gt(tsl[i], tsi[i]) && gt(tsi[i], prev(tsi));
    const dtat = gt(tsi[i], tsl[i]) && gt(prev(tsi), tsi[i]);
    dataFlags[i] = data;
    dtatFlags[i] = dtat;
    const colOne = gt(anT3[i], prev(anT3));
    const upCol = gt(nT3[i], prev(nT3));
    const fillData = gt(anT3[i], nT3[i]);
    const fastAbove = ge(anT3[i], nT3[i]);
    const fastBelow = ge(nT3[i], anT3[i]);
    const uc = fastAbove && gt(c, nT3[i]);
    const dc = fastBelow && gt(nT3[i], c);
    const dr = fastAbove && gt(nT3[i], c);
    const ur = fastBelow && gt(c, nT3[i]);
    const hauc = fastAbove && gt(haC[i], nT3[i]);
    const hadc = fastBelow && gt(nT3[i], haC[i]);
    const hadr = fastAbove && gt(nT3[i], haC[i]);
    const haur = fastBelow && gt(haC[i], nT3[i]);
    const hemauc = gt(c, slow1[i]) && gt(c, slow2[i]);
    const hemadc = gt(slow1[i], c) && gt(slow2[i], c);
    const up = gt(slow1[i], prev(slow1));
    const up22 = gt(slow2[i], prev(slow2));
    const up3 = gt(slow3[i], prev(slow3));
    const hfillData = gt(fast[i], slow1[i]);
    const hfillDtat = gt(slow1[i], slow2[i]);
    const hfillDat = gt(slow2[i], slow3[i]);
    const ema1 = gt(c, slow1[i]);
    const ema2 = gt(c, slow2[i]);
    const ema3 = gt(c, slow3[i]);
    const sarUp = ge(c, sar[i]);
    const rsiUp = gt(rsi[i], 50);
    const tsiUp = gt(tsi[i], tsl[i]);
    const rsiH = ge(rsi[i], 90) || ge(10, rsi[i]);
    const hadefval = ge(haC[i], haO[i]) ? cfg.bullcol : cfg.bearcol;
    const trmcolor = buy ? cfg.trmbull : sell ? cfg.trmbear : cfg.trmhold;
    const hemabar = hemauc ? cfg.hemabull : hemadc ? cfg.hemabear : cfg.hemahold;
    let rsicon = hadefval;
    for (let k = 0; k < 20; k++) {
      if (gt(rsi[i], 5 * k) && ge(5 * (k + 1), rsi[i])) {
        rsicon = rsiBands[k];
        break;
      }
    }
    const bjrevcol = uc ? cfg.bullcol : dc ? cfg.bearcol : dr ? cfg.bearrev : ur ? cfg.bullrev : null;
    const habjrevcol = hauc ? cfg.bullcol : hadc ? cfg.bearcol : hadr ? cfg.bearrev : haur ? cfg.bullrev : hadefval;
    const barColor = trm ? trmcolor : bjrev ? bjrevcol : rsicol ? rsicon : hema ? hemabar : null;
    const habarColor = trm ? trmcolor : bjrev ? habjrevcol : rsicol ? rsicon : hema ? hemabar : null;
    haBarColor[i] = habarColor;
    t3Fast.push({ time, value: showT3 ? fin(anT3[i]) : NaN, color: colOne ? cfg.bullRev5 : cfg.bearRev5 });
    t3Slow.push({ time, value: showT3 ? fin(nT3[i]) : NaN, color: upCol ? cfg.bullRev8 : cfg.bearRev8 });
    ma1.push({ time, value: showMa ? fin(slow1[i]) : NaN, color: up ? cfg.bullHema1 : cfg.bearHema1 });
    ma2.push({ time, value: showMa ? fin(slow2[i]) : NaN, color: up22 ? cfg.bullHema2 : cfg.bearHema2 });
    ma3.push({ time, value: showMa ? fin(slow3[i]) : NaN, color: up3 ? cfg.bullHema3 : cfg.bearHema3 });
    sarPlot.push({ time, value: cfg.psarvis ? fin(sar[i]) : NaN, color: sarUp ? cfg.bullSar : cfg.bearSar });
    fill1.push(fillMa ? hfillData ? cfg.bullHema1F : cfg.bearHema1F : NA);
    fill2.push(fillMa ? hfillDtat ? cfg.bullHema2F : cfg.bearHema2F : NA);
    fill3.push(fillMa ? hfillDat ? cfg.bullHema3F : cfg.bearHema3F : NA);
    fillRev.push(fillT3 ? fillData ? cfg.bullRevF : cfg.bearRevF : NA);
    if (cfg.arrowvis && data)
      markers.push({ time, position: "belowBar", shape: "triangleUp", color: CURL_UP });
    if (cfg.arrowvis && dtat)
      markers.push({ time, position: "aboveBar", shape: "triangleDown", color: CURL_DOWN });
    const shown = cfg.haover && habarColor !== null;
    const candleCol = shown && hollow ? gt(haO[i], haC[i]) ? habarColor : NA : shown && candle ? habarColor : NA;
    candles.push({
      time,
      open: haO[i],
      high: haH[i],
      low: haL[i],
      close: haC[i],
      color: candleCol,
      wickColor: (hollow || candle) && cfg.haover ? WICK : NA,
      borderColor: (hollow || candle) && shown ? habarColor : NA
    });
    haBars.push({ time, open: haO[i], high: haH[i], low: haL[i], close: haC[i], color: shown && barsType ? habarColor : NA });
    if (barColor !== null)
      barColors.push({ time, color: barColor });
    if (cfg.showTable && i === n - 1) {
      const names = [
        "TRM",
        "Rev",
        "Curl",
        "RSI",
        "TSI",
        str.format("{0} {1}", cfg.maType1, cfg.hemaslow),
        str.format("{0} {1}", cfg.maType2, cfg.hemaslow2),
        str.format("{0} {1}", cfg.maType3, cfg.hemaslow3),
        "SAR"
      ];
      const yes = "\u2705";
      const no = "\u274C";
      const syms = [
        buy ? yes : sell ? no : "\u2796",
        uc ? yes : dc ? no : "\u{1F538}",
        data ? yes : dtat ? no : "\u2796",
        rsiH ? "\u{1F525}" : rsiUp ? yes : no,
        tsiUp ? yes : no,
        ema1 ? yes : no,
        ema2 ? yes : no,
        ema3 ? yes : no,
        sarUp ? yes : no
      ];
      const sigs = [
        buy ? 1 : sell ? -1 : 0,
        uc ? 1 : dc ? -1 : 0,
        data ? 1 : dtat ? -1 : 0,
        rsiUp ? 1 : -1,
        tsiUp ? 1 : -1,
        ema1 ? 1 : -1,
        ema2 ? 1 : -1,
        ema3 ? 1 : -1,
        sarUp ? 1 : -1
      ];
      const sigSum = array.sum(sigs);
      const min = -6;
      const max = 6;
      const center = min + (max - min) / 2;
      const tabCol = String(ge(sigSum, center) ? color.from_gradient(sigSum, center, max, color.gray, color.green) : color.from_gradient(sigSum, min, center, "#ff0000", color.gray));
      const cell1 = String(color.new(color.silver, 80));
      names.forEach((name, row) => {
        cells.push({ column: 0, row, text: name, bgColor: cell1, textColor: tabCol, textSize: cfg.textSize });
        cells.push({ column: 1, row, text: syms[row], bgColor: NA, textColor: tabCol, textSize: cfg.textSize });
      });
    }
  }
  const realClose = bars.map((b, j) => {
    const i = j - REAL_CLOSE_OFFSET;
    return { time: b.time, value: cfg.rPrice && i < n ? close[i] : NaN, color: (i < n ? haBarColor[i] : null) ?? NA };
  });
  const tables = n > 0 ? [{
    position: `${cfg.tableYpos}_${cfg.tableXpos}`,
    columns: 2,
    rows: 9,
    cells,
    borderColor: String(color.new(color.gray, 60)),
    borderWidth: 1
  }] : [];
  const or = (...f) => f[0].map((_v, i) => f.some((x) => x[i]));
  const and = (...f) => f[0].map((_v, i) => f.every((x) => x[i]));
  const cmp = (f) => bars.map((_b, i) => f(i));
  const cross = (a, b) => or(crossedOver(a, b), crossedUnder(a, b));
  const tsiOver = crossedOver(tsi, tsl);
  const tsiUnder = crossedUnder(tsi, tsl);
  const rsiup = crossedOver(rsi, 50);
  const rsidwn = crossedUnder(rsi, 50);
  const buy4 = or(and(tsiOver, cmp((i) => gt(rsi[i], 50))), and(rsiup, cmp((i) => gt(tsi[i], tsl[i]))), and(tsiOver, rsiup));
  const sell4 = or(and(tsiUnder, cmp((i) => gt(50, rsi[i]))), and(rsidwn, cmp((i) => gt(tsl[i], tsi[i]))), and(tsiUnder, rsidwn));
  const revup = crossedOver(close, nT3);
  const revdwn = crossedUnder(close, nT3);
  const up1 = crossedOver(close, slow1);
  const up2 = crossedOver(close, slow2);
  const dn1 = crossedUnder(close, slow1);
  const dn2 = crossedUnder(close, slow2);
  const hCrossUp = or(and(up1, cmp((i) => gt(close[i], slow2[i]))), and(up2, cmp((i) => gt(close[i], slow1[i]))), and(up2, up1));
  const hCrossDn = or(and(dn1, cmp((i) => gt(slow2[i], close[i]))), and(dn2, cmp((i) => gt(slow1[i], close[i]))), and(dn2, dn1));
  const rsiob = crossedOver(rsi, 70);
  const rsios = crossedUnder(rsi, 30);
  const rsicd = crossedUnder(rsi, 70);
  const rsicu = crossedOver(rsi, 30);
  const sarup = crossedOver(close, sar);
  const sardwn = crossedUnder(close, sar);
  const alertFlags = [
    buy4,
    sell4,
    cross(close, nT3),
    cross(nT3, anT3),
    revup,
    revdwn,
    and(cross(close, slow1), cross(close, slow2)),
    hCrossUp,
    hCrossDn,
    cross(rsi, 50),
    rsiup,
    rsidwn,
    rsiob,
    rsios,
    rsicd,
    rsicu,
    dataFlags,
    dtatFlags,
    sarup,
    sardwn
  ];
  const period = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
  const calls = [
    [buy4, cfg.alertTrmBuy, "TRM Buy on "],
    [sell4, cfg.alertTrmSell, "TRM Sell on "],
    [revup, cfg.alertRevUp, "Reversal up on "],
    [revdwn, cfg.alertRevDown, "Reversal down on "],
    [hCrossUp, cfg.alertMaCrossUp, "MA crossed up on "],
    [hCrossDn, cfg.alertMaCrossDown, "MA crossed down on "],
    [rsiup, cfg.alertRsiUp50, "RSI crossed up 50 on "],
    [rsidwn, cfg.alertRsiDown50, "RSI crossed down 50 on "],
    [rsiob, cfg.alertRsiUp70, "RSI crossed up 70 on "],
    [rsios, cfg.alertRsiDown30, "RSI crossed down 30 on "],
    [rsicd, cfg.alertRsiDown70, "RSI crossed down 70 on "],
    [rsicu, cfg.alertRsiUp30, "RSI crossed up 30 on "],
    [dataFlags, cfg.alertTsiCurlUp, "TSI curled up on "],
    [dtatFlags, cfg.alertTsiCurlDown, "TSI curled down on "],
    [sarup, cfg.alertSarUp, "SAR triggered up "],
    [sardwn, cfg.alertSarDown, "SAR triggered down "]
  ];
  const alertCalls = [];
  for (let i = 0; i < n; i++) {
    for (const [cond, on, txt] of calls) {
      if (on && cond[i]) {
        alertCalls.push({ time: bars[i].time, message: txt + period + " chart. Price is " + str.tostring(close[i]), freq: cfg.alertMode });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: t3Fast,
      plot1: t3Slow,
      plot2: ma1,
      plot3: ma2,
      plot4: ma3,
      // plot(bjhemafast, 'EMA fast', #FF000000, display = display.none)
      plot5: bars.map((b, i) => ({ time: b.time, value: fin(fast[i]) })),
      plot6: sarPlot,
      plot7: realClose
    },
    fills: [
      { plot1: "plot2", plot2: "plot5", colors: fill1 },
      { plot1: "plot2", plot2: "plot3", colors: fill2 },
      { plot1: "plot3", plot2: "plot4", colors: fill3 },
      { plot1: "plot1", plot2: "plot0", colors: fillRev }
    ],
    markers,
    barColors,
    plotCandles: { hollowCandles: candles },
    plotBars: { heikinAshi: haBars },
    tables,
    alertCalls,
    alerts: alertStates(alertConditions, bars, alertFlags)
  };
}
var BjorgumSuperScript = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, hasAlertFunction };
export {
  BjorgumSuperScript,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
