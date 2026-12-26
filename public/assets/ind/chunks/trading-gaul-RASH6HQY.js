import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/trading-gaul.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  length: 22,
  mult: 3,
  useClose: true,
  showLabels: true,
  highlightState: true,
  awaitBarConfirmation: true
};
var inputConfig = [
  { id: "length", type: "int", title: "ATR Period", defval: 22 },
  { id: "mult", type: "float", title: "ATR Multiplier", defval: 3, step: 0.1 },
  { id: "useClose", type: "bool", title: "Use Close Price for Extremums", defval: true },
  { id: "showLabels", type: "bool", title: "Show Buy/Sell Labels", defval: true },
  { id: "highlightState", type: "bool", title: "Highlight State", defval: true },
  { id: "awaitBarConfirmation", type: "bool", title: "Await Bar Confirmation", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Long Stop", color: color.green, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Short Stop", color: color.red, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Mid Price", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Chandelier Exit",
  shortTitle: "TraderGauls",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const atr = A(ta.atr(bars, cfg.length)).map((v) => cfg.mult * v);
  const hi = A(ta.highest(S(bars.map((b) => cfg.useClose ? b.close : b.high)), cfg.length));
  const lo = A(ta.lowest(S(bars.map((b) => cfg.useClose ? b.close : b.low)), cfg.length));
  const longStop = new Array(n);
  const shortStop = new Array(n);
  const dir = new Array(n);
  let d = 1;
  for (let i = 0; i < n; i++) {
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    let ls = hi[i] - atr[i];
    const lsPrev = i > 0 && !isNaN(longStop[i - 1]) ? longStop[i - 1] : ls;
    if (gt(prevClose, lsPrev))
      ls = Math.max(ls, lsPrev);
    let ss = lo[i] + atr[i];
    const ssPrev = i > 0 && !isNaN(shortStop[i - 1]) ? shortStop[i - 1] : ss;
    if (lt(prevClose, ssPrev))
      ss = Math.min(ss, ssPrev);
    d = gt(bars[i].close, ssPrev) ? 1 : lt(bars[i].close, lsPrev) ? -1 : d;
    longStop[i] = ls;
    shortStop[i] = ss;
    dir[i] = d;
  }
  const longFill = String(color.new(color.green, 85));
  const shortFill = String(color.new(color.red, 85));
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const longColors = [];
  const shortColors = [];
  const markers = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const changeFlags = [], buyFlags = [], sellFlags = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const b = bars[i];
    plot0.push({ time: t, value: dir[i] === 1 ? longStop[i] : NaN });
    plot1.push({ time: t, value: dir[i] === 1 ? NaN : shortStop[i] });
    plot2.push({ time: t, value: (b.open + b.high + b.low + b.close) / 4 });
    longColors.push(cfg.highlightState && dir[i] === 1 ? longFill : "transparent");
    shortColors.push(cfg.highlightState && dir[i] === -1 ? shortFill : "transparent");
    const buySignal = i > 0 && dir[i] === 1 && dir[i - 1] === -1;
    const sellSignal = i > 0 && dir[i] === -1 && dir[i - 1] === 1;
    const awaitOk = !cfg.awaitBarConfirmation || i < n - 1 || lastConfirmed;
    changeFlags.push(i > 0 && dir[i] !== dir[i - 1] && awaitOk);
    buyFlags.push(buySignal && awaitOk);
    sellFlags.push(sellSignal && awaitOk);
    if (buySignal && !isNaN(longStop[i])) {
      markers.push({ time: t, position: "atPriceMiddle", price: longStop[i], shape: "circle", color: color.green, size: "tiny", id: "shape0" });
      if (cfg.showLabels) {
        markers.push({
          time: t,
          position: "atPriceBottom",
          price: longStop[i],
          shape: "labelUp",
          color: color.green,
          size: "tiny",
          text: "Buy",
          textColor: color.white,
          id: "shape1"
        });
      }
    }
    if (sellSignal && !isNaN(shortStop[i])) {
      markers.push({ time: t, position: "atPriceMiddle", price: shortStop[i], shape: "circle", color: color.red, size: "tiny", id: "shape2" });
      if (cfg.showLabels) {
        markers.push({
          time: t,
          position: "atPriceTop",
          price: shortStop[i],
          shape: "labelDown",
          color: color.red,
          size: "tiny",
          text: "Sell",
          textColor: color.white,
          id: "shape3"
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      { plot1: "plot2", plot2: "plot0", options: { title: "Long State Filling" }, colors: longColors },
      { plot1: "plot2", plot2: "plot1", options: { title: "Short State Filling" }, colors: shortColors }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, [changeFlags, buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "CE Direction Change", message: "Chandelier Exit has changed direction, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "CE Buy", message: "Chandelier Exit Buy, {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "CE Sell", message: "Chandelier Exit Sell, {{exchange}}:{{ticker}}" }
];
var TradingGaul = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TradingGaul,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
