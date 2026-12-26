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

// src/community/alphatrend-screener.ts
import {
  ta,
  Series,
  str,
  getSourceSeries,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var COUNT = 20;
var SYMBOLS = [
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
var nums = Array.from({ length: COUNT }, (_, k) => String(k + 1).padStart(2, "0"));
var key = (p, k) => `${p}${nums[k]}`;
var defaultInputs = {
  src: "close",
  AP: 14,
  coeff: 1,
  novolumedata: false,
  showsignalsk: true,
  lbSh: true,
  lbXa: 20,
  lbYa: 1,
  lbSz: "Normal",
  lbCl: "#00bb00",
  lbCs: "#ff0000",
  ...Object.fromEntries(nums.map((n, k) => [`sh${n}`, k < 10])),
  ...Object.fromEntries(nums.map((n) => [`tf${n}`, ""])),
  ...Object.fromEntries(nums.map((n, k) => [`s${n}`, SYMBOLS[k]]))
};
var GA = "ALPHATREND";
var GSC = "SCREENER";
var GSY = "SYMBOL";
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", group: GA },
  { id: "AP", type: "int", title: "Length", defval: 14, group: GA },
  { id: "coeff", type: "float", title: "Multiplier", defval: 1, step: 0.1, group: GA },
  { id: "novolumedata", type: "bool", title: "Change Calculation (No Volume Data)", defval: false, group: GA },
  { id: "showsignalsk", type: "bool", title: "Show Signals ", defval: true, group: GA },
  { id: "lbSh", type: "bool", title: "Show Label", defval: true, group: GSC },
  { id: "lbXa", type: "int", title: "Horizontal Axis", defval: 20, group: GSC, tooltip: "Label Position x Axis" },
  { id: "lbYa", type: "int", title: "Vertical Axis", defval: 1, group: GSC, tooltip: "Label Position y Axis" },
  {
    id: "lbSz",
    type: "string",
    title: "Label Size",
    defval: "Normal",
    group: GSC,
    options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"]
  },
  { id: "lbCl", type: "color", title: "Colours", defval: "#00bb00", group: GSC, inline: "0" },
  { id: "lbCs", type: "color", title: "", defval: "#ff0000", group: GSC, inline: "0" },
  ...nums.map((n, k) => ({ id: `sh${n}`, type: "bool", title: n, defval: k < 10, group: GSY, inline: n })),
  ...nums.map((n) => ({ id: `tf${n}`, type: "timeframe", title: "", defval: "", group: GSY, inline: n })),
  ...nums.map((n, k) => ({ id: `s${n}`, type: "symbol", title: "", defval: SYMBOLS[k], group: GSY, inline: n }))
];
var plotConfig = [
  { id: "plot0", title: "AlphaTrend", color: "#0022fc", lineWidth: 3 },
  { id: "plot1", title: "Trigger", color: "#fc0400", lineWidth: 3 }
];
var metadata = {
  title: "AlphaTrend - Screener",
  shortTitle: "AlphaTrend - Screener",
  overlay: true
};
var GREEN = "#00E60F";
var RED = "#80000B";
var BLUE_LABEL = "#0022FC";
var MAROON = "#880E4F";
var C00 = "#686868";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
function alphaTrend(bars, cfg) {
  const n = bars.length;
  const AP = cfg.AP;
  const atr = ta.sma(ta.tr(bars), AP).toArray();
  const momentum = cfg.novolumedata ? ta.rsi(getSourceSeries(bars, cfg.src), AP).toArray() : ta.mfi(new Series(bars, (b) => (b.high + b.low + b.close) / 3), AP, new Series(bars, (b) => b.volume ?? NaN)).toArray();
  const at = new Array(n);
  for (let i = 0; i < n; i++) {
    const upT = bars[i].low - atr[i] * cfg.coeff;
    const downT = bars[i].high + atr[i] * cfg.coeff;
    const prev = i > 0 && !Number.isNaN(at[i - 1]) ? at[i - 1] : 0;
    at[i] = ge(momentum[i], 50) ? lt(upT, prev) ? prev : upT : gt(downT, prev) ? prev : downT;
  }
  const atS = Series.fromArray(bars, at);
  const at2 = atS.offset(2);
  const buyS = ta.crossover(atS, at2);
  const sellS = ta.crossunder(atS, at2);
  const buy = buyS.toArray().map((v) => v === 1);
  const sell = sellS.toArray().map((v) => v === 1);
  const K1 = ta.barssince(buyS).toArray();
  const K2 = ta.barssince(sellS).toArray();
  const O1 = ta.barssince(buyS.offset(1)).toArray();
  const O2 = ta.barssince(sellS.offset(1)).toArray();
  const buyOk = new Array(n);
  const sellOk = new Array(n);
  const direction = new Array(n);
  for (let i = 0; i < n; i++) {
    buyOk[i] = buy[i] && O1[i] > K2[i];
    sellOk[i] = sell[i] && O2[i] > K1[i];
    direction[i] = buyOk[i] ? 1 : sellOk[i] ? -1 : i > 0 ? direction[i - 1] : NaN;
  }
  return { at, buyOk, sellOk, direction };
}
function screener(bars, cfg) {
  const x = alphaTrend(bars, cfg).direction;
  const change = x.map((v, i) => i > 0 && v !== x[i - 1] && !Number.isNaN(v) && !Number.isNaN(x[i - 1]) ? 1 : 0);
  const y = ta.barssince(Series.fromArray(bars, change)).toArray();
  return { x, y };
}
function requestTimeframe(tf, chartTf) {
  return tf.trim() === "" ? chartTf : tf;
}
function requestsOf(cfg, chartTf) {
  const out = [];
  for (let k = 0; k < COUNT; k++) {
    if (cfg[key("sh", k)])
      out.push({ symbol: cfg[key("s", k)], timeframe: requestTimeframe(cfg[key("tf", k)], chartTf) });
  }
  return out;
}
function requiredSymbols(inputs = {}, chart) {
  return requestsOf({ ...defaultInputs, ...inputs }, chartTimeframe([], chart));
}
var SIZES = { Auto: "auto", Tiny: "tiny", Small: "small", Normal: "normal", Large: "large", Huge: "huge" };
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  const on = Array.from({ length: COUNT }, (_, k) => !!cfg[key("sh", k)]);
  const otherBars = symbolBarsOf(requestsOf(cfg, chartTf), chart);
  const { at, buyOk, sellOk } = alphaTrend(bars, cfg);
  const markers = [];
  const fillColors = new Array(n);
  const plot0 = new Array(n);
  const plot1 = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const a2 = i >= 2 ? at[i - 2] : NaN;
    plot0[i] = { time: t, value: at[i] };
    plot1[i] = { time: t, value: a2 };
    const a1 = i >= 1 ? at[i - 1] : NaN;
    const a3 = i >= 3 ? at[i - 3] : NaN;
    fillColors[i] = gt(at[i], a2) ? GREEN : lt(at[i], a2) ? RED : gt(a1, a3) ? GREEN : RED;
    if (cfg.showsignalsk && buyOk[i] && !Number.isNaN(a2 * 0.9999)) {
      markers.push({ time: t, position: "atPriceBottom", price: a2 * 0.9999, shape: "labelUp", color: BLUE_LABEL, size: "tiny", text: "BUY", textColor: "#FFFFFF" });
    }
    if (cfg.showsignalsk && sellOk[i] && !Number.isNaN(a2 * 1.0001)) {
      markers.push({ time: t, position: "atPriceTop", price: a2 * 1.0001, shape: "labelDown", color: MAROON, size: "tiny", text: "SELL", textColor: "#FFFFFF" });
    }
  }
  resetDrawings({ label: 50 });
  if (n > 0 && cfg.lbSh) {
    const last = n - 1;
    setDrawingBar(last, true);
    const rows = [{ text: "Alpha Trend Screener", color: C00 }];
    let r = 0;
    for (let k = 0; k < COUNT; k++) {
      const sym = cfg[key("s", k)];
      let a = NaN;
      let b = NaN;
      if (on[k]) {
        const other = otherBars[r++];
        const { x, y: y2 } = screener(other, cfg);
        const idx = securityOther(bars, other, cfg[key("tf", k)], otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(sym) });
        const j = idx[last];
        if (j >= 0) {
          a = x[j];
          b = y2[j];
        }
      }
      const bars_ = ` [${str.tostring(b)}] `;
      const text = a === 1 ? `\u25B2${bars_}${sym}` : a === -1 ? `\u25BC${bars_}${sym}` : `\u25A0${bars_}${sym}`;
      const color = !on[k] ? "transparent" : a === 1 ? cfg.lbCl : a === -1 ? cfg.lbCs : C00;
      rows.push({ text, color });
    }
    let hh = NaN;
    if (n >= 200) {
      hh = -Infinity;
      for (let i = n - 200; i < n; i++)
        hh = Math.max(hh, bars[i].high);
    }
    const hl2 = (bars[last].high + bars[last].low) / 2;
    const y = (last > 200 ? hh : hl2) * (1 + cfg.lbYa / 1e3);
    rows.forEach((row, l) => {
      const text = "\n\n".repeat(l * 2 + 1) + row.text;
      label.new(last + cfg.lbXa, y, text, "bar_index", "price", "#00000000", "label_left", row.color, SIZES[cfg.lbSz], "right");
    });
  }
  const drawings = drawingOutputs(bars, chart?.timeUnit === "ms" ? "ms" : "s");
  const lastTime = n > 0 ? bars[n - 1].time : 0;
  const labels = (drawings.labels ?? []).map((l) => l.time > lastTime && n >= 2 ? { ...l, time: timeAfterLastBar(bars, cfg.lbXa, chart) } : l);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Fill Color" }, colors: fillColors }],
    markers,
    labels
  };
}
var AlphaTrendScreener = { calculate, metadata, defaultInputs, inputConfig, plotConfig, requiredSymbols };
export {
  AlphaTrendScreener,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
