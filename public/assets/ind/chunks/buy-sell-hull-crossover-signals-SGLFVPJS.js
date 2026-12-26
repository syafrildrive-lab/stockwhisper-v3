import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/buy-sell-hull-crossover-signals.ts
import { ta, getSourceSeries, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "HMA fast crossed above slow \u2014 BUY" },
  { id: "alert1", title: "Sell Signal", message: "HMA fast crossed below slow \u2014 SELL" }
];
var defaultInputs = {
  fastLen: 20,
  slowLen: 55,
  src: "close",
  confirmOnClose: true,
  showLabels: true,
  showBg: false,
  showRibbon: true,
  ribbonOpacity: 86,
  bullRibbonBase: color.green,
  bearRibbonBase: color.red
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast HMA Length", defval: 20, min: 1 },
  { id: "slowLen", type: "int", title: "Slow HMA Length", defval: 55, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "confirmOnClose", type: "bool", title: "Confirm signals on bar close (reduces repaint)", defval: true },
  { id: "showLabels", type: "bool", title: "Show Buy/Sell labels", defval: true },
  { id: "showBg", type: "bool", title: "Color background by regime", defval: false },
  { id: "showRibbon", type: "bool", title: "Show ribbon/cloud between HMAs", defval: true },
  { id: "ribbonOpacity", type: "int", title: "Ribbon opacity (0\u2013100)", defval: 86, min: 0, max: 100 },
  { id: "bullRibbonBase", type: "color", title: "Bull ribbon color", defval: color.green },
  { id: "bearRibbonBase", type: "color", title: "Bear ribbon color", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "Fast HMA", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Slow HMA", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "HMA Crossover Signals (Fast & Slow)",
  shortTitle: "HMA Xover Signals",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = getSourceSeries(bars, cfg.src);
  const hmaFast = A(ta.hma(src, cfg.fastLen));
  const hmaSlow = A(ta.hma(src, cfg.slowLen));
  const fastCol = String(color.new(color.green, 0));
  const slowCol = String(color.new(color.red, 0));
  const bullRibbon = String(color.new(cfg.bullRibbonBase, cfg.ribbonOpacity));
  const bearRibbon = String(color.new(cfg.bearRibbonBase, cfg.ribbonOpacity));
  const bgBull = String(color.new(color.green, 90));
  const bgBear = String(color.new(color.red, 90));
  const markers = [];
  const bgColors = [];
  const ribbon = new Array(n);
  const longFlags = new Array(n);
  const shortFlags = new Array(n);
  let prevF = NaN;
  let prevS = NaN;
  for (let i = 0; i < n; i++) {
    const f = hmaFast[i];
    const s = hmaSlow[i];
    const both = !isNaN(f) && !isNaN(s);
    const rawLong = both && f > s && prevF <= prevS;
    const rawShort = both && f < s && prevF >= prevS;
    if (both) {
      prevF = f;
      prevS = s;
    }
    const confirmed = !cfg.confirmOnClose || barIsConfirmed(i);
    const longSignal = rawLong && confirmed;
    const shortSignal = rawShort && confirmed;
    longFlags[i] = longSignal;
    shortFlags[i] = shortSignal;
    ribbon[i] = cfg.showRibbon ? ge(f, s) ? bullRibbon : bearRibbon : "transparent";
    const t = bars[i].time;
    if (cfg.showLabels && longSignal) {
      markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: fastCol, size: "tiny", text: "BUY", textColor: color.white });
    }
    if (cfg.showLabels && shortSignal) {
      markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: slowCol, size: "tiny", text: "SELL", textColor: color.white });
    }
    if (cfg.showBg)
      bgColors.push({ time: t, color: gt(f, s) ? bgBull : bgBear });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: hmaFast[i], color: fastCol })),
      plot1: bars.map((b, i) => ({ time: b.time, value: hmaSlow[i], color: slowCol }))
    },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "HMA Ribbon/Cloud" }, colors: ribbon }],
    markers,
    bgColors,
    // alertcondition(longSignal, "Buy Signal") / alertcondition(shortSignal, "Sell Signal")
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var BuySellHullCrossoverSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BuySellHullCrossoverSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
