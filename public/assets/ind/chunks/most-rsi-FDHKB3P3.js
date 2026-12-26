import {
  PivotStep,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/most-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  src: "close",
  maType: "VAR",
  maLen: 5,
  percent: 9,
  bbMult: 2,
  showDivergence: true,
  showSignals: false
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "maType", type: "string", title: "MA Type", defval: "VAR", options: ["SMA", "Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA", "VAR"] },
  { id: "maLen", type: "int", title: "MA Length", defval: 5 },
  { id: "percent", type: "float", title: "STOP LOSS Percent", defval: 9, min: 0, step: 0.1 },
  { id: "bbMult", type: "float", title: "BB StdDev", defval: 2, min: 1e-3, max: 50 },
  { id: "showDivergence", type: "bool", title: "Show Divergence", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals?", defval: false }
];
var BULL_COLOR = "#4CAF50";
var BEAR_COLOR = "#FF5252";
var NONE_COLOR = "rgba(255,255,255,0)";
var TEXT_COLOR = "#FFFFFF";
var plotConfig = [
  { id: "rsi", title: "RSI", color: "#7E57C2", lineWidth: 1 },
  { id: "rsiMa", title: "RSI-based MA", color: "#FFEB3B", lineWidth: 1 },
  { id: "most", title: "MOST", color: "#880E4F", lineWidth: 3 },
  { id: "bullDiv", title: "Regular Bullish", color: BULL_COLOR, lineWidth: 2 },
  { id: "bearDiv", title: "Regular Bearish", color: BEAR_COLOR, lineWidth: 2 },
  { id: "midline", title: "Middle Line", color: "transparent", lineWidth: 0, display: "none" },
  { id: "bbUpper", title: "Upper Bollinger Band", color: "#4CAF50", lineWidth: 1 },
  { id: "bbLower", title: "Lower Bollinger Band", color: "#4CAF50", lineWidth: 1 },
  { id: "hline70", title: "RSI Upper Band", color: "#787B86", lineWidth: 1, display: "none" },
  { id: "hline30", title: "RSI Lower Band", color: "#787B86", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "MOST on RSI",
  shortTitle: "MOST-RSI",
  overlay: false
};
function study(inputs) {
  const { rsiLen, src, maType, maLen, percent, bbMult, showDivergence, showSignals } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const isBB = maType === "Bollinger Bands";
  const valpha = 2 / (maLen + 1);
  const lookbackLeft = 5;
  const lookbackRight = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const maStep = () => {
    switch (maType) {
      case "SMA":
      case "Bollinger Bands": {
        const m = new WindowSma(maLen);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(maLen);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(maLen);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, maLen), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = taStep.vwma(maLen);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default:
        return null;
    }
  };
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(rsiLen),
        ma: maStep(),
        dev: isBB ? new WindowStdev(maLen) : null,
        pl: new PivotStep(lookbackLeft, lookbackRight, false),
        ph: new PivotStep(lookbackLeft, lookbackRight, true),
        rsiArr: [],
        plFound: [],
        phFound: [],
        rsiMa: [],
        vud1: [],
        vdd1: [],
        longStop: [],
        shortStop: [],
        dir: [],
        most: [],
        rsiPlot: [],
        rsiMaPlot: [],
        mostPlot: [],
        bullDivPlot: [],
        bearDivPlot: [],
        midlinePlot: [],
        bbUpperPlot: [],
        bbLowerPlot: [],
        hline70Plot: [],
        hline30Plot: [],
        signalMarkers: [],
        divMarkers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: { plBars: NaN, phBars: NaN, lastPLRsi: NaN, lastPLPrice: NaN, lastPHRsi: NaN, lastPHPrice: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, ...s.ma ? [s.ma] : [], ...s.dev ? [s.dev] : [], s.pl, s.ph];
      s.lists = [s.signalMarkers, s.divMarkers, ...s.times];
      s.series = [
        s.rsiArr,
        s.plFound,
        s.phFound,
        s.rsiMa,
        s.vud1,
        s.vdd1,
        s.longStop,
        s.shortStop,
        s.dir,
        s.most,
        s.rsiPlot,
        s.rsiMaPlot,
        s.mostPlot,
        s.bullDivPlot,
        s.bearDivPlot,
        s.midlinePlot,
        s.bbUpperPlot,
        s.bbLowerPlot,
        s.hline70Plot,
        s.hline30Plot,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const rsi = s.rsi.step(value(b));
      s.rsiArr[i] = rsi;
      let val;
      if (s.ma) {
        val = s.ma.step(rsi, b.volume ?? NaN);
      } else {
        const prev = i > 0 ? s.rsiArr[i - 1] : NaN;
        s.vud1[i] = rsi > prev ? rsi - prev : 0;
        s.vdd1[i] = rsi < prev ? prev - rsi : 0;
        let vCMO = 0;
        if (i >= 8) {
          let vUD = 0, vDD = 0;
          for (let j = i - 8; j <= i; j++) {
            vUD += s.vud1[j];
            vDD += s.vdd1[j];
          }
          const c = (vUD - vDD) / (vUD + vDD);
          vCMO = Number.isNaN(c) ? 0 : c;
        }
        const k = valpha * Math.abs(vCMO);
        const a = k * rsi;
        const prevVar = i > 0 ? s.rsiMa[i - 1] : NaN;
        val = (Number.isNaN(a) ? 0 : a) + (1 - k) * (Number.isNaN(prevVar) ? 0 : prevVar);
      }
      s.rsiMa[i] = val;
      const fark = val * percent * 0.01;
      let longStop = val - fark;
      let shortStop = val + fark;
      let dir;
      if (i > 0) {
        const pl = s.longStop[i - 1];
        const ps = s.shortStop[i - 1];
        if (val > pl)
          longStop = Math.max(longStop, pl);
        if (val < ps)
          shortStop = Math.min(shortStop, ps);
        const pd = s.dir[i - 1];
        dir = pd;
        if (pd === -1 && val > ps)
          dir = 1;
        else if (pd === 1 && val < pl)
          dir = -1;
      } else {
        dir = 1;
      }
      s.longStop[i] = longStop;
      s.shortStop[i] = shortStop;
      s.dir[i] = dir;
      const most = dir === 1 ? longStop : shortStop;
      s.most[i] = most;
      s.rsiPlot[i] = { time, value: rsi };
      s.rsiMaPlot[i] = { time, value: val };
      s.mostPlot[i] = { time, value: most };
      s.midlinePlot[i] = { time, value: 50 };
      const sd = s.dev ? s.dev.step(rsi) : NaN;
      s.bbUpperPlot[i] = { time, value: isBB ? val + sd * bbMult : NaN };
      s.bbLowerPlot[i] = { time, value: isBB ? val - sd * bbMult : NaN };
      s.hline70Plot[i] = { time, value: 70 };
      s.hline30Plot[i] = { time, value: 30 };
      let cro = false;
      let cru = false;
      if (i >= 1) {
        cro = val > most && s.rsiMa[i - 1] <= s.most[i - 1];
        cru = val < most && s.rsiMa[i - 1] >= s.most[i - 1];
        if (showSignals && cro) {
          s.signalMarkers.push({ time, position: "belowBar", shape: "labelUp", color: "#0F18BF", text: "BUY", textColor: "#FFFFFF", size: "tiny" });
        }
        if (showSignals && cru) {
          s.signalMarkers.push({ time, position: "aboveBar", shape: "labelDown", color: "#0F18BF", text: "SELL", textColor: "#FFFFFF", size: "tiny" });
        }
      }
      const plFound = !Number.isNaN(s.pl.step(i, rsi));
      const phFound = !Number.isNaN(s.ph.step(i, rsi));
      s.bullDivPlot[i] = { time, value: NaN };
      s.bearDivPlot[i] = { time, value: NaN };
      const p = i - lookbackRight;
      if (p >= 0) {
        s.bullDivPlot[p] = { time: bars[p].time, value: NaN };
        s.bearDivPlot[p] = { time: bars[p].time, value: NaN };
      }
      if (i > 0 && s.plFound[i - 1])
        v.plBars = 0;
      else if (!Number.isNaN(v.plBars))
        v.plBars++;
      if (i > 0 && s.phFound[i - 1])
        v.phBars = 0;
      else if (!Number.isNaN(v.phBars))
        v.phBars++;
      const plInRange = rangeLower <= v.plBars && v.plBars <= rangeUpper;
      const phInRange = rangeLower <= v.phBars && v.phBars <= rangeUpper;
      let bullAlert = false;
      let bearAlert = false;
      if (plFound) {
        const pivotRsi = s.rsiArr[p];
        const pivotPrice = bars[p].low;
        bullAlert = pivotPrice < v.lastPLPrice && pivotRsi > v.lastPLRsi && plInRange;
        const bullCond = showDivergence && bullAlert;
        s.bullDivPlot[p] = { time: bars[p].time, value: pivotRsi, color: bullCond ? BULL_COLOR : NONE_COLOR };
        if (bullCond)
          s.divMarkers.push({ time: bars[p].time, position: "atPriceBottom", price: pivotRsi, shape: "labelUp", color: BULL_COLOR, text: " Bull ", textColor: TEXT_COLOR });
        v.lastPLRsi = pivotRsi;
        v.lastPLPrice = pivotPrice;
      }
      if (phFound) {
        const pivotRsi = s.rsiArr[p];
        const pivotPrice = bars[p].high;
        bearAlert = pivotPrice > v.lastPHPrice && pivotRsi < v.lastPHRsi && phInRange;
        const bearCond = showDivergence && bearAlert;
        s.bearDivPlot[p] = { time: bars[p].time, value: pivotRsi, color: bearCond ? BEAR_COLOR : NONE_COLOR };
        if (bearCond)
          s.divMarkers.push({ time: bars[p].time, position: "atPriceTop", price: pivotRsi, shape: "labelDown", color: BEAR_COLOR, text: " Bear ", textColor: TEXT_COLOR });
        v.lastPHRsi = pivotRsi;
        v.lastPHPrice = pivotPrice;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const flags = [cro, cru, bullAlert, bearAlert];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (c) => new Array(n).fill(c);
      const fills = [
        // Pine: fill(rsiUpperBand, rsiLowerBand, color=color.rgb(126,87,194,90)) - purple fill between 70/30
        { plot1: "hline70", plot2: "hline30", options: { color: "rgba(126,87,194,0.10)", title: "RSI Background Fill" } },
        {
          plot1: "rsi",
          plot2: "midline",
          options: { title: "Overbought Gradient Fill" },
          gradient: { topValue: constant(100), bottomValue: constant(70), topColor: constant("#4CAF50"), bottomColor: constant("#4CAF5000") }
        },
        {
          plot1: "rsi",
          plot2: "midline",
          options: { title: "Oversold Gradient Fill" },
          gradient: { topValue: constant(30), bottomValue: constant(0), topColor: constant("#FF525200"), bottomColor: constant("#FF5252") }
        },
        // Pine: fill(bbUpperBand, bbLowerBand, color= isBB ? color.new(color.green, 90) : na)
        { plot1: "bbUpper", plot2: "bbLower", options: { color: "rgba(76,175,80,0.10)", title: "Bollinger Bands Background Fill" } }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "rsi": s.rsiPlot.slice(),
          "rsiMa": s.rsiMaPlot.slice(),
          "most": s.mostPlot.slice(),
          "bullDiv": s.bullDivPlot.slice(),
          "bearDiv": s.bearDivPlot.slice(),
          "midline": s.midlinePlot.slice(),
          "bbUpper": s.bbUpperPlot.slice(),
          "bbLower": s.bbLowerPlot.slice(),
          "hline70": s.hline70Plot.slice(),
          "hline30": s.hline30Plot.slice()
        },
        hlines: [
          { value: 70, options: { color: "#787B86", linestyle: "dashed", title: "RSI Upper Band" } },
          { value: 50, options: { color: "rgba(120,123,134,0.5)", linestyle: "dashed", title: "RSI Middle Band" } },
          { value: 30, options: { color: "#787B86", linestyle: "dashed", title: "RSI Lower Band" } }
        ],
        fills,
        markers: [...s.signalMarkers, ...s.divMarkers],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "BUY", message: "BUY SIGNAL!" },
  { id: "alert1", title: "SELL", message: "SELL SIGNAL!" },
  { id: "alert2", title: "Regular Bullish Divergence", message: "Found a new Regular Bullish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar." },
  { id: "alert3", title: "Regular Bearish Divergence", message: "Found a new Regular Bearish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar." }
];
var MOSTRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MOSTRSI,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
