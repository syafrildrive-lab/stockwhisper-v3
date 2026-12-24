import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/buy-sell-accurate-signals.ts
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
  { id: "length", type: "int", title: "ATR Period", defval: 22, group: "Calculation" },
  { id: "mult", type: "float", title: "ATR Multiplier", defval: 3, step: 0.1, group: "Calculation" },
  { id: "useClose", type: "bool", title: "Use Close Price for Extremums", defval: true, group: "Calculation" },
  { id: "showLabels", type: "bool", title: "Show Buy/Sell Labels", defval: true, group: "Visuals" },
  { id: "highlightState", type: "bool", title: "Highlight State", defval: true, group: "Visuals" },
  { id: "awaitBarConfirmation", type: "bool", title: "Await Bar Confirmation", defval: true, group: "Alerts" }
];
var LONG = color.green;
var SHORT = color.red;
var LONG_FILL = String(color.new(color.green, 85));
var SHORT_FILL = String(color.new(color.red, 85));
var plotConfig = [
  { id: "plot0", title: "Long Stop", color: LONG, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Short Stop", color: SHORT, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Mid Price", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Chandelier Exit",
  shortTitle: "CE",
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
  const close = bars.map((b) => b.close);
  const atr = A(ta.atr(bars, cfg.length)).map((v) => cfg.mult * v);
  const hi = A(ta.highest(S(cfg.useClose ? close : bars.map((b) => b.high)), cfg.length));
  const lo = A(ta.lowest(S(cfg.useClose ? close : bars.map((b) => b.low)), cfg.length));
  const longStop = new Array(n);
  const shortStop = new Array(n);
  const dir = new Array(n);
  let d = 1;
  for (let i = 0; i < n; i++) {
    const prevClose = i > 0 ? close[i - 1] : NaN;
    let ls = hi[i] - atr[i];
    const lsPrev = i > 0 && !isNaN(longStop[i - 1]) ? longStop[i - 1] : ls;
    if (gt(prevClose, lsPrev))
      ls = Math.max(ls, lsPrev);
    let ss = lo[i] + atr[i];
    const ssPrev = i > 0 && !isNaN(shortStop[i - 1]) ? shortStop[i - 1] : ss;
    if (lt(prevClose, ssPrev))
      ss = Math.min(ss, ssPrev);
    longStop[i] = ls;
    shortStop[i] = ss;
    d = gt(close[i], ssPrev) ? 1 : lt(close[i], lsPrev) ? -1 : d;
    dir[i] = d;
  }
  const markers = [];
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const longFill = new Array(n);
  const shortFill = new Array(n);
  const lastOpen = !lastBarConfirmedOf(chart);
  const flagChange = new Array(n);
  const flagBuy = new Array(n);
  const flagSell = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const b = bars[i];
    const prevDir = i > 0 ? dir[i - 1] : NaN;
    const buySignal = dir[i] === 1 && prevDir === -1;
    const sellSignal = dir[i] === -1 && prevDir === 1;
    const awaitOk = cfg.awaitBarConfirmation ? !(lastOpen && i === n - 1) : true;
    flagChange[i] = i > 0 && dir[i] !== prevDir && awaitOk;
    flagBuy[i] = buySignal && awaitOk;
    flagSell[i] = sellSignal && awaitOk;
    plot0.push({ time: t, value: dir[i] === 1 ? longStop[i] : NaN, color: LONG });
    plot1.push({ time: t, value: dir[i] === 1 ? NaN : shortStop[i], color: SHORT });
    plot2.push({ time: t, value: (b.open + b.high + b.low + b.close) / 4 });
    longFill[i] = cfg.highlightState && dir[i] === 1 ? LONG_FILL : "transparent";
    shortFill[i] = cfg.highlightState && dir[i] === -1 ? SHORT_FILL : "transparent";
    if (buySignal && !isNaN(longStop[i])) {
      markers.push({ id: "shape0", time: t, position: "atPriceMiddle", price: longStop[i], shape: "circle", color: LONG, size: "tiny" });
      if (cfg.showLabels) {
        markers.push({
          id: "shape1",
          time: t,
          position: "atPriceBottom",
          price: longStop[i],
          shape: "labelUp",
          color: LONG,
          text: "Buy",
          textColor: color.white,
          size: "tiny"
        });
      }
    }
    if (sellSignal && !isNaN(shortStop[i])) {
      markers.push({ id: "shape2", time: t, position: "atPriceMiddle", price: shortStop[i], shape: "circle", color: SHORT, size: "tiny" });
      if (cfg.showLabels) {
        markers.push({
          id: "shape3",
          time: t,
          position: "atPriceTop",
          price: shortStop[i],
          shape: "labelDown",
          color: SHORT,
          text: "Sell",
          textColor: color.white,
          size: "tiny"
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      // fill(midPricePlot, longStopPlot, 'Long State Filling', highlightState and dir == 1 ? green 85 : na)
      { plot1: "plot2", plot2: "plot0", options: { title: "Long State Filling" }, colors: longFill },
      // fill(midPricePlot, shortStopPlot, 'Short State Filling', highlightState and dir == -1 ? red 85 : na)
      { plot1: "plot2", plot2: "plot1", options: { title: "Short State Filling" }, colors: shortFill }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, [flagChange, flagBuy, flagSell])
  };
}
var alertConditions = [
  { id: "alert0", title: "CE Direction Change", message: "Chandelier Exit has changed direction, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "CE Buy", message: "Chandelier Exit Buy, {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "CE Sell", message: "Chandelier Exit Sell, {{exchange}}:{{ticker}}" }
];
var BuySellAccurateSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BuySellAccurateSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
