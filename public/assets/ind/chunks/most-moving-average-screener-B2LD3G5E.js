import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/most-moving-average-screener.ts
import {
  ta,
  math,
  Series,
  getSourceSeries
} from "oakscriptjs";
var SLOTS = Array.from({ length: 20 }, (_v, i) => String(i + 1).padStart(2, "0"));
var DEFAULT_SYMBOLS = [
  "BINANCE:BTCUSDT",
  "BINANCE:ETHUSDT",
  "BINANCE:BNBUSDT",
  "BINANCE:ADAUSDT",
  "BINANCE:AVAXUSDT",
  "BINANCE:CHZUSDT",
  "BINANCE:DOGEUSDT",
  "BINANCE:SOLUSDT",
  "BINANCE:TRXUSDT",
  "BINANCE:XRPUSDT",
  "NASDAQ:AAPL",
  "NASDAQ:TSLA",
  "NASDAQ:AMZN",
  "NASDAQ:GOOGL",
  "NASDAQ:NVDA",
  "NASDAQ:META",
  "NYSE:C",
  "NASDAQ:NFLX",
  "NYSE:BABA",
  "NASDAQ:ABNB"
];
var defaultInputs = {
  length: 3,
  percent: 2,
  src: "close",
  mav: "VAR",
  t3a1: 0.7,
  maScreening: false,
  colorChangeScreening: false,
  showSignals: false,
  showLabel: true,
  labelSize: "Normal",
  horizontalAxis: 20,
  verticalAxis: 1,
  upColor: "#00bb00",
  downColor: "#ff0000",
  ...Object.fromEntries(SLOTS.map((s, i) => [`sh${s}`, i < 10])),
  ...Object.fromEntries(SLOTS.map((s) => [`tf${s}`, ""])),
  ...Object.fromEntries(SLOTS.map((s, i) => [`s${s}`, DEFAULT_SYMBOLS[i]]))
};
var GR_SC = "SCREENER";
var GR_SY = "SYMBOL";
var inputConfig = [
  { id: "length", type: "int", title: "Moving Average Length", defval: 3, min: 1 },
  { id: "percent", type: "float", title: "STOP LOSS Percent", defval: 2, min: 0, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "mav", type: "string", title: "Moving Average Type", defval: "VAR", options: ["SMA", "EMA", "WMA", "DEMA", "TMA", "VAR", "WWMA", "ZLEMA", "TSF", "HULL", "TILL"] },
  { id: "t3a1", type: "float", title: "TILLSON T3 Volume Factor", defval: 0.7, step: 0.1 },
  { id: "maScreening", type: "bool", title: "Activate Moving Average Screening Mode", defval: false },
  { id: "colorChangeScreening", type: "bool", title: "Activate Moving Average Color Change Screening Mode", defval: false },
  { id: "showSignals", type: "bool", title: "Show Signals?", defval: false },
  { id: "showLabel", type: "bool", title: "Show Label", defval: true, group: GR_SC },
  { id: "labelSize", type: "string", title: "Label Size", defval: "Normal", options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"], group: GR_SC },
  { id: "horizontalAxis", type: "int", title: "Horizontal Axis", defval: 20, group: GR_SC, tooltip: "Label Position x Axis" },
  { id: "verticalAxis", type: "int", title: "Vertical Axis", defval: 1, group: GR_SC, tooltip: "Label Position y Axis" },
  { id: "upColor", type: "color", title: "Colours", defval: "#00bb00", group: GR_SC, inline: "0" },
  { id: "downColor", type: "color", title: "", defval: "#ff0000", group: GR_SC, inline: "0" },
  ...SLOTS.map((s, i) => ({ id: `sh${s}`, type: "bool", title: s, defval: i < 10, group: GR_SY, inline: s })),
  ...SLOTS.map((s) => ({ id: `tf${s}`, type: "timeframe", title: "", defval: "", group: GR_SY, inline: s })),
  ...SLOTS.map((s, i) => ({ id: `s${s}`, type: "symbol", title: "", defval: DEFAULT_SYMBOLS[i], group: GR_SY, inline: s }))
];
var plotConfig = [
  { id: "plot0", title: "MOST", color: "#880E4F", lineWidth: 3 },
  { id: "plot1", title: "exMov", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "MOST Screener",
  shortTitle: "MOST",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v, other = 0) => Number.isNaN(v) ? other : v;
var GREEN = "rgb(14, 241, 52)";
var RED = "#FF5252";
var CYAN = "rgb(59, 248, 255)";
var GREY = "#686868";
var SIGNAL = "#0F18BF";
var arr = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : Number(v));
function mostOf(bars, cfg) {
  const b = bars;
  const n = b.length;
  const length = Math.trunc(cfg.length);
  const S = (values) => Series.fromArray(b, values);
  const src = arr(getSourceSeries(b, cfg.src));
  const srcS = S(src);
  const ema = (x) => ta.ema(x, length);
  const ma = () => {
    switch (cfg.mav) {
      case "SMA":
        return arr(ta.sma(srcS, length));
      case "EMA":
        return arr(ema(srcS));
      case "WMA":
        return arr(ta.wma(srcS, length));
      case "DEMA": {
        const e1 = ema(srcS);
        const e2 = arr(ema(e1));
        return arr(e1).map((v, i) => 2 * v - e2[i]);
      }
      case "TMA":
        return arr(ta.sma(ta.sma(srcS, Math.ceil(length / 2)), Math.floor(length / 2) + 1));
      case "WWMA": {
        const alpha = 1 / length;
        let prev = NaN;
        return src.map((v) => prev = alpha * v + (1 - alpha) * nz(prev));
      }
      case "ZLEMA": {
        const lag = length / 2 === Math.round(length / 2) ? length / 2 : (length - 1) / 2;
        return arr(ema(S(src.map((v, i) => v + v - (i >= lag ? src[i - lag] : NaN)))));
      }
      case "TSF": {
        const lrc = arr(ta.linreg(srcS, length, 0));
        const lrc1 = arr(ta.linreg(srcS, length, 1));
        return lrc.map((v, i) => v + (v - lrc1[i]));
      }
      case "HULL": {
        const half = arr(ta.wma(srcS, length / 2));
        const full = arr(ta.wma(srcS, length));
        return arr(ta.wma(S(half.map((v, i) => 2 * v - full[i])), Math.round(Math.sqrt(length))));
      }
      case "TILL": {
        const a = cfg.t3a1;
        const e1 = ema(srcS);
        const e2 = ema(e1);
        const e3 = ema(e2);
        const e4 = ema(e3);
        const e5 = ema(e4);
        const e6 = ema(e5);
        const [x3, x4, x5, x6] = [e3, e4, e5, e6].map(arr);
        const c1 = -a * a * a;
        const c2 = 3 * a * a + 3 * a * a * a;
        const c3 = -6 * a * a - 3 * a - 3 * a * a * a;
        const c4 = 1 + 3 * a + a * a * a + 3 * a * a;
        return x3.map((v, i) => c1 * x6[i] + c2 * x5[i] + c3 * x4[i] + c4 * v);
      }
      default: {
        const alpha = 2 / (length + 1);
        const ud = src.map((v, i) => i > 0 && gt(v, src[i - 1]) ? v - src[i - 1] : 0);
        const dd = src.map((v, i) => i > 0 && lt(v, src[i - 1]) ? src[i - 1] - v : 0);
        const sumUd = arr(math.sum(S(ud), 9));
        const sumDd = arr(math.sum(S(dd), 9));
        let prev = NaN;
        return src.map((v, i) => {
          const cmo = nz((sumUd[i] - sumDd[i]) / (sumUd[i] + sumDd[i]));
          prev = nz(alpha * Math.abs(cmo) * v) + (1 - alpha * Math.abs(cmo)) * nz(prev);
          return prev;
        });
      }
    }
  };
  const exMov = ma();
  const most = new Array(n);
  let longPrevBar = NaN;
  let shortPrevBar = NaN;
  let dirPrev = NaN;
  for (let i = 0; i < n; i++) {
    const m = exMov[i];
    const fark = m * cfg.percent * 0.01;
    let longStop = m - fark;
    const longStopPrev = nz(longPrevBar, longStop);
    longStop = gt(m, longStopPrev) ? Math.max(longStop, longStopPrev) : longStop;
    let shortStop = m + fark;
    const shortStopPrev = nz(shortPrevBar, shortStop);
    shortStop = lt(m, shortStopPrev) ? Math.min(shortStop, shortStopPrev) : shortStop;
    let dir = nz(dirPrev, 1);
    dir = dir === -1 && gt(m, shortStopPrev) ? 1 : dir === 1 && lt(m, longStopPrev) ? -1 : dir;
    most[i] = dir === 1 ? longStop : shortStop;
    longPrevBar = longStop;
    shortPrevBar = shortStop;
    dirPrev = dir;
  }
  const exS = S(exMov);
  let up;
  let down;
  if (cfg.maScreening && cfg.colorChangeScreening) {
    up = ta.crossover(exS, exS.offset(1));
    down = ta.crossunder(exS, exS.offset(1));
  } else if (cfg.maScreening) {
    const close = S(b.map((x) => x.close));
    up = ta.crossover(close, exS);
    down = ta.crossunder(close, exS);
  } else {
    up = ta.crossover(exS, S(most));
    down = ta.crossunder(exS, S(most));
  }
  const cro = arr(up).map((v) => v === 1);
  const cru = arr(down).map((v) => v === 1);
  const direction = new Array(n);
  for (let i = 0; i < n; i++)
    direction[i] = cro[i] ? 1 : cru[i] ? -1 : i > 0 ? direction[i - 1] : NaN;
  return { exMov, most, cro, cru, direction };
}
function barsSinceChange(direction) {
  let last = -1;
  return direction.map((x, i) => {
    if (i > 0 && !Number.isNaN(x) && !Number.isNaN(direction[i - 1]) && x !== direction[i - 1])
      last = i;
    return last < 0 ? NaN : i - last;
  });
}
var timeframeOf = (cfg, slot, chartTf) => cfg[`tf${slot}`] !== "" ? cfg[`tf${slot}`] : chartTf;
function symbolRequests(cfg, chartTf) {
  const seen = /* @__PURE__ */ new Map();
  for (const slot of SLOTS) {
    if (!cfg[`sh${slot}`])
      continue;
    const r = { symbol: cfg[`s${slot}`], timeframe: timeframeOf(cfg, slot, chartTf) };
    seen.set(`${r.symbol}|${r.timeframe}`, r);
  }
  return [...seen.values()];
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  return symbolRequests(cfg, chartTimeframe([], chart));
}
var SIZES = { Auto: "auto", Tiny: "tiny", Small: "small", Normal: "normal", Large: "large", Huge: "huge" };
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  const requests = symbolRequests(cfg, chartTf);
  const other = symbolBarsOf(requests, chart);
  const { exMov, most, cro, cru } = mostOf(bars, cfg);
  const both = cfg.maScreening && cfg.colorChangeScreening;
  const plot0 = bars.map((b, i) => ({ time: b.time, value: cfg.maScreening ? NaN : most[i] }));
  const plot1 = bars.map((b, i) => {
    const prev = i > 0 ? exMov[i - 1] : NaN;
    const color = both && gt(exMov[i], prev) ? GREEN : both && lt(exMov[i], prev) ? RED : CYAN;
    return { time: b.time, value: exMov[i], color };
  });
  const markers = [];
  if (cfg.showSignals) {
    for (let i = 0; i < n; i++) {
      if (cro[i]) {
        markers.push({
          time: bars[i].time,
          position: "belowBar",
          shape: "labelUp",
          color: SIGNAL,
          text: "BUY",
          textColor: "#FFFFFF",
          size: "tiny"
        });
      }
      if (cru[i]) {
        markers.push({
          time: bars[i].time,
          position: "aboveBar",
          shape: "labelDown",
          color: SIGNAL,
          text: "SELL",
          textColor: "#FFFFFF",
          size: "tiny"
        });
      }
    }
  }
  const labels = [];
  if (cfg.showLabel && n > 0) {
    const last = n - 1;
    const lastValues = /* @__PURE__ */ new Map();
    requests.forEach((r, k) => {
      const { direction } = mostOf(other[k], cfg);
      const since = barsSinceChange(direction);
      const j = securityOther(bars, other[k], r.timeframe, otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(r.symbol) })[last];
      lastValues.set(
        `${r.symbol}|${r.timeframe}`,
        j < 0 ? { x: NaN, y: NaN, onBar: false } : { x: direction[j], y: since[j], onBar: true }
      );
    });
    const highest = arr(ta.highest(Series.fromArray(bars, bars.map((b) => b.high)), 200))[last];
    const hl2 = (bars[last].high + bars[last].low) / 2;
    const y = last > 200 ? highest * (1 + cfg.verticalAxis / 1e3) : hl2 * (1 + cfg.verticalAxis / 1e3);
    const xa = Math.trunc(cfg.horizontalAxis);
    const time = xa > 0 ? timeAfterLastBar(bars, xa, chart) : barTime(bars, last + xa);
    const size = SIZES[cfg.labelSize] ?? "auto";
    const lines = [{ text: "MOST Screener", color: GREY }];
    for (const slot of SLOTS) {
      const symbol = cfg[`s${slot}`];
      const v = cfg[`sh${slot}`] ? lastValues.get(`${symbol}|${timeframeOf(cfg, slot, chartTf)}`) : { x: NaN, y: NaN, onBar: false };
      const mark = v.x === 1 ? "\u25B2" : v.x === -1 ? "\u25BC" : "\u25A0";
      const color = !v.onBar ? "transparent" : v.x === 1 ? cfg.upColor : v.x === -1 ? cfg.downColor : GREY;
      lines.push({ text: `${mark} [${Number.isNaN(v.y) ? "NaN" : String(v.y)}] ${symbol}`, color });
    }
    lines.forEach((l, k) => {
      labels.push({
        time,
        price: y,
        text: "\n\n".repeat(2 * k + 1) + l.text,
        color: "#00000000",
        textColor: l.color,
        style: "label_left",
        size,
        textAlign: "right"
      });
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    markers,
    labels,
    // alertcondition(cro, title = 'MBUY') / alertcondition(cru, title = 'SELL')
    alerts: alertStates(alertConditions, bars, [cro, cru])
  };
}
var alertConditions = [
  { id: "alert0", title: "MBUY", message: "BUY SIGNAL!" },
  { id: "alert1", title: "SELL", message: "SELL SIGNAL!" }
];
var MOSTScreener = { calculate, metadata, defaultInputs, inputConfig, plotConfig, requiredSymbols, alertConditions };
export {
  MOSTScreener,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
